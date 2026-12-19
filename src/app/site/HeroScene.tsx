import { useEffect, useRef, useState } from 'react'

import { cx } from '../lib/cx'

// The hero sculpture is a "relationship map" made physical: a breathing,
// liquid-glass core with connected nodes circling it on tilted orbits. It
// drifts on its own, leans toward the pointer and ripples when clicked.

export function HeroScene({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let alive = true
    let cleanup: (() => void) | undefined

    async function boot() {
      const THREE = await import('three')
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js')
      if (!alive) return

      const canvas = document.createElement('canvas')
      canvas.className = 'hero-canvas'
      canvas.setAttribute('aria-hidden', 'true')
      host!.appendChild(canvas)

      let renderer: import('three').WebGLRenderer
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
      } catch {
        canvas.remove()
        if (alive) setFailed(true)
        return
      }

      renderer.setClearColor(0x000000, 0)
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.12
      renderer.outputColorSpace = THREE.SRGBColorSpace

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 40)
      camera.position.set(0, 0, 8.8)

      const pmrem = new THREE.PMREMGenerator(renderer)
      const envScene = new RoomEnvironment()
      const envTarget = pmrem.fromScene(envScene, 0.04)
      scene.environment = envTarget.texture
      pmrem.dispose()

      scene.add(new THREE.AmbientLight(0xa7a3ff, 0.35))
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.2)
      keyLight.position.set(4, 6, 7)
      scene.add(keyLight)
      const irisLight = new THREE.PointLight(0x6b66ff, 60, 14, 2)
      irisLight.position.set(-4, -1.6, 2.6)
      scene.add(irisLight)
      const flameLight = new THREE.PointLight(0xff6b4a, 55, 14, 2)
      flameLight.position.set(4.2, 0.6, 3.2)
      scene.add(flameLight)
      const skyLight = new THREE.PointLight(0x9ad9ff, 38, 14, 2)
      skyLight.position.set(1.2, 4, -2.4)
      scene.add(skyLight)

      const geometries: import('three').BufferGeometry[] = []
      const materials: import('three').Material[] = []

      const root = new THREE.Group()
      let baseX = 0.22
      root.position.set(baseX, 0.04, 0)
      root.rotation.set(-0.12, -0.36, 0)
      scene.add(root)

      // Central liquid-glass body.
      const orbRadius = 1.04
      const orbGeo = new THREE.SphereGeometry(orbRadius, 96, 68)
      const orbPos = orbGeo.getAttribute('position') as import('three').BufferAttribute
      const orbBase = (orbPos.array as Float32Array).slice()
      geometries.push(orbGeo)
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xeae8ff,
        metalness: 0.06,
        roughness: 0.055,
        transmission: 0.93,
        thickness: 1.55,
        ior: 1.46,
        attenuationColor: new THREE.Color('#6b66ff'),
        attenuationDistance: 2.4,
        iridescence: 1,
        iridescenceIOR: 1.38,
        iridescenceThicknessMinimum: 140,
        iridescenceThicknessMaximum: 560,
        clearcoat: 1,
        clearcoatRoughness: 0.07,
        envMapIntensity: 1.3,
      })
      materials.push(glassMat)
      const orb = new THREE.Mesh(orbGeo, glassMat)
      root.add(orb)

      // Warm core glimpsed through the glass.
      const coreGeo = new THREE.SphereGeometry(0.33, 48, 32)
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xffa086,
        emissive: 0xff5a36,
        emissiveIntensity: 1.8,
        roughness: 0.28,
        metalness: 0.15,
      })
      geometries.push(coreGeo)
      materials.push(coreMat)
      const core = new THREE.Mesh(coreGeo, coreMat)
      core.position.set(0.06, 0.02, 0)
      root.add(core)

      // Tilted orbits with small pearl, chrome and coral nodes.
      type Bead = { mesh: import('three').Mesh; radius: number; angle: number; speed: number; phase: number }
      const beads: Bead[] = []
      const orbitGroups: import('three').Group[] = []

      const orbitConfigs = [
        {
          radius: 1.48,
          tube: 0.014,
          tilt: [1.13, 0.12, 0.26] as [number, number, number],
          ring: { color: 0x8f8bff, metalness: 0.82, roughness: 0.16 },
          pearls: [
            { angle: 0.5, speed: 0.22, radius: 0.185, color: 0xff8b6d, metalness: 0.35, roughness: 0.15, iridescence: 0.65 },
            { angle: 3.35, speed: 0.22, radius: 0.115, color: 0xf5f3ff, metalness: 0.45, roughness: 0.07, iridescence: 1 },
          ],
        },
        {
          radius: 1.82,
          tube: 0.012,
          tilt: [0.46, 0.5, -0.42] as [number, number, number],
          ring: { color: 0xd9d6ff, metalness: 0.95, roughness: 0.11 },
          pearls: [
            { angle: 1.75, speed: -0.17, radius: 0.16, color: 0xdde0ff, metalness: 1, roughness: 0.08, iridescence: 0.5 },
            { angle: 4.2, speed: -0.17, radius: 0.2, color: 0x8d88ff, metalness: 0.75, roughness: 0.12, iridescence: 0.65 },
            { angle: 5.7, speed: -0.17, radius: 0.09, color: 0xf5f3ff, metalness: 0.4, roughness: 0.08, iridescence: 1 },
          ],
        },
        {
          radius: 2.12,
          tube: 0.017,
          tilt: [-0.52, -0.3, 0.62] as [number, number, number],
          ring: { color: 0xff9178, metalness: 0.58, roughness: 0.2 },
          pearls: [
            { angle: 0.15, speed: 0.13, radius: 0.145, color: 0xf7f4ff, metalness: 0.6, roughness: 0.08, iridescence: 0.9 },
            { angle: 2.5, speed: 0.13, radius: 0.1, color: 0xffb29c, metalness: 0.45, roughness: 0.16, iridescence: 0.5 },
          ],
        },
      ]

      for (const config of orbitConfigs) {
        const group = new THREE.Group()
        group.rotation.set(config.tilt[0], config.tilt[1], config.tilt[2])
        root.add(group)
        orbitGroups.push(group)

        const ringGeo = new THREE.TorusGeometry(config.radius, config.tube, 12, 220)
        const ringMat = new THREE.MeshPhysicalMaterial({
          color: config.ring.color,
          metalness: config.ring.metalness,
          roughness: config.ring.roughness,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
          envMapIntensity: 1.35,
          iridescence: 0.35,
        })
        geometries.push(ringGeo)
        materials.push(ringMat)
        group.add(new THREE.Mesh(ringGeo, ringMat))

        for (const pearl of config.pearls) {
          const beadGeo = new THREE.SphereGeometry(pearl.radius, 36, 26)
          const beadMat = new THREE.MeshPhysicalMaterial({
            color: pearl.color,
            metalness: pearl.metalness,
            roughness: pearl.roughness,
            clearcoat: 1,
            clearcoatRoughness: 0.08,
            iridescence: pearl.iridescence,
            iridescenceIOR: 1.3,
            iridescenceThicknessMinimum: 160,
            iridescenceThicknessMaximum: 520,
            envMapIntensity: 1.45,
          })
          geometries.push(beadGeo)
          materials.push(beadMat)
          const mesh = new THREE.Mesh(beadGeo, beadMat)
          group.add(mesh)
          beads.push({
            mesh,
            radius: config.radius,
            angle: pearl.angle,
            speed: pearl.speed,
            phase: pearl.angle * 1.7,
          })
        }
      }

      // Loose pearl satellites add depth without another draw call each.
      const satelliteGeo = new THREE.SphereGeometry(0.075, 24, 18)
      materials.push(new THREE.MeshPhysicalMaterial({ color: 0xdcd9ff, metalness: 0.9, roughness: 0.12, envMapIntensity: 1.4 }))
      geometries.push(satelliteGeo)
      const satellites = new THREE.InstancedMesh(satelliteGeo, materials[materials.length - 1], 10)
      const dummy = new THREE.Object3D()
      const satelliteSeeds = Array.from({ length: 10 }, (_, i) => ({
        radius: 2.35 + (i % 3) * 0.26,
        speed: 0.08 + (i % 4) * 0.025,
        angle: i * 1.93 + 0.4,
        tiltX: (i % 5) * 0.28 - 0.55,
        tiltZ: (i % 3) * 0.34 - 0.32,
        scale: 0.55 + (i % 4) * 0.18,
        y: ((i * 37) % 11 - 5) * 0.08,
      }))
      root.add(satellites)

      // Sizing and framing.
      function resize() {
        const w = host!.clientWidth
        const h = host!.clientHeight
        if (!w || !h) return
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8))
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        baseX = w < 640 ? 0 : 0.22
        const halfFov = THREE.MathUtils.degToRad(camera.fov) / 2
        const fit = w < 640 ? 2.5 : 2.68
        const distV = fit / Math.tan(halfFov)
        const distH = fit / (Math.tan(halfFov) * camera.aspect)
        camera.position.z = Math.max(distV, distH) + 0.12
        camera.updateProjectionMatrix()
      }
      resize()

      function updateOrb(time: number, pulse: number, pointerX: number, pointerY: number) {
        const arr = orbPos.array as Float32Array
        const amp = 1 + pulse * 0.35
        for (let i = 0; i < arr.length; i += 3) {
          const bx = orbBase[i] / orbRadius
          const by = orbBase[i + 1] / orbRadius
          const bz = orbBase[i + 2] / orbRadius
          const w1 = Math.sin(bx * 3.3 + time * 0.9 + pointerX * 0.9) * Math.cos(by * 2.7 - time * 0.7 + pointerY * 0.6)
          const w2 = Math.sin(by * 4.5 + time * 0.55 - pointerY * 0.7) * Math.sin(bz * 3.8 - time * 0.45 + pointerX * 0.5)
          const w3 = Math.sin((bx + bz) * 5.1 - time * 0.75)
          const radial = orbRadius + (w1 * 0.105 + w2 * 0.075 + w3 * 0.045) * amp + pulse * 0.055
          arr[i] = bx * radial
          arr[i + 1] = by * radial
          arr[i + 2] = bz * radial
        }
        orbPos.needsUpdate = true
        orbGeo.computeVertexNormals()
      }

      function updateScene(time: number, pulse: number, pointerX: number, pointerY: number, scroll: number) {
        const float = Math.sin(time * 0.6) * 0.07
        root.position.y = 0.04 + float - scroll * 0.55
        root.position.x = baseX - pointerX * 0.08
        root.rotation.y = -0.36 + pointerX * 0.44 + Math.sin(time * 0.21) * 0.13 + scroll * 0.35
        root.rotation.x = -0.12 + pointerY * 0.24 + Math.sin(time * 0.17) * 0.04

        updateOrb(time, pulse, pointerX, pointerY)
        core.position.set(Math.sin(time * 0.5) * 0.08, Math.cos(time * 0.43) * 0.07, 0)
        core.scale.setScalar(1 + pulse * 0.28 + Math.sin(time * 1.1) * 0.03)

        for (const bead of beads) {
          const angle = bead.angle + time * bead.speed
          bead.mesh.position.set(
            Math.cos(angle) * bead.radius,
            Math.sin(angle) * bead.radius + Math.sin(time * 0.9 + bead.phase) * 0.02,
            Math.cos(time * 0.7 + bead.phase) * 0.06,
          )
          bead.mesh.rotation.y = time * 0.2 + bead.phase
        }
        for (let i = 0; i < satelliteSeeds.length; i++) {
          const s = satelliteSeeds[i]
          const angle = s.angle + time * s.speed
          const r = s.radius
          dummy.position.set(
            Math.cos(angle) * r,
            Math.sin(angle) * r * Math.cos(s.tiltX) + s.y + Math.sin(time * 0.8 + i) * 0.04,
            Math.sin(angle) * r * Math.sin(s.tiltX) + Math.cos(s.tiltZ) * 0.5,
          )
          dummy.scale.setScalar(s.scale * (1 + pulse * 0.3))
          dummy.updateMatrix()
          satellites.setMatrixAt(i, dummy.matrix)
        }
        satellites.instanceMatrix.needsUpdate = true
        orbitGroups.forEach((group, index) => {
          group.rotation.z = orbitConfigs[index].tilt[2] + Math.sin(time * 0.22 + index * 1.4) * 0.045
        })
      }

      const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
      let pulse = 0
      let last = performance.now()
      let start = last
      let raf = 0
      let visible = true

      function onPointerMove(event: PointerEvent) {
        const rect = host!.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const nx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.65)
        const ny = (event.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.65)
        pointer.targetX = Math.max(-1, Math.min(1, nx))
        pointer.targetY = Math.max(-1, Math.min(1, ny))
      }
      function onPointerDown(event: PointerEvent) {
        if (event.pointerType === 'touch') return
        const rect = host!.getBoundingClientRect()
        if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
          pulse = Math.min(1.25, pulse + 0.9)
        }
      }

      function renderAt(now: number) {
        const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
        last = now
        const t = (now - start) / 1000
        pointer.x += (pointer.targetX - pointer.x) * (1 - Math.exp(-4.5 * dt))
        pointer.y += (pointer.targetY - pointer.y) * (1 - Math.exp(-4.5 * dt))
        pulse *= Math.exp(-2.8 * dt)
        const scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)))
        updateScene(t, pulse, pointer.x, pointer.y, scroll)
        renderer.render(scene, camera)
      }

      function frame(now: number) {
        raf = window.requestAnimationFrame(frame)
        if (!visible || document.hidden) {
          last = now
          return
        }
        renderAt(now)
      }

      if (reducedMotion) {
        updateScene(0.85, 0, 0, 0, 0)
        renderer.render(scene, camera)
      } else {
        window.addEventListener('pointermove', onPointerMove, { passive: true })
        window.addEventListener('pointerdown', onPointerDown, { passive: true })
      }

      const resizeObserver = new ResizeObserver(() => {
        resize()
        if (reducedMotion) {
          updateScene(0.85, 0, 0, 0, 0)
          renderer.render(scene, camera)
        }
      })
      resizeObserver.observe(host!)

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true
        },
        { threshold: 0.01 },
      )
      intersectionObserver.observe(host!)

      if (!reducedMotion) {
        start = performance.now()
        last = start
        raf = window.requestAnimationFrame(frame)
      }

      requestAnimationFrame(() => {
        if (alive) setReady(true)
      })

      cleanup = () => {
        window.cancelAnimationFrame(raf)
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerdown', onPointerDown)
        resizeObserver.disconnect()
        intersectionObserver.disconnect()
        for (const geometry of geometries) geometry.dispose()
        for (const material of materials) material.dispose()
        envTarget.dispose()
        renderer.dispose()
        renderer.getContext().getExtension('WEBGL_lose_context')?.loseContext()
        canvas.remove()
      }
    }

    boot().catch(() => {
      if (alive) setFailed(true)
    })

    return () => {
      alive = false
      cleanup?.()
    }
  }, [])

  return (
    <div ref={hostRef} className={cx('hero-scene pointer-events-none relative h-full w-full', className)} data-ready={ready} data-failed={failed}>
      {!ready && <div aria-hidden className="hero-orb-fallback" data-failed={failed} />}
    </div>
  )
}

import { useEffect, useRef } from 'react'

// A full-screen WebGL layer that draws a slow, merging liquid-metal trail
// behind the pointer. It never replaces the native cursor and turns itself off
// for touch input and reduced-motion preferences.

const COUNT = 24
const MAX_DPR = 2

const VERTEX = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAGMENT = `
precision highp float;
#define COUNT ${COUNT}

uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uIntensity;
uniform vec4 uBlobs[COUNT];

void main() {
  // Work in CSS pixels with the origin at the top left.
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  float field = 0.0;
  float warm = 0.0;
  vec2 grad = vec2(0.0);

  for (int i = 0; i < COUNT; i++) {
    vec4 b = uBlobs[i];
    float r2 = b.z * b.z;
    vec2 d = p - b.xy;
    float q = dot(d, d) + 5.0;
    float f = r2 / q;
    field += f;
    warm += f * b.w;
    grad += -2.0 * f * d / q;
  }

  float body = smoothstep(0.86, 1.03, field);
  if (body < 0.004) discard;

  vec2 uv = p / max(uRes / uDpr, vec2(1.0));
  float heat = clamp(warm / max(field, 0.0001), 0.0, 1.0);
  float diagonal = clamp(uv.x * 0.55 + (1.0 - uv.y) * 0.45, 0.0, 1.0);

  vec3 iris = vec3(0.353, 0.333, 0.871);
  vec3 lilac = vec3(0.78, 0.765, 1.0);
  vec3 sky = vec3(0.60, 0.85, 1.0);
  vec3 flame = vec3(1.0, 0.42, 0.29);

  vec3 base = mix(iris, sky, smoothstep(0.2, 0.85, diagonal));
  base = mix(base, flame, smoothstep(0.35, 1.0, heat) * 0.66);
  base = mix(base, lilac, smoothstep(0.5, 1.5, field) * 0.3);

  // Derive a soft pseudo-normal from the metaball gradient so the merged
  // trail gets one continuous liquid sheen instead of separate blob rings.
  vec3 n = normalize(vec3(grad * 6.5, 1.0));
  vec3 lightDir = normalize(vec3(-0.5, -0.65, 0.78));
  vec3 halfDir = normalize(lightDir + vec3(0.0, 0.0, 1.0));
  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.8);
  float spec = pow(max(dot(n, halfDir), 0.0), 46.0);

  vec3 col = base * (0.82 + 0.28 * clamp(n.z, 0.0, 1.0));
  col += lilac * rim * 0.68;
  col += vec3(1.0, 0.97, 0.94) * spec * 0.95;

  float pulse = 1.0 + 0.04 * sin(uTime * 2.2);
  float alpha = body * (0.76 + rim * 0.2 + spec * 0.22) * uIntensity * pulse * (1.0 - heat * 0.28);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
}
`

type Point = { x: number; y: number; r: number; heat: number }

export function LiquidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) return

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    })
    if (!gl) return

    function compile(type: number, source: string) {
      const shader = gl!.createShader(type)
      if (!shader) return null
      gl!.shaderSource(shader, source)
      gl!.compileShader(shader)
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
        console.warn('Liquid cursor shader could not compile.', gl!.getShaderInfoLog(shader))
        gl!.deleteShader(shader)
        return null
      }
      return shader
    }

    const vertex = compile(gl.VERTEX_SHADER, VERTEX)
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT)
    if (!vertex || !fragment) return

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Liquid cursor program could not link.')
      return
    }
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, 'uRes')
    const uDpr = gl.getUniformLocation(program, 'uDpr')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uIntensity = gl.getUniformLocation(program, 'uIntensity')
    const uBlobs = gl.getUniformLocation(program, 'uBlobs[0]')

    const points: Point[] = Array.from({ length: COUNT }, (_, index) => {
      const t = index / (COUNT - 1)
      return { x: -1000, y: -1000, r: 5 + 25 * Math.pow(1 - t, 0.85), heat: Math.pow(t, 0.8) }
    })
    const blobData = new Float32Array(COUNT * 4)

    let width = 0
    let height = 0
    let dpr = 1
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const nextW = Math.max(1, Math.floor(window.innerWidth * dpr))
      const nextH = Math.max(1, Math.floor(window.innerHeight * dpr))
      if (nextW === width && nextH === height) return
      width = nextW
      height = nextH
      canvas!.width = width
      canvas!.height = height
      gl!.viewport(0, 0, width, height)
    }
    resize()

    const target = { x: -1000, y: -1000, active: false, lastMove: 0 }
    let intensity = 0
    let burst = 0
    let snapped = false
    let raf = 0
    let last = performance.now()
    let start = last

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      target.x = event.clientX
      target.y = event.clientY
      target.active = true
      target.lastMove = performance.now()
      if (!snapped) {
        for (const point of points) {
          point.x = target.x
          point.y = target.y
        }
        snapped = true
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      onPointerMove(event)
      burst = 1
    }

    function hide() {
      target.active = false
      snapped = false
    }

    function onVisibility() {
      if (document.hidden) hide()
      last = performance.now()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('blur', hide)
    document.documentElement.addEventListener('mouseleave', hide)
    document.addEventListener('visibilitychange', onVisibility)

    function frame(now: number) {
      raf = window.requestAnimationFrame(frame)
      if (document.hidden) return
      if (reducedMotion.matches) {
        gl!.clearColor(0, 0, 0, 0)
        gl!.clear(gl!.COLOR_BUFFER_BIT)
        return
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const time = (now - start) / 1000
      resize()

      // Fade out when the pointer has left the window; otherwise stay awake
      // for a short while after the last movement.
      const idle = now - target.lastMove
      const wantIntensity = target.active && idle < 2600 ? 0.9 + burst * 0.1 : 0
      intensity += (wantIntensity - intensity) * (1 - Math.exp(-7 * dt))
      burst *= Math.exp(-3.2 * dt)

      if (intensity < 0.008) {
        gl!.clearColor(0, 0, 0, 0)
        gl!.clear(gl!.COLOR_BUFFER_BIT)
        return
      }

      // The head chases the pointer; each point behind it lags a little more,
      // which gives the trail its stretching, merging quality.
      const head = points[0]
      const headStiffness = 1 - Math.exp(-22 * dt)
      head.x += (target.x - head.x) * headStiffness
      head.y += (target.y - head.y) * headStiffness

      for (let i = 1; i < COUNT; i++) {
        const point = points[i]
        const previous = points[i - 1]
        const stiffness = 1 - Math.exp(-(17.5 - i * 0.35) * dt)
        point.x += (previous.x - point.x) * stiffness
        point.y += (previous.y - point.y) * stiffness
      }

      for (let i = 0; i < COUNT; i++) {
        const point = points[i]
        const phase = time * (1.9 + (i % 4) * 0.12) + i * 0.83
        const wobble = Math.min(5.5, i * 0.26)
        const x = point.x + Math.sin(phase) * wobble
        const y = point.y + Math.cos(phase * 0.86 + 1.7) * wobble
        const pulse = 1 + 0.065 * Math.sin(time * 2.4 + i * 0.55) + burst * 0.32 * (1 - i / COUNT)
        blobData[i * 4] = x
        blobData[i * 4 + 1] = y
        blobData[i * 4 + 2] = point.r * pulse * (1 + burst * 0.2)
        blobData[i * 4 + 3] = point.heat
      }

      gl!.clearColor(0, 0, 0, 0)
      gl!.clear(gl!.COLOR_BUFFER_BIT)
      gl!.useProgram(program!)
      gl!.uniform2f(uRes, width, height)
      gl!.uniform1f(uDpr, dpr)
      gl!.uniform1f(uTime, time)
      gl!.uniform1f(uIntensity, intensity)
      gl!.uniform4fv(uBlobs, blobData)
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
    }

    start = performance.now()
    last = start
    raf = window.requestAnimationFrame(frame)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('blur', hide)
      document.documentElement.removeEventListener('mouseleave', hide)
      document.removeEventListener('visibilitychange', onVisibility)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
      // Do not call WEBGL_lose_context here: React StrictMode remounts reuse
      // the same canvas, and a deliberately lost context cannot be reused.
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="liquid-cursor" />
}

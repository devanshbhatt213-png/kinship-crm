import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router'

import { Shell } from './components/Shell'
import { Spinner, ToastProvider } from './components/ui'
import { ApiError, useMe } from './lib/api'
import { isStaticSite } from './lib/site'
import { Agent } from './pages/Agent'
import { Companies } from './pages/Companies'
import { CompanyDetail } from './pages/CompanyDetail'
import { ContactDetail } from './pages/ContactDetail'
import { Contacts } from './pages/Contacts'
import { Deals } from './pages/Deals'
import { Landing } from './pages/Landing'
import { LegalDoc, LegalHub, LegalLayout } from './pages/Legal'
import { Onboarding } from './pages/Onboarding'
import { Overview } from './pages/Overview'
import { Settings } from './pages/Settings'
import { SetupNeeded, SignIn } from './pages/SignIn'
import { Tasks } from './pages/Tasks'

const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 15_000 } },
})

function Gate() {
  const me = useMe()
  const location = useLocation()
  if (me.isLoading) {
    return (
      <div className="grid h-full place-items-center">
        <Spinner />
      </div>
    )
  }
  if (me.error instanceof ApiError) {
    if (me.error.status === 401) return <SignIn />
    if (me.error.status === 503) return <SetupNeeded message={me.error.message} />
  }
  if (me.error) return <SetupNeeded message={me.error.message} />
  if (me.data) {
    const onboarded = me.data.user.onboarded
    const onOnboarding = location.pathname === '/app/onboarding'
    if (!onboarded && !onOnboarding) return <Navigate to="/app/onboarding" replace />
    if (onboarded && onOnboarding) return <Navigate to="/app" replace />
  }
  return <Outlet />
}

/**
 * Public pages scroll the window; the signed-in workspace locks the viewport
 * and scrolls inside its own panel (like the original CRM shell).
 */
function PageEffects() {
  const location = useLocation()

  useEffect(() => {
    const isApp = location.pathname === '/app' || location.pathname.startsWith('/app/')
    document.documentElement.classList.toggle('site-scroll', !isApp)
    return () => document.documentElement.classList.remove('site-scroll')
  }, [location.pathname])

  useEffect(() => {
    if (location.pathname.startsWith('/app')) return
    const id = location.hash.slice(1)
    if (!id) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
      return
    }
    if (id === 'main') {
      document.getElementById('main')?.focus?.()
      return
    }
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 90)
    return () => window.clearTimeout(timer)
  }, [location.pathname, location.hash])

  return null
}

export function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

  return (
    <QueryClientProvider client={client}>
      <ToastProvider>
        <BrowserRouter basename={basename}>
          <PageEffects />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/legal" element={<LegalLayout />}>
              <Route index element={<LegalHub />} />
              <Route path=":slug" element={<LegalDoc />} />
            </Route>
            {!isStaticSite && (
              <Route path="/app" element={<Gate />}>
                <Route path="onboarding" element={<Onboarding />} />
                <Route element={<Shell />}>
                  <Route index element={<Overview />} />
                  <Route path="contacts" element={<Contacts />} />
                  <Route path="contacts/:id" element={<ContactDetail />} />
                  <Route path="companies" element={<Companies />} />
                  <Route path="companies/:id" element={<CompanyDetail />} />
                  <Route path="deals" element={<Deals />} />
                  <Route path="tasks" element={<Tasks />} />
                  <Route path="agent" element={<Agent />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/app" replace />} />
                </Route>
              </Route>
            )}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}

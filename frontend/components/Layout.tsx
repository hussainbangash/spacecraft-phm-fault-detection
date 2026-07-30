import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { api, API_BASE } from '../lib/api'

const NAV = [
  { href: '/', label: 'Diagnostics' },
  { href: '/analytics', label: 'Analytics' },
]

/**
 * `degraded` = the API answers but its models failed to load, so every
 * prediction will 500. Worth distinguishing: "online" would be misleading.
 */
type Health = 'checking' | 'online' | 'degraded' | 'offline'

/**
 * Shared page shell: title, top nav, and a live backend indicator.
 *
 * The health dot matters for a demo - previously, if the FastAPI backend wasn't
 * running you only found out by triggering a request and reading a raw axios
 * error. Now the state is visible before you touch anything.
 */
export default function Layout({
  children,
  title,
  description,
}: {
  children: ReactNode
  title: string
  description?: string
}) {
  const router = useRouter()
  const [health, setHealth] = useState<Health>('checking')

  useEffect(() => {
    let cancelled = false
    const ping = async () => {
      try {
        const { data } = await api.get<{ status?: string; models_loaded?: boolean }>('/health', {
          timeout: 4000,
        })
        if (!cancelled) setHealth(data?.models_loaded === false ? 'degraded' : 'online')
      } catch {
        if (!cancelled) setHealth('offline')
      }
    }
    void ping()
    const id = setInterval(ping, 20_000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  const dot = {
    online: 'bg-emerald-400',
    degraded: 'bg-amber-400',
    offline: 'bg-rose-400',
    checking: 'bg-slate-500',
  }[health]
  const healthLabel = {
    online: 'Backend online',
    degraded: 'Models not loaded',
    offline: 'Backend offline',
    checking: 'Checking…',
  }[health]
  const healthHint = {
    online: API_BASE,
    degraded: `${API_BASE} is running but its models failed to load, so predictions will fail. Check the backend log.`,
    offline: `Cannot reach ${API_BASE}.`,
    checking: API_BASE,
  }[health]

  return (
    <>
      <Head>
        <title>{`${title} · Spacecraft PHM`}</title>
        <meta
          name="description"
          content={
            description ??
            'Machine-learning fault detection for spacecraft propulsion telemetry (JAXA / PHMAP-2023).'
          }
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#070b16" />
      </Head>

      <div className="min-h-screen">
        <header className="sticky top-0 z-20 border-b border-ink-700/70 bg-ink-950/80 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link href="/" className="group flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-300">
                {/* Satellite glyph */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 2v4M12 18v4M2 12h4M18 12h4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-bold tracking-tight text-white">
                  Spacecraft PHM
                </span>
                <span className="block text-[11px] uppercase tracking-[0.14em] text-slate-500">
                  Fault detection
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-2">
              <nav aria-label="Primary" className="flex items-center gap-1">
                {NAV.map((item) => {
                  const active = router.pathname === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                        active
                          ? 'bg-sky-500/10 text-sky-300'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </nav>

              <span
                title={`${healthLabel} - ${healthHint}`}
                aria-live="polite"
                className="flex items-center gap-2 rounded-lg border border-ink-700 px-3 py-2 text-xs text-slate-400"
              >
                <span className={`h-2 w-2 rounded-full ${dot}`} />
                <span className="hidden sm:inline">{healthLabel}</span>
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
            {description ? (
              <p className="mt-2 max-w-2xl text-sm text-slate-400">{description}</p>
            ) : null}
          </div>
          {children}
        </main>

        <footer className="border-t border-ink-700/70 px-4 py-6 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <p>
              Five RandomForest heads over JAXA propulsion telemetry (PHMAP-2023 challenge data).
            </p>
            <a
              href="https://github.com/hussainbangash/spacecraft-phm-fault-detection"
              className="transition hover:text-slate-300"
            >
              Source on GitHub
            </a>
          </div>
        </footer>
      </div>
    </>
  )
}

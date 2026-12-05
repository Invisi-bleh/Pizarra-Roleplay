import { useState } from 'react'
import { ShieldAlert, Sparkles } from 'lucide-react'
import { signInWithDiscord } from '../../services/authService'

interface LoginScreenProps {
  authError?: string | null
}

export function LoginScreen({ authError }: LoginScreenProps) {
  const [busy, setBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState(authError ?? '')

  async function handleLogin() {
    setBusy(true)
    setErrorMessage('')

    try {
      await signInWithDiscord()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      const isWhitelist = /whitelist|acceso denegado|not allowed|trigger/i.test(message)
      setErrorMessage(
        isWhitelist
          ? 'Tu cuenta de Discord no está autorizada en la lista de acceso. Contacta al equipo de Aldea Roleplay para solicitar acceso.'
          : `No se pudo iniciar sesión con Discord: ${message}`,
      )
      setBusy(false)
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#eee5d4] px-4 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-100 via-[#eee5d4] to-[#d8c8aa]" />
      <div className="relative w-full max-w-md rounded-3xl border border-white/70 bg-white/90 p-8 shadow-[0_24px_70px_-25px_rgba(70,50,24,0.5)] backdrop-blur">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
          <Sparkles size={30} />
        </div>
        <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-amber-800">
          Aldea Roleplay
        </p>
        <h1 className="mt-3 text-center font-serif text-3xl font-bold leading-tight text-slate-800">
          Wikipedia de Pizarra Virtual
        </h1>
        <p className="mt-3 text-center leading-6 text-slate-600">
          Historias, personajes y recuerdos compartidos en un solo lugar.
        </p>
        {errorMessage && (
          <div
            className="mt-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-5 text-red-800"
            role="alert"
          >
            <ShieldAlert className="mt-0.5 shrink-0" size={18} />
            <span>{errorMessage}</span>
          </div>
        )}
        <button
          className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[#5865f2] px-5 py-3.5 font-semibold text-white shadow-lg shadow-indigo-900/15 transition hover:bg-[#4752c4] disabled:cursor-wait disabled:opacity-70"
          disabled={busy}
          onClick={handleLogin}
          type="button"
        >
          <span className="text-xl" aria-hidden="true">◉</span>
          {busy ? 'Conectando con Discord…' : 'Continuar con Discord'}
        </button>
        <p className="mt-4 text-center text-xs leading-5 text-slate-500">
          El acceso está limitado a las cuentas incluidas en la whitelist del servidor.
        </p>
      </div>
    </main>
  )
}

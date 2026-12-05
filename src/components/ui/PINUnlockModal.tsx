import { useState } from 'react'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { verifyPin } from '../../services/authService'
import { Modal } from './Modal'

interface PINUnlockModalProps {
  onClose: () => void
  onUnlock: () => void
}

export function PINUnlockModal({ onClose, onUnlock }: PINUnlockModalProps) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')

    try {
      const valid = await verifyPin(pin)
      if (!valid) {
        setError('PIN incorrecto o aún no configurado para esta cuenta.')
        return
      }
      onUnlock()
    } catch (verificationError) {
      setError(
        verificationError instanceof Error
          ? verificationError.message
          : 'No se pudo verificar el PIN.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose} title="Desbloquear modo de edición">
      <div className="mb-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm leading-5 text-amber-900">
        <LockKeyhole className="mt-0.5 shrink-0" size={18} />
        <p>La pizarra está en modo lectura. Verifica tu PIN para habilitar cambios.</p>
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-semibold text-slate-700" htmlFor="pin">
          PIN de seguridad
        </label>
        <input
          autoComplete="one-time-code"
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-lg tracking-[0.35em] outline-none focus:border-amber-600 focus:ring-4 focus:ring-amber-100"
          id="pin"
          inputMode="numeric"
          maxLength={6}
          onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))}
          pattern="[0-9]{4,6}"
          placeholder="••••"
          required
          type="password"
          value={pin}
        />
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex items-center justify-between pt-2">
          <button
            className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            onClick={onClose}
            type="button"
          >
            Cancelar
          </button>
          <button
            className="flex items-center gap-2 rounded-lg bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-900 disabled:opacity-60"
            disabled={busy}
            type="submit"
          >
            <ShieldCheck size={17} />
            {busy ? 'Verificando…' : 'Entrar en modo edición'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { PawPrint } from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface PasswordRecoveryPageProps {
  isAuthLoading: boolean
  isAuthenticated: boolean
}

export function PasswordRecoveryPage({
  isAuthLoading,
  isAuthenticated,
}: PasswordRecoveryPageProps) {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success'
    message: string
  } | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (password !== confirmPassword) {
      setFeedback({ type: 'error', message: 'As senhas não são iguais.' })
      return
    }

    setIsSubmitting(true)
    setFeedback(null)

    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error

      setFeedback({ type: 'success', message: 'Senha atualizada com sucesso.' })
      navigate('/', { replace: true })
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error
          ? error.message
          : 'Não foi possível atualizar sua senha.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-amber-900/10 bg-white p-6 shadow-xl">
        <div className="mb-6 text-center">
          <PawPrint className="mx-auto mb-2 h-7 w-7 text-amber-600" />
          <h1 className="text-2xl font-bold text-amber-950">
            Redefinir senha
          </h1>
        </div>

        {isAuthLoading ? (
          <p role="status" className="text-center text-sm text-amber-800">
            Validando o link de recuperação...
          </p>
        ) : !isAuthenticated ? (
          <div className="space-y-4 text-center">
            <p role="alert" className="text-sm text-amber-800">
              Este link de recuperação é inválido ou expirou. Solicite um novo link pela tela de login.
            </p>
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className="w-full rounded-xl bg-amber-600 px-4 py-3 text-sm font-bold text-white hover:bg-amber-700"
            >
              Voltar ao início
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {feedback && (
              <p
                role={feedback.type === 'error' ? 'alert' : 'status'}
                className={`rounded-xl px-4 py-3 text-sm ${
                  feedback.type === 'error'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-green-50 text-green-700'
                }`}
              >
                {feedback.message}
              </p>
            )}
            <div>
              <label htmlFor="new-password" className="mb-1 block text-sm font-bold text-amber-900">
                Nova senha
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-xl border border-amber-200 px-4 py-2.5 text-sm text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-1 block text-sm font-bold text-amber-900">
                Confirme a nova senha
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-xl border border-amber-200 px-4 py-2.5 text-sm text-amber-950 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-amber-600 px-4 py-3 text-sm font-bold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Atualizando...' : 'Salvar nova senha'}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}

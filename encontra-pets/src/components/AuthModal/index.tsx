import { PawPrint } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import { formatBrazilianPhone, normalizeBrazilianPhone } from '@/lib/phone';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot-password';

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');

  // Estados dos formulários
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);
    setFeedback(null);

    try {
      if (mode === 'forgot-password') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/redefinir-senha`,
        });
        if (error) throw error;

        setFeedback({
          type: 'success',
          message: 'Se houver uma conta para este e-mail, você receberá um link para redefinir sua senha.',
        });
        return;
      }

      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        onClose();
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name, phone },
        },
      });

      if (error) throw error;

      if (data.session) {
        onClose();
      } else {
        setFeedback({
          type: 'success',
          message: 'Conta criada. Verifique seu e-mail para confirmar o cadastro antes de entrar.',
        });
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Não foi possível concluir a autenticação.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-amber-900/10">
        
        {/* Botão Fechar */}
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center rounded-full bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors disabled:opacity-50"
        >
          ✕
        </button>

        {/* Cabeçalho do Modal */}
        <div className="p-6 pb-0 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <PawPrint className="h-6 w-6 text-amber-600" />
            <h2 className="text-2xl font-bold text-amber-950 font-display">
              {mode === 'login'
                ? 'Entrar na Conta'
                : mode === 'register'
                  ? 'Criar Conta'
                  : 'Recuperar senha'}
            </h2>
          </div>
          <p className="text-sm text-amber-800/70 mt-1">
            {mode === 'login'
              ? 'Acesse sua conta para gerenciar seus pets'
              : mode === 'register'
                ? 'Crie sua conta para cadastrar pets e ajudar a comunidade'
                : 'Informe seu e-mail para receber o link de recuperação'}
          </p>

          {/* Abas Alternadoras: Entrar / Cadastrar */}
          {mode !== 'forgot-password' && (
            <div className="flex bg-amber-100/60 p-1 rounded-xl mt-6">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-white text-amber-950 shadow-sm'
                    : 'text-amber-900/70 hover:text-amber-950'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setMode('register')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  mode === 'register'
                    ? 'bg-white text-amber-950 shadow-sm'
                    : 'text-amber-900/70 hover:text-amber-950'
                }`}
              >
                Criar Conta
              </button>
            </div>
          )}
        </div>

        {/* Formulário Dinâmico */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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

          {mode === 'register' && (
            <>
              <div>
                <label className="block text-sm font-bold text-amber-900 mb-1">
                  Nome Completo
                </label>
                <input
                  type="text"
                  placeholder="Seu nome completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-amber-200 text-sm text-amber-950 placeholder-amber-800/40 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-amber-900 mb-1">
                  Telefone / WhatsApp
                </label>
                <input
                  type="tel"
                  placeholder="(34) 99999-9999"
                  value={formatBrazilianPhone(phone)}
                  onChange={(e) => setPhone(normalizeBrazilianPhone(e.target.value))}
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={15}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-amber-200 text-sm text-amber-950 placeholder-amber-800/40 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-bold text-amber-900 mb-1">
              E-mail
            </label>
            <input
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-amber-200 text-sm text-amber-950 placeholder-amber-800/40 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>

          {mode !== 'forgot-password' && (
            <div>
              <label className="block text-sm font-bold text-amber-900 mb-1">
                Senha
              </label>
              <input
                type="password"
                placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-amber-200 text-sm text-amber-950 placeholder-amber-800/40 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
          )}

          {mode === 'login' && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setMode('forgot-password');
                setFeedback(null);
              }}
              className="text-sm font-semibold text-amber-700 hover:text-amber-900 disabled:opacity-50"
            >
              Esqueceu sua senha?
            </button>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-md transition-all mt-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? 'Aguarde...'
              : mode === 'login'
                ? 'Entrar na Conta'
                : mode === 'register'
                  ? 'Cadastrar'
                  : 'Enviar link de recuperação'}
          </button>

          {mode === 'forgot-password' && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setMode('login');
                setFeedback(null);
              }}
              className="w-full text-sm font-semibold text-amber-800 hover:text-amber-950 disabled:opacity-50"
            >
              Voltar ao login
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  KeyRound,
  Loader2,
  Mail,
  User,
  X,
} from 'lucide-react';
import type { AuthModalMode } from '../../types/auth';
import {
  getSupabaseConfigStatus,
  isSupabaseConfigured,
} from '../../lib/supabaseClient';
import {
  sendPasswordResetEmail,
  signInWithEmail,
  signUpWithEmail,
} from '../../services/authService';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { SPRING_SNAPPY } from '../ui/AdventureMotion';

interface AuthModalProps {
  open: boolean;
  initialMode?: AuthModalMode;
  onClose: () => void;
  onAuthSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const configStatus = getSupabaseConfigStatus();

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await signInWithEmail({ email, password });
        if (!res.ok) {
          setErrorMessage(res.error ?? 'Could not sign in.');
          return;
        }
        onAuthSuccess?.();
        onClose();
      } else if (mode === 'register') {
        const res = await signUpWithEmail({
          email,
          password,
          displayName: displayName || email.split('@')[0] || 'Traveler',
        });
        if (!res.ok) {
          setErrorMessage(res.error ?? 'Could not create account.');
          return;
        }
        if (res.needsEmailConfirmation) {
          setSuccessMessage(
            'Account created! Check your inbox for your confirmation link, then sign in to sync your Japanese journey.'
          );
          setPassword('');
        } else {
          onAuthSuccess?.();
          onClose();
        }
      } else {
        const res = await sendPasswordResetEmail(email);
        if (!res.ok) {
          setErrorMessage(res.error ?? 'Could not send password reset email.');
          return;
        }
        setSuccessMessage(
          'Password reset link sent! Check your inbox to choose a new password.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="koto-auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={SPRING_SNAPPY}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#EDF2F9] bg-[#F8FAFD] px-6 py-5">
              <div className="flex items-center gap-3.5">
                <CompanionAvatar
                  characterId="mochi"
                  mood={successMessage ? 'celebrating' : 'happy'}
                  size="sm"
                />
                <div>
                  <p className="text-xs font-semibold text-[#2563EB]">
                    KOTO Cloud Sync
                  </p>
                  <h2
                    id="koto-auth-modal-title"
                    className="font-display text-xl font-extrabold text-[#172033]"
                  >
                    {mode === 'login'
                      ? 'Welcome Back, Traveler'
                      : mode === 'register'
                        ? 'Save Your Japan Journey'
                        : 'Reset Your Password'}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign in dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#64748B] transition-colors hover:bg-[#EDF2F9] hover:text-[#172033]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Mode tabs (Login / Register) */}
              {mode !== 'reset' ? (
                <div
                  role="tablist"
                  aria-label="Account mode"
                  className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => {
                      setMode('login');
                      setErrorMessage(null);
                      setSuccessMessage(null);
                    }}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 font-display text-xs font-bold transition-colors ${
                      mode === 'login'
                        ? 'bg-white text-[#172033] shadow-xs'
                        : 'text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'register'}
                    onClick={() => {
                      setMode('register');
                      setErrorMessage(null);
                      setSuccessMessage(null);
                    }}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 font-display text-xs font-bold transition-colors ${
                      mode === 'register'
                        ? 'bg-white text-[#172033] shadow-xs'
                        : 'text-[#64748B] hover:text-[#172033]'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              ) : null}

              {/* Configuration notice when env vars aren't set yet */}
              {!isSupabaseConfigured ? (
                <div
                  role="status"
                  className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs leading-relaxed text-[#92400E]"
                >
                  <p className="font-display text-sm font-bold text-[#92400E]">
                    Connect your Supabase project to enable sign-in
                  </p>
                  <p className="mt-1">
                    Add{' '}
                    <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono font-semibold">
                      {configStatus.missingVars.join(' & ')}
                    </code>{' '}
                    to your environment variables and apply the migration in{' '}
                    <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono">
                      supabase/migrations/
                    </code>
                    . You can continue learning as a guest right away!
                  </p>
                </div>
              ) : null}

              {errorMessage ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-[#FECACA] bg-[#FFF1F2] p-3.5 text-xs font-medium text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5484D]" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              {successMessage ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-2xl border border-[#BBF7D0] bg-[#ECFDF3] p-3.5 text-xs font-medium text-[#14532D]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                  <span>{successMessage}</span>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' ? (
                  <div>
                    <label
                      htmlFor="koto-auth-name"
                      className="block text-xs font-bold text-[#334155]"
                    >
                      Display Name
                    </label>
                    <div className="relative mt-1.5">
                      <User
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                        aria-hidden="true"
                      />
                      <input
                        id="koto-auth-name"
                        type="text"
                        autoComplete="name"
                        maxLength={60}
                        placeholder="e.g. Yuki"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] py-2.5 pr-4 pl-10 text-sm text-[#172033] outline-none transition-colors focus:border-[#2563EB] focus:bg-white"
                      />
                    </div>
                  </div>
                ) : null}

                <div>
                  <label
                    htmlFor="koto-auth-email"
                    className="block text-xs font-bold text-[#334155]"
                  >
                    Email Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                      aria-hidden="true"
                    />
                    <input
                      id="koto-auth-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] py-2.5 pr-4 pl-10 text-sm text-[#172033] outline-none transition-colors focus:border-[#2563EB] focus:bg-white"
                    />
                  </div>
                </div>

                {mode !== 'reset' ? (
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="koto-auth-password"
                        className="block text-xs font-bold text-[#334155]"
                      >
                        Password
                      </label>
                      {mode === 'login' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setMode('reset');
                            setErrorMessage(null);
                            setSuccessMessage(null);
                          }}
                          className="text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          Forgot password?
                        </button>
                      ) : null}
                    </div>
                    <div className="relative mt-1.5">
                      <KeyRound
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                        aria-hidden="true"
                      />
                      <input
                        id="koto-auth-password"
                        type="password"
                        required
                        minLength={6}
                        autoComplete={
                          mode === 'login' ? 'current-password' : 'new-password'
                        }
                        placeholder="At least 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] py-2.5 pr-4 pl-10 text-sm text-[#172033] outline-none transition-colors focus:border-[#2563EB] focus:bg-white"
                      />
                    </div>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting || !isSupabaseConfigured}
                  className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold ${
                    submitting || !isSupabaseConfigured
                      ? 'bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                      : 'btn-tactile-torii'
                  }`}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Please wait...</span>
                    </>
                  ) : (
                    <>
                      <Cloud className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {mode === 'login'
                          ? 'Log In & Sync Progress'
                          : mode === 'register'
                            ? 'Create Account'
                            : 'Send Reset Link'}
                      </span>
                    </>
                  )}
                </button>
              </form>

              <div className="flex items-center justify-between border-t border-[#EDF2F9] pt-4 text-xs">
                {mode === 'reset' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setErrorMessage(null);
                      setSuccessMessage(null);
                    }}
                    className="font-semibold text-[#2563EB] hover:underline"
                  >
                    Back to Log In
                  </button>
                ) : (
                  <span className="text-[#64748B]">
                    Guest progress stays safe until you sync.
                  </span>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="font-bold text-[#475569] hover:text-[#172033]"
                >
                  Continue as Guest
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { AuthModalMode } from '../../types/auth';
import {
  getSupabaseConfigStatus,
  isSupabaseConfigured,
} from '../../lib/supabaseClient';
import {
  resendConfirmationEmail,
  sendPasswordResetEmail,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  updateAccountPassword,
} from '../../services/authService';
import { CompanionAvatar } from '../character/CompanionAvatar';
import { SPRING_SNAPPY } from '../ui/AdventureMotion';

interface AuthModalProps {
  open: boolean;
  initialMode?: AuthModalMode;
  onClose: () => void;
  onAuthSuccess?: () => void;
  onPasswordUpdated?: () => void;
}

const RESEND_COOLDOWN_SECONDS = 30;

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  onClose,
  onAuthSuccess,
  onPasswordUpdated,
}) => {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pendingConfirmationEmail, setPendingConfirmationEmail] = useState<
    string | null
  >(null);
  const [duplicateAccountDetected, setDuplicateAccountDetected] =
    useState(false);
  const [showResendOnLogin, setShowResendOnLogin] = useState(false);

  const submitLockRef = useRef(false);
  const oauthLockRef = useRef(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const configStatus = getSupabaseConfigStatus();
  const isBusy = submitting || oauthLoading;

  const clearFeedback = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setDuplicateAccountDetected(false);
    setShowResendOnLogin(false);
  };

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      clearFeedback();
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setOauthLoading(false);
      oauthLockRef.current = false;
      if (initialMode !== 'register') {
        setPendingConfirmationEmail(null);
      }
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (!open) {
      if (previousFocusRef.current) {
        const el = previousFocusRef.current;
        previousFocusRef.current = null;
        window.requestAnimationFrame(() => {
          if (el.isConnected) el.focus();
        });
      }
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusTimer = window.setTimeout(() => {
      const container = dialogRef.current;
      if (!container) return;
      const firstInput = container.querySelector<HTMLElement>(
        'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (firstInput) {
        firstInput.focus();
      } else {
        container.focus();
      }
    }, 20);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const container = dialogRef.current;
      if (!container) return;
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !container.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose, isBusy]);

  const switchMode = (nextMode: AuthModalMode) => {
    if (isBusy) return;
    setMode(nextMode);
    clearFeedback();
    setPassword('');
    setConfirmPassword('');
    if (nextMode !== 'register') {
      setPendingConfirmationEmail(null);
    }
  };

  const handleGoogleSignIn = async () => {
    if (oauthLockRef.current || isBusy || !isSupabaseConfigured) return;
    oauthLockRef.current = true;
    clearFeedback();
    setOauthLoading(true);
    try {
      const res = await signInWithGoogle();
      if (!res.ok) {
        setErrorMessage(
          res.error ??
            'Could not start Google sign-in right now. Please try email and password.'
        );
        setOauthLoading(false);
        oauthLockRef.current = false;
      }
      // On success, the browser redirects to Google via Supabase PKCE OAuth.
    } catch {
      setErrorMessage(
        'Could not start Google sign-in right now. Please try email and password.'
      );
      setOauthLoading(false);
      oauthLockRef.current = false;
    }
  };

  const handleResendConfirmation = async (targetEmail: string) => {
    if (resending || resendCooldown > 0 || !targetEmail.trim()) return;
    setResending(true);
    setErrorMessage(null);
    try {
      const res = await resendConfirmationEmail(targetEmail);
      if (!res.ok) {
        setErrorMessage(
          res.error ?? 'Could not resend confirmation email right now.'
        );
        return;
      }
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setSuccessMessage(
        `A fresh confirmation link has been sent to ${targetEmail.trim()}. Check your inbox and spam folder.`
      );
      setShowResendOnLogin(false);
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isBusy) return;

    submitLockRef.current = true;
    clearFeedback();
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await signInWithEmail({ email, password });
        if (!res.ok) {
          setErrorMessage(res.error ?? 'Could not sign in.');
          if (res.emailNotConfirmed) {
            setShowResendOnLogin(true);
          }
          return;
        }
        onAuthSuccess?.();
        onClose();
      } else if (mode === 'register') {
        const normalizedEmail = email.trim();
        const res = await signUpWithEmail({
          email: normalizedEmail,
          password,
          displayName: displayName || normalizedEmail.split('@')[0] || 'Traveler',
        });
        if (!res.ok) {
          setErrorMessage(res.error ?? 'Could not create account.');
          if (res.alreadyRegistered) {
            setDuplicateAccountDetected(true);
          }
          return;
        }
        if (res.needsEmailConfirmation) {
          setPendingConfirmationEmail(normalizedEmail);
          setResendCooldown(RESEND_COOLDOWN_SECONDS);
          setSuccessMessage(
            `Account created! We sent a KOTO confirmation link to ${normalizedEmail}. Open it to verify your email and sync your Japan journey.`
          );
          setPassword('');
        } else {
          onAuthSuccess?.();
          onClose();
        }
      } else if (mode === 'reset') {
        const res = await sendPasswordResetEmail(email);
        if (!res.ok) {
          setErrorMessage(res.error ?? 'Could not send password reset email.');
          return;
        }
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
        setSuccessMessage(
          'If an account exists for that email, a password reset link is on its way. Open the link in your inbox to choose a new password.'
        );
      } else if (mode === 'update_password') {
        const res = await updateAccountPassword(password, confirmPassword);
        if (!res.ok) {
          setErrorMessage(res.error ?? 'Could not update your password.');
          return;
        }
        setPassword('');
        setConfirmPassword('');
        setSuccessMessage(
          'Your password has been updated! You are signed in and ready to continue your KOTO journey.'
        );
        onPasswordUpdated?.();
      }
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const modalTitle =
    mode === 'login'
      ? 'Welcome Back, Traveler'
      : mode === 'register'
        ? 'Save Your Japan Journey'
        : mode === 'reset'
          ? 'Reset Your Password'
          : 'Choose a New Password';

  const submitLabel =
    mode === 'login'
      ? 'Log In & Sync Progress'
      : mode === 'register'
        ? 'Create Account'
        : mode === 'reset'
          ? 'Send Reset Link'
          : 'Save New Password';

  const isConfirmationWaiting =
    mode === 'register' && Boolean(pendingConfirmationEmail && successMessage);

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
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={SPRING_SNAPPY}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-xl focus:outline-none"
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
                    {modalTitle}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isBusy}
                aria-label="Close sign in dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#64748B] transition-colors hover:bg-[#EDF2F9] hover:text-[#172033] disabled:opacity-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Mode tabs (Login / Register) */}
              {mode === 'login' || mode === 'register' ? (
                <div
                  role="tablist"
                  aria-label="Account mode"
                  className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => switchMode('login')}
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
                    onClick={() => switchMode('register')}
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
                  className="space-y-2.5 rounded-2xl border border-[#FECACA] bg-[#FFF1F2] p-3.5 text-xs font-medium text-[#991B1B]"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#E5484D]"
                      aria-hidden="true"
                    />
                    <span>{errorMessage}</span>
                  </div>

                  {duplicateAccountDetected ? (
                    <div className="flex flex-wrap items-center gap-2 pl-6">
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="rounded-lg bg-[#172033] px-3 py-1.5 font-display text-xs font-bold text-white transition-colors hover:bg-[#334155]"
                      >
                        Log In Instead
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode('reset')}
                        className="rounded-lg border border-[#FCA5A5] bg-white px-3 py-1.5 font-display text-xs font-bold text-[#991B1B] transition-colors hover:bg-[#FEF2F2]"
                      >
                        Reset Password
                      </button>
                    </div>
                  ) : null}

                  {showResendOnLogin && email.trim() ? (
                    <div className="pl-6">
                      <button
                        type="button"
                        disabled={resending || resendCooldown > 0}
                        onClick={() => void handleResendConfirmation(email)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#FCA5A5] bg-white px-3 py-1.5 font-display text-xs font-bold text-[#991B1B] transition-colors hover:bg-[#FEF2F2] disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>
                          {resendCooldown > 0
                            ? `Resend available in ${resendCooldown}s`
                            : 'Resend Confirmation Email'}
                        </span>
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {successMessage ? (
                <div
                  role="status"
                  className="space-y-3 rounded-2xl border border-[#BBF7D0] bg-[#ECFDF3] p-3.5 text-xs font-medium text-[#14532D]"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                      aria-hidden="true"
                    />
                    <span>{successMessage}</span>
                  </div>

                  {isConfirmationWaiting && pendingConfirmationEmail ? (
                    <div className="flex flex-wrap items-center gap-2 pl-6">
                      <button
                        type="button"
                        disabled={resending || resendCooldown > 0}
                        onClick={() =>
                          void handleResendConfirmation(pendingConfirmationEmail)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#86EFAC] bg-white px-3 py-1.5 font-display text-xs font-bold text-[#14532D] transition-colors hover:bg-[#F0FDF4] disabled:opacity-60"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>
                          {resendCooldown > 0
                            ? `Resend link in ${resendCooldown}s`
                            : 'Resend Confirmation Link'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="rounded-lg bg-[#16A34A] px-3 py-1.5 font-display text-xs font-bold text-white transition-colors hover:bg-[#15803D]"
                      >
                        Go to Log In
                      </button>
                    </div>
                  ) : null}

                  {mode === 'update_password' ? (
                    <div className="pl-6">
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-[#16A34A] px-3.5 py-1.5 font-display text-xs font-bold text-white transition-colors hover:bg-[#15803D]"
                      >
                        Continue Learning
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Google OAuth sign-in (login & register modes) */}
              {(mode === 'login' || mode === 'register') &&
              !isConfirmationWaiting ? (
                <div className="space-y-4">
                  <button
                    type="button"
                    disabled={isBusy || !isSupabaseConfigured}
                    onClick={() => void handleGoogleSignIn()}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl border px-4 py-2.5 font-display text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      isBusy || !isSupabaseConfigured
                        ? 'cursor-not-allowed border-[#DCE4F0] bg-[#F1F5F9] text-[#64748B]'
                        : 'border-[#DCE4F0] bg-white text-[#172033] shadow-xs hover:border-[#CBD5E1] hover:bg-[#F8FAFD]'
                    }`}
                  >
                    {oauthLoading ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin text-[#2563EB]"
                          aria-hidden="true"
                        />
                        <span>Redirecting to Google...</span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="h-4 w-4 shrink-0"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            fill="#4285F4"
                            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                          />
                        </svg>
                        <span>Continue with Google</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-3 text-[11px] font-semibold text-[#64748B]">
                    <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
                    <span>or continue with email</span>
                    <span className="h-px flex-1 bg-[#E2E8F0]" aria-hidden="true" />
                  </div>
                </div>
              ) : null}

              {/* Hide duplicate signup form while awaiting email confirmation so learners don't accidentally re-submit */}
              {!isConfirmationWaiting &&
              !(mode === 'update_password' && successMessage) ? (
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
                          className="min-h-[44px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] py-2.5 pr-4 pl-10 text-sm text-[#172033] outline-none transition-colors focus:border-[#2563EB] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                        />
                      </div>
                    </div>
                  ) : null}

                  {mode !== 'update_password' ? (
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
                          className="min-h-[44px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] py-2.5 pr-4 pl-10 text-sm text-[#172033] outline-none transition-colors focus:border-[#2563EB] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                        />
                      </div>
                    </div>
                  ) : null}

                  {mode !== 'reset' ? (
                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="koto-auth-password"
                          className="block text-xs font-bold text-[#334155]"
                        >
                          {mode === 'update_password'
                            ? 'New Password'
                            : 'Password'}
                        </label>
                        {mode === 'login' ? (
                          <button
                            type="button"
                            onClick={() => switchMode('reset')}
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
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          autoComplete={
                            mode === 'login'
                              ? 'current-password'
                              : 'new-password'
                          }
                          placeholder="At least 6 characters"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="min-h-[44px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] py-2.5 pr-11 pl-10 text-sm text-[#172033] outline-none transition-colors focus:border-[#2563EB] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#EDF2F9] hover:text-[#172033]"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {mode === 'update_password' ? (
                    <div>
                      <label
                        htmlFor="koto-auth-confirm-password"
                        className="block text-xs font-bold text-[#334155]"
                      >
                        Confirm New Password
                      </label>
                      <div className="relative mt-1.5">
                        <ShieldCheck
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                          aria-hidden="true"
                        />
                        <input
                          id="koto-auth-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          autoComplete="new-password"
                          placeholder="Re-enter your new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="min-h-[44px] w-full rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] py-2.5 pr-4 pl-10 text-sm text-[#172033] outline-none transition-colors focus:border-[#2563EB] focus:bg-white focus-visible:ring-2 focus-visible:ring-[#2563EB]/40"
                        />
                      </div>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={
                      isBusy ||
                      !isSupabaseConfigured ||
                      (mode === 'reset' && resendCooldown > 0)
                    }
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold ${
                      isBusy ||
                      !isSupabaseConfigured ||
                      (mode === 'reset' && resendCooldown > 0)
                        ? 'cursor-not-allowed bg-[#E2E8F0] text-[#475569]'
                        : 'btn-tactile-torii'
                    }`}
                  >
                    {submitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Please wait...</span>
                      </>
                    ) : mode === 'reset' && resendCooldown > 0 ? (
                      <span>
                        Reset link sent · retry in {resendCooldown}s
                      </span>
                    ) : (
                      <>
                        <Cloud className="h-4 w-4" aria-hidden="true" />
                        <span>{submitLabel}</span>
                      </>
                    )}
                  </button>
                </form>
              ) : null}

              <div className="flex items-center justify-between border-t border-[#EDF2F9] pt-4 text-xs">
                {mode === 'reset' || mode === 'update_password' ? (
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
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
                  {mode === 'update_password'
                    ? 'Close'
                    : 'Continue as Guest'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
};

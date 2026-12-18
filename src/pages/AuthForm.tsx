import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { Logo, Spinner, ErrorBanner } from '@/components/ui';

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleHint, setGoogleHint] = useState(false);

  const validate = (): string => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return t('err_email');
    if (password.length < 8) return t('err_pass_len');
    if (mode === 'signup') {
      if (!fullName.trim()) return t('err_name');
      if (password !== confirm) return t('err_pass_match');
    }
    return '';
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError('');
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName.trim(), locale: lang } },
        });
        if (err) throw err;
        navigate('/dashboard');
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ERROR';
      setError(
        msg.includes('Invalid login')
          ? lang === 'ar' ? 'البريد أو كلمة المرور غير صحيحة' : 'Invalid email or password'
          : msg.includes('already registered')
          ? lang === 'ar' ? 'هذا البريد مسجل بالفعل' : 'This email is already registered'
          : t('error_generic'),
      );
    } finally {
      setBusy(false);
    }
  };

  const googleSignIn = async () => {
    setGoogleHint(false);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/dashboard' },
    });
    if (err) setGoogleHint(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 px-4 py-12">
      <div className="h-grid-bg pointer-events-none fixed inset-0" />
      <div className="pointer-events-none fixed -top-32 start-1/3 h-80 w-80 rounded-full bg-sky-500/15 blur-[110px]" />
      <div className="glass-strong relative w-full max-w-md rounded-3xl p-8 animate-fade-up">
        <div className="mb-8 flex flex-col items-center gap-3">
          <Link to="/"><Logo /></Link>
          <h1 className="text-2xl font-bold text-white">{mode === 'login' ? t('login_title') : t('signup_title')}</h1>
          <p className="text-center text-sm text-slate-400">{mode === 'login' ? t('login_sub') : t('signup_sub')}</p>
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          {error && <ErrorBanner message={error} />}
          {mode === 'signup' && (
            <div>
              <label className="label" htmlFor="fullName">{t('full_name')}</label>
              <input id="fullName" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
          )}
          <div>
            <label className="label" htmlFor="email">{t('email')}</label>
            <input id="email" type="email" dir="ltr" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="password">{t('password')}</label>
            <input id="password" type="password" dir="ltr" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
          </div>
          {mode === 'signup' && (
            <div>
              <label className="label" htmlFor="confirm">{t('confirm_password')}</label>
              <input id="confirm" type="password" dir="ltr" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} />
            </div>
          )}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <Spinner /> : mode === 'login' ? t('login_btn') : t('signup_btn')}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-slate-500">or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <button onClick={googleSignIn} className="btn-ghost w-full">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18A10.96 10.96 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" fill="#EA4335"/>
          </svg>
          {t('google_login')}
        </button>
        {googleHint && <p className="mt-2 text-center text-xs text-amber-300">{t('google_unavailable')}</p>}

        <p className="mt-6 text-center text-sm text-slate-400">
          {mode === 'login' ? t('no_account') : t('have_account')}{' '}
          <Link to={mode === 'login' ? '/signup' : '/login'} className="font-semibold text-sky-400 hover:text-sky-300">
            {mode === 'login' ? t('nav_signup') : t('nav_login')}
          </Link>
        </p>
        <p className="mt-4 text-center text-xs text-slate-600">
          <Link to="/" className="hover:text-slate-400">{lang === 'ar' ? '← الرئيسية' : '← Home'}</Link>
        </p>
      </div>
    </div>
  );
}

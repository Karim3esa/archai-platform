import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider, useI18n } from '@/lib/i18n';
import { AuthProvider, useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import Home from '@/pages/Home';
import AuthForm from '@/pages/AuthForm';
import Dashboard from '@/pages/Dashboard';
import Workspace from '@/pages/Workspace';
import Structural from '@/pages/Structural';
import Admin from '@/pages/Admin';
import DemoProject from '@/pages/DemoProject';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { FullPageLoader, ErrorBanner } from '@/components/ui';

function Profile() {
  const { t } = useI18n();
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) setName(profile.full_name ?? '');
  }, [profile]);

  if (!user) return <Navigate to="/login" replace />;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const { error: err } = await supabase.from('profiles').update({ full_name: name.trim() }).eq('id', user.id);
    if (err) { setError(t('error_generic')); return; }
    await refreshProfile();
    setOk(true);
    setTimeout(() => setOk(false), 2000);
  };

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <div className="section-pad max-w-xl py-12">
        <h1 className="text-2xl font-bold text-white">{t('profile')}</h1>
        <form onSubmit={save} className="glass mt-6 space-y-4 rounded-2xl p-6">
          {error && <ErrorBanner message={error} />}
          <div>
            <label className="label" htmlFor="profName">{t('full_name')}</label>
            <input id="profName" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">{t('email')}</label>
            <p className="input cursor-default" dir="ltr">{user.email}</p>
          </div>
          <button className="btn-primary" type="submit">{ok ? t('saved') : t('save_changes')}</button>
          <p className="text-xs text-slate-500">{t('member_since')}: {new Date(user.created_at ?? '').toLocaleDateString()}</p>
        </form>
      </div>
      <Footer />
    </div>
  );
}

function Shell() {
  const { loading } = useAuth();

  if (loading) return <FullPageLoader />;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<AuthForm mode="login" />} />
      <Route path="/signup" element={<AuthForm mode="signup" />} />
      <Route path="/structural" element={<Structural />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/project/:id" element={<Workspace />} />
      <Route path="/demo/:slug" element={<DemoProject />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </LanguageProvider>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Languages, LayoutDashboard, Shield, LogOut, Menu } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { Logo } from '@/components/ui';

export default function Navbar() {
  const { t, lang, setLang } = useI18n();
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/#features', label: t('nav_features') },
    { to: '/#how', label: t('nav_how') },
    { to: '/structural', label: t('nav_structural') },
    { to: '/#faq', label: t('nav_faq') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-navy-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="ArchAI home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="text-sm font-medium text-slate-300 transition-colors hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10"
            aria-label="Switch language"
          >
            <Languages className="h-4 w-4" />
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link to="/admin" className="btn-ghost hidden !px-3 !py-1.5 text-xs sm:inline-flex">
                  <Shield className="h-4 w-4" />
                  {t('nav_admin')}
                </Link>
              )}
              <Link to="/dashboard" className="btn-primary !px-4 !py-1.5 text-sm">
                <LayoutDashboard className="h-4 w-4" />
                {t('nav_dashboard')}
              </Link>
              <button
                onClick={async () => {
                  await signOut();
                  navigate('/');
                }}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                aria-label={t('nav_logout')}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost !px-4 !py-1.5 text-sm">
                {t('nav_login')}
              </Link>
              <Link to="/signup" className="btn-primary !px-4 !py-1.5 text-sm">
                {t('nav_signup')}
              </Link>
            </div>
          )}

          <button className="rounded-lg p-2 text-slate-300 md:hidden" onClick={() => setOpen(!open)} aria-label="menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/5 bg-navy-950/95 px-4 py-3 md:hidden">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
              {l.label}
            </Link>
          ))}
          {!user && (
            <div className="mt-2 flex gap-2">
              <Link to="/login" className="btn-ghost flex-1 !py-2 text-sm" onClick={() => setOpen(false)}>
                {t('nav_login')}
              </Link>
              <Link to="/signup" className="btn-primary flex-1 !py-2 text-sm" onClick={() => setOpen(false)}>
                {t('nav_signup')}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

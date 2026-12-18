import { Link } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';
import { Logo } from '@/components/ui';

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-white/5 bg-navy-950 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <Logo />
          <p className="max-w-md text-center text-sm text-slate-500 md:text-start">
            {t('hero_sub')}
          </p>
          <div className="flex gap-6 text-sm text-slate-400">
            <Link to="/structural" className="transition-colors hover:text-white">{t('nav_structural')}</Link>
            <Link to="/signup" className="transition-colors hover:text-white">{t('start_project')}</Link>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} ArchAI — {t('faq1_a')}
        </p>
      </div>
    </footer>
  );
}

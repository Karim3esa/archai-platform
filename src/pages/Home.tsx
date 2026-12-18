import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Sparkles, Wand2, DraftingCompass, MessageSquare, Boxes,
  FolderKanban, ChevronDown, UploadCloud, BrainCircuit, GitCompare, Play,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const HERO_IMG = 'https://images.pexels.com/photos/9376/groningen-the-netherlands.jpg?auto=compress&cs=tinysrgb&h=650&w=940';
const IMG_2 = 'https://images.pexels.com/photos/25435397/pexels-photo-25435397.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const IMG_3 = 'https://images.pexels.com/photos/9617369/pexels-photo-9617369.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const IMG_4 = 'https://images.pexels.com/photos/17077374/pexels-photo-17077374.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

function ChevronIcon({ open }: { open: boolean }) {
  return <ChevronDown className={`h-5 w-5 shrink-0 text-sky-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />;
}

function Faq({ q, a, defaultOpen = false }: { q: string; a: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="glass overflow-hidden rounded-2xl">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start">
        <span className="font-semibold text-white">{q}</span>
        <ChevronIcon open={open} />
      </button>
      {open && <p className="px-6 pb-6 text-sm leading-relaxed text-slate-400">{a}</p>}
    </div>
  );
}

export default function Home() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  const features = [
    { icon: BrainCircuit, title: t('feat_analysis_t'), desc: t('feat_analysis_d'), img: IMG_3 },
    { icon: Wand2, title: t('feat_gen_t'), desc: t('feat_gen_d'), img: IMG_2 },
    { icon: DraftingCompass, title: t('feat_struct_t'), desc: t('feat_struct_d'), img: IMG_4 },
    { icon: MessageSquare, title: t('feat_chat_t'), desc: t('feat_chat_d'), img: HERO_IMG },
    { icon: Boxes, title: t('feat_3d_t'), desc: t('feat_3d_d'), img: IMG_2 },
    { icon: FolderKanban, title: t('feat_proj_t'), desc: t('feat_proj_d'), img: IMG_3 },
  ];

  const steps = [
    { icon: UploadCloud, title: t('how1_t'), desc: t('how1_d') },
    { icon: BrainCircuit, title: t('how2_t'), desc: t('how2_d') },
    { icon: GitCompare, title: t('how3_t'), desc: t('how3_d') },
  ];

  const faqs: [string, string][] = [
    [t('faq1_q'), t('faq1_a')],
    [t('faq2_q'), t('faq2_a')],
    [t('faq3_q'), t('faq3_a')],
    [t('faq4_q'), t('faq4_a')],
    [t('faq5_q'), t('faq5_a')],
  ];

  const startHref = user ? '/dashboard' : '/signup';
  const SectionWrap = ({ id, children, className = '' }: { id?: string; children: ReactNode; className?: string }) => (
    <section id={id} className={`section-pad ${className}`}>{children}</section>
  );

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="h-grid-bg absolute inset-0" />
        <div className="absolute -top-40 start-1/4 h-96 w-96 rounded-full bg-sky-500/20 blur-[120px]" />
        <div className="absolute top-40 end-0 h-80 w-80 rounded-full bg-blue-600/15 blur-[100px]" />
        <div className="section-pad relative grid items-center gap-12 py-24 lg:grid-cols-2 lg:py-32">
          <div>
            <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-4 py-1.5 text-xs font-medium text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              {lang === 'ar' ? 'منصة الذكاء الاصطناعي للعمارة' : 'AI-Powered Architecture Platform'}
            </div>
            <h1 className="animate-fade-up delay-100 mt-6 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t('hero_title')}
            </h1>
            <p className="animate-fade-up delay-200 mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
              {t('hero_sub')}
            </p>
            <div className="animate-fade-up delay-300 mt-8 flex flex-wrap gap-4">
              <Link to={startHref} className="btn-primary">
                {t('start_project')}
                <Arrow className="h-4 w-4" />
              </Link>
              <a href="#how" className="btn-ghost">
                <Play className="h-4 w-4" />
                {t('hero_cta2')}
              </a>
            </div>
          </div>

          <div className="animate-fade-up delay-200 relative">
            <div className="animate-float glass overflow-hidden rounded-3xl p-2 shadow-2xl shadow-sky-500/10">
              <img src={HERO_IMG} alt="Modern architecture" className="h-[420px] w-full rounded-2xl object-cover" loading="eager" />
              <div className="absolute bottom-6 start-6 glass-strong rounded-xl px-4 py-3">
                <p className="text-xs text-slate-400">{lang === 'ar' ? 'تحليل ذكي مباشر' : 'Live AI Analysis'}</p>
                <p className="text-sm font-bold text-white">{lang === 'ar' ? 'مخطط → مفهوم ثلاثي الأبعاد' : 'Sketch → 3D Concept'}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <SectionWrap id="features">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">{t('features_title')}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-400">{t('features_sub')}</p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="glass card-hover group overflow-hidden rounded-2xl">
              <div className="h-40 overflow-hidden">
                <img src={f.img} alt="" className="h-full w-full object-cover opacity-60 transition duration-500 group-hover:scale-105 group-hover:opacity-80" loading="lazy" />
              </div>
              <div className="p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionWrap>

      {/* How it works */}
      <SectionWrap id="how" className="relative">
        <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-sky-500/20 to-transparent" />
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">{t('how_title')}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-400">{t('how_sub')}</p>
        </div>
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="glass card-hover relative rounded-2xl p-8">
              <span className="absolute end-6 top-6 text-5xl font-extrabold text-white/5">{i + 1}</span>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-500/25">
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.desc}</p>
            </div>
          ))}
        </div>
      </SectionWrap>

      {/* CTA */}
      <SectionWrap>
        <div className="glass-strong relative overflow-hidden rounded-3xl px-8 py-16 text-center">
          <div className="absolute -top-24 start-1/3 h-64 w-64 rounded-full bg-sky-500/25 blur-[100px]" />
          <h2 className="relative text-3xl font-bold text-white sm:text-4xl">{t('start_project')}</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-slate-300">{t('hero_sub')}</p>
          <Link to={startHref} className="btn-primary relative mt-8">
            {t('start_project')}
            <Arrow className="h-4 w-4" />
          </Link>
        </div>
      </SectionWrap>

      {/* FAQ */}
      <SectionWrap id="faq" className="max-w-3xl">
        <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">{t('faq_title')}</h2>
        <div className="mt-10 space-y-4">
          {faqs.map(([q, a], i) => (
            <Faq key={q} q={q} a={a} defaultOpen={i === 0} />
          ))}
        </div>
      </SectionWrap>

      <Footer />
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Columns3, Landmark, BookOpen, AlertTriangle, BrainCircuit } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { InfoBanner } from '@/components/ui';

const CONTENT = {
  ar: {
    columns: {
      title: 'الأعمدة والجسور',
      intro: 'الأعمدة عنصر رأسي ينقل أحمال الطوابق إلى الأساس، والجسر عنصر أفقي يربط الأحمال بين الأعمدة.',
      points: [
        'شبكة الأعمدة المنتظمة توزع الأحمال بالتساوي وتقلل البحور الطويلة.',
        'البحر (المسافة بين عمودين) يؤثر على سماكة الجسر وعمقه.',
        'الجسور المستمرة على أكثر من عمودين أكثر كفاءة من الجسور البسيطة.',
        'المخطط الإنشائي يبدأ عادة بتحديد الشبكة قبل توزيع الغرف.',
      ],
    },
    foundations: {
      title: 'الأساسات',
      intro: 'الأساس ينقل حِمل المبنى كله إلى التربة. نوعه يعتمد على نوع التربة وقدرتها التحمل وشكل المبنى.',
      points: [
        'الأساسات السطحية (المنفصلة أو الشريطية) شائعة للمبانى المنخفضة على تربة جيدة.',
        'الأساسات العميقة (الخوازيق) تُستخدم لتربة ضعيفة أو مبانٍ عالية.',
        'الأساس العائم أو الحصيرة يوزع الحمل على مساحة كبيرة من التربة.',
        'فحص التربة الجيوتقني خطوة إلزامية قبل اختيار نوع الأساس.',
      ],
    },
    concepts: {
      title: 'مفاهيم إنشائية أساسية',
      points: [
        'الأحمال الميتة: وزن المبنى ذاته. الأحمال الحية: الأشخاص والأثاث والاستخدام.',
        'قوى الشد والضغط والقص والانحناء تحدد سلوك العناصر الإنشائية.',
        'الصلابة واللياقة: المبنى يجب أن يقاوم الرياح والزلازل دون تشقق أو انهيار.',
        'التمدد الحراري يعتبر في الفواصل التمددية بين أجزاء المبنى.',
      ],
    },
    flags: {
      title: 'متى تستشير مهندسًا إنشائيًا فورًا',
      points: [
        'إضافة طابق فوق مبنى قائم دون دراسة تحمل.',
        'فتح أو حذف عمود أو جدار إنشائي في مخطط قائم.',
        'بحور كبيرة (أكثر من 8-9 أمتار) بين الأعمدة في التصميم الأولي.',
        'منشأ في منطقة زلزالية أو تربة ضعيفة أو مستصلحة.',
      ],
    },
  },
  en: {
    columns: {
      title: 'Columns & Beams',
      intro: 'A column is a vertical member carrying floor loads to the foundation; a beam is a horizontal member transferring loads between columns.',
      points: [
        'A regular column grid distributes loads evenly and reduces long spans.',
        'Span length (distance between columns) drives beam depth and thickness.',
        'Continuous beams over multiple columns are more efficient than simple spans.',
        'Structural layout usually starts with the grid before room distribution.',
      ],
    },
    foundations: {
      title: 'Foundations',
      intro: 'The foundation transfers the entire building load to the soil. Its type depends on soil capacity and building form.',
      points: [
        'Shallow foundations (isolated/strip) are common for low-rise buildings on good soil.',
        'Deep foundations (piles) are used for weak soil or tall buildings.',
        'Raft/mat foundations spread load over a large soil area.',
        'A geotechnical soil report is mandatory before selecting a foundation type.',
      ],
    },
    concepts: {
      title: 'Basic Structural Concepts',
      points: [
        'Dead loads: building self-weight. Live loads: people, furniture, usage.',
        'Tension, compression, shear and bending define how members behave.',
        'Stiffness and ductility: buildings must resist wind and seismic action without cracking or collapse.',
        'Thermal expansion is addressed with expansion joints between building parts.',
      ],
    },
    flags: {
      title: 'When to consult a structural engineer immediately',
      points: [
        'Adding a floor to an existing building without a load study.',
        'Opening or removing a column or load-bearing wall in an existing plan.',
        'Large spans (over 8-9 m) between columns in a preliminary design.',
        'A structure in a seismic zone, on weak soil, or on reclaimed land.',
      ],
    },
  },
} as const;

export default function Structural() {
  const { t, lang } = useI18n();
  const c = CONTENT[lang];

  const blocks = [
    { icon: Columns3, ...c.columns },
    { icon: Landmark, ...c.foundations },
    { icon: BookOpen, ...c.concepts },
  ];

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <div className="section-pad py-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-400">
            <DraftingIcon />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-white sm:text-4xl">{t('struct_title')}</h1>
          <p className="mt-3 text-slate-400">{t('struct_sub')}</p>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <InfoBanner message={t('struct_disclaimer')} icon={<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />} />
        </div>

        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          {blocks.map((b) => (
            <div key={b.title} className={`glass card-hover rounded-2xl p-7 ${b.title === c.concepts.title ? 'md:col-span-2' : ''}`}>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                  <b.icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-bold text-white">{b.title}</h2>
                  {'intro' in b && <p className="text-xs text-slate-500">{b.intro}</p>}
                </div>
              </div>
              <ul className="mt-4 list-inside list-disc space-y-2 text-sm leading-relaxed text-slate-300">
                {b.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-6 max-w-4xl glass rounded-2xl border-red-400/20 p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 className="font-bold text-white">{c.flags.title}</h2>
          </div>
          <ul className="mt-4 list-inside list-disc space-y-2 text-sm leading-relaxed text-slate-300">
            {c.flags.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </div>

        <div className="mx-auto mt-10 max-w-4xl text-center">
          <Link to="/signup" className="btn-primary">
            <BrainCircuit className="h-4 w-4" />
            {t('start_project')}
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function DraftingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-7 w-7">
      <path d="M3 3l7 7-7 7V3zM14 21l7-7v7h-7z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

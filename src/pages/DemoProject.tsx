import { useParams, Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Wand2, Boxes, Info } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Building3D from '@/components/Building3D';
import { InfoBanner, ScoreRing } from '@/components/ui';

interface DemoProject {
  slug: string;
  name: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  buildingType: string;
  buildingTypeEn: string;
  style: string;
  styleEn: string;
  width: number;
  length: number;
  floors: number;
  analysis: Array<{ titleAr: string; titleEn: string; score: number; obsAr: string[]; obsEn: string[]; recAr: string[]; recEn: string[] }>;
}

const DEMOS: DemoProject[] = [
  {
    slug: 'villa-al-nakheel',
    name: 'فيلا النخيل',
    nameEn: 'Villa Al-Nakheel',
    descAr: 'فيلا سكنية من طابقين بصحن داخلي (حوش) ومجلس وحمام سباحة. الهدف: تعظيم الإضاءة الطبيعية في أماكن المعيشة وخصوصية الجناح العائلي.',
    descEn: 'Two-storey private villa with a central courtyard, majlis and pool. Goal: maximize daylight in living areas and privacy for the family wing.',
    buildingType: 'فيلا',
    buildingTypeEn: 'Villa',
    style: 'حديث',
    styleEn: 'Modern',
    width: 18,
    length: 24,
    floors: 2,
    analysis: [
      {
        titleAr: 'التوزيع العام',
        titleEn: 'Building Layout',
        score: 78,
        obsAr: ['الفصل بين أجنحة الضيافة والعائلة واضح عبر الحوش المركزي.', 'مدخل المجلس قريب من الشارع ويحقق الخصوصية.', 'ممرات الطابق الأول قصيرة نسبيًا.'],
        obsEn: ['Guest and family wings are clearly separated by the central courtyard.', 'The majlis entrance sits near the street and preserves privacy.', 'First-floor circulation is relatively short.'],
        recAr: ['وسّع فتحة الحوش لتحسين تهوية الدور الأول.', 'اجمع الخدمات (مطبخ، غسيل) في نواة واحدة لتقليل الممرات.'],
        recEn: ['Widen the courtyard opening to improve first-floor ventilation.', 'Cluster service spaces (kitchen, laundry) into one core to cut corridors.'],
      },
      {
        titleAr: 'الإضاءة الطبيعية',
        titleEn: 'Natural Lighting',
        score: 72,
        obsAr: ['الواجهة الجنوبية الغربية تحصل على أشعة قوية بعد الظهر وقد تسبب وهجًا حراريًا.', 'غرف الطابق الثاني المستوحية من الحوش فقط قد تكون معتمة.'],
        obsEn: ['The south-west facade receives strong afternoon sun and may cause heat glare.', 'Second-floor rooms relying only on the courtyard can be dim.'],
        recAr: ['استخدم شناشيل خشبية أو مشربيات على الواجهة الغربية.', 'أضف منورًا سقفيًا فوق الدرج لشحن ضوئي متوسط اليوم.'],
        recEn: ['Add wooden shutters (mashrabiya) on the west facade.', 'Add a skylight above the stair for a midday light charge.'],
      },
      {
        titleAr: 'الواجهات والفتحات',
        titleEn: 'Facade & Openings',
        score: 81,
        obsAr: ['إيقاع النوافذ متسق بين الطابقين.', 'نسبة الفتحات للجدار مناسبة لمناخ حار جاف.'],
        obsEn: ['Window rhythm is consistent between the two floors.', 'Window-to-wall ratio suits a hot, arid climate.'],
        recAr: ['وحّد ارتفاع عتبة النوافذ في الطابقين لاتساق بصري أقوى.'],
        recEn: ['Unify sill height across both floors for stronger visual consistency.'],
      },
      {
        titleAr: 'التهوية',
        titleEn: 'Ventilation',
        score: 66,
        obsAr: ['التهوية العابدة محدودة لأن المبنى عميق نسبيًا (24م).', 'الحوش يعمل كمدينة هوائية جيدة للطابق الأرضي.'],
        obsEn: ['Cross-ventilation is limited because the plan is relatively deep (24 m).', 'The courtyard works well as an air well for the ground floor.'],
        recAr: ['أضف ممرًا هوائيًا علويًا أو فتحة سقف عالية لدفع الحركة الهوائية في الطابق الأول.'],
        recEn: ['Add a high-level vent or roof opening to drive airflow on the first floor.'],
      },
    ],
  },
  {
    slug: 'downtown-mixed-use-tower',
    name: 'برج المركز متعدد الاستخدامات',
    nameEn: 'Downtown Mixed-Use Tower',
    descAr: 'برج عشرة طوابق: تجزئة في الطابق الأرضي ومكاتب في الأعلى. الهدف: كفاءة وضع النواة وإضاءة طبيعية للبطاقات العميقة.',
    descEn: 'Ten-storey tower: retail at ground floor and offices above. Goal: efficient core placement and daylight for deep floor plates.',
    buildingType: 'متعدد الاستخدامات',
    buildingTypeEn: 'Mixed-Use',
    style: 'معاصر',
    styleEn: 'Contemporary',
    width: 32,
    length: 32,
    floors: 10,
    analysis: [
      {
        titleAr: 'النواة والتوزيع',
        titleEn: 'Core & Layout',
        score: 74,
        obsAr: ['بطاقة الطابق 32×32م عميقة؛ المسافة من النواة إلى الواجهة تصل 12م.', 'وضع النواة في المنتصف يقطع البطاقة لكنه يوزع الممرات بكفاءة.'],
        obsEn: ['The 32x32 m floor plate is deep; distance from core to facade reaches 12 m.', 'A central core splits the plate but distributes circulation efficiently.'],
        recAr: ['أضف بهوًا مضيئًا أو فتحة فاصلة كل 4-5 بلاطات لتقليل العمق الفعال.', 'ضع النواة جانبيًا إذا أردت بطاقات مكتبية مفتوحة بالكامل.'],
        recEn: ['Introduce an atrium or light slot every 4-5 bays to cut effective depth.', 'Move the core to one side if you want fully open office plates.'],
      },
      {
        titleAr: 'الواجهة والطاقة',
        titleEn: 'Facade & Energy',
        score: 69,
        obsAr: ['نسبة الزجاج العالية ترفع الأحمال الحرارية للتبريد في المناخ الحار.', 'لا توجد عناصر تظليل أفقية في التصور الحالي.'],
        obsEn: ['A high glass ratio raises cooling loads in a hot climate.', 'No horizontal shading elements in the current massing.'],
        recAr: ['استخدم زجاجًا منخفض الانبعاثية ومعامل SHGC منخفض.', 'أضف مصارع شمس أفقيًا على الواجهات الشمالية والجنوبية.'],
        recEn: ['Specify low-E glazing with a low SHGC coefficient.', 'Add horizontal louvers on north and south facades.'],
      },
      {
        titleAr: 'التهوية',
        titleEn: 'Ventilation',
        score: 58,
        obsAr: ['المكاتب المكيّفة بالكامل لا تعتمد على التهوية الطبيعية، لكن مدخل التجزئة يحتاج تهوية كافية.'],
        obsEn: ['Fully air-conditioned offices do not rely on natural ventilation, but the retail podium needs adequate ventilation.'],
        recAr: ['افصل دوائر تهوية التجزئة عن المكاتب وافتح مداخل هواء عالية في البهو.'],
        recEn: ['Separate retail ventilation circuits from offices and add high atrium air inlets.'],
      },
    ],
  },
];

export default function DemoProject() {
  const { slug } = useParams<{ slug: string }>();
  const { t, lang } = useI18n();
  const demo = DEMOS.find((d) => d.slug === slug);

  if (!demo) {
    return (
      <div className="min-h-screen bg-navy-950">
        <Navbar />
        <div className="section-pad py-24 text-center">
          <p className="text-slate-400">{lang === 'ar' ? 'المشروع التجريبي غير موجود.' : 'Demo project not found.'}</p>
          <Link to="/dashboard" className="btn-ghost mt-6">{t('nav_dashboard')}</Link>
        </div>
      </div>
    );
  }

  const name = lang === 'ar' ? demo.name : demo.nameEn;
  const desc = lang === 'ar' ? demo.descAr : demo.descEn;
  const type = lang === 'ar' ? demo.buildingType : demo.buildingTypeEn;
  const style = lang === 'ar' ? demo.style : demo.styleEn;

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <div className="section-pad py-10">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          {t('nav_dashboard')}
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{name}</h1>
          <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300">{t('demo_mode')}</span>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{desc}</p>
        <p className="mt-2 text-sm text-slate-500">{type} · {style} · {demo.width}×{demo.length}m · {demo.floors} {lang === 'ar' ? 'طوابق' : 'floors'}</p>

        <div className="mt-6">
          <InfoBanner
            message={lang === 'ar'
              ? 'هذا مشروع تجريبي بأمثلة توضيحية. أنشئ حسابًا وابدأ مشروعك الخاص لتحليل مخططاتك وتوليد تصاميم حقيقية.'
              : 'This is a sample demo project. Create an account and start your own project to analyze your plans and generate real designs.'}
            icon={<Info className="mt-0.5 h-4 w-4 shrink-0" />}
          />
        </div>

        {/* Sample analysis */}
        <h2 className="mt-12 flex items-center gap-2 text-xl font-bold text-white">
          <BrainCircuit className="h-5 w-5 text-sky-400" />
          {t('tab_analysis')}
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {demo.analysis.map((card) => (
            <div key={card.titleEn} className="glass card-hover rounded-2xl p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-bold text-white">{lang === 'ar' ? card.titleAr : card.titleEn}</h3>
                <ScoreRing score={card.score} />
              </div>
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-sky-400">{t('observations')}</p>
                <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-slate-300">
                  {(lang === 'ar' ? card.obsAr : card.obsEn).map((o) => <li key={o}>{o}</li>)}
                </ul>
              </div>
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">{t('recommendations')}</p>
                <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-slate-300">
                  {(lang === 'ar' ? card.recAr : card.recEn).map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Concept comparison */}
        <h2 className="mt-12 flex items-center gap-2 text-xl font-bold text-white">
          <Wand2 className="h-5 w-5 text-sky-400" />
          {t('gen_title')}
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="glass rounded-2xl p-6">
            <span className="rounded-full bg-sky-500/15 px-2.5 py-1 text-xs text-sky-300">{lang === 'ar' ? 'حديث' : 'Modern'}</span>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {lang === 'ar'
                ? 'كتلة بسيطة بكتل أفقية متراكبة، نافذة شريطية متصلة، وسطح مستوٍ — تركز على البساطة والتكامل مع الحوش الداخلي.'
                : 'A clean horizontal massing with continuous ribbon windows and a flat roof — focused on simplicity and integration with the inner courtyard.'}
            </p>
          </div>
          <div className="glass rounded-2xl p-6">
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs text-emerald-300">{lang === 'ar' ? 'فاخر' : 'Luxury'}</span>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {lang === 'ar'
                ? 'واجهة حجر طبيعي مع تعاريف نحاسية، مدخل مزدوج الارتفاع، وبركة انعكاس — تركز على الحضور والفخامة.'
                : 'Natural stone facade with brass reveals, a double-height entry, and a reflecting pool — focused on presence and luxury.'}
            </p>
          </div>
        </div>

        {/* 3D */}
        <h2 className="mt-12 flex items-center gap-2 text-xl font-bold text-white">
          <Boxes className="h-5 w-5 text-sky-400" />
          {t('view_3d')}
        </h2>
        <div className="mt-5">
          <Building3D width={demo.width} length={demo.length} floors={demo.floors} />
        </div>

        <div className="mt-12 text-center">
          <Link to="/signup" className="btn-primary">{t('start_project')}</Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'ar' | 'en';

type Dict = Record<string, { ar: string; en: string }>;

export const t = (key: string, lang: Lang): string => {
  const entry = dict[key];
  if (!entry) return key;
  return entry[lang];
};

const dict: Dict = {
  // nav
  nav_features: { ar: 'المزايا', en: 'Features' },
  nav_how: { ar: 'كيف يعمل', en: 'How It Works' },
  nav_structural: { ar: 'الهندسة الإنشائية', en: 'Structural' },
  nav_faq: { ar: 'الأسئلة الشائعة', en: 'FAQ' },
  nav_login: { ar: 'تسجيل الدخول', en: 'Sign In' },
  nav_signup: { ar: 'إنشاء حساب', en: 'Sign Up' },
  nav_logout: { ar: 'تسجيل الخروج', en: 'Sign Out' },
  nav_dashboard: { ar: 'لوحة التحكم', en: 'Dashboard' },
  nav_admin: { ar: 'الإدارة', en: 'Admin' },
  start_project: { ar: 'ابدأ مشروعك', en: 'Start Your Project' },
  hero_title: { ar: 'صمّم بذكاء. ابنِ بأسلوب أفضل.', en: 'Design Smarter. Build Better.' },
  hero_sub: {
    ar: 'منصة ArchAI الذكية تحلل مخططاتك ورسوماتك، وتقترح تحسينات على التوزيع والواجهات والإضاءة والتهوية، وتولّد بدائل معمارية بأساليب متعددة.',
    en: 'ArchAI analyzes your sketches and plans, suggests improvements to layout, facades, lighting and ventilation, and generates architectural alternatives in multiple styles.',
  },
  hero_cta2: { ar: 'شاهد كيف يعمل', en: 'See How It Works' },
  demo_mode: { ar: 'الوضع التجريبي', en: 'Demo Mode' },
  demo_note: {
    ar: 'مشاريع تجريبية بأمثلة توضيحية — لا تُحفظ باسمك.',
    en: 'Sample projects with illustrative data — not saved under your account.',
  },

  // homepage sections
  features_title: { ar: 'كل ما يحتاجه مشروعك', en: 'Everything Your Project Needs' },
  features_sub: { ar: 'من الفكرة الأولى إلى المفاهيم البديلة والتحليل الإنشائي', en: 'From first idea to alternative concepts and structural review' },
  how_title: { ar: 'كيف تعمل ArchAI', en: 'How ArchAI Works' },
  how_sub: { ar: 'ثلاث خطوات من الرسم إلى التصور ثلاثي الأبعاد', en: 'Three steps from sketch to 3D visualization' },
  faq_title: { ar: 'الأسئلة الشائعة', en: 'Frequently Asked Questions' },
  how1_t: { ar: 'ارفع فكرتك', en: 'Upload Your Concept' },
  how1_d: { ar: 'ارفع رسمًا يدويًا أو مخطط طابق أو صورة أو ملف CAD/PDF، وحدد الأبعاد وعدد الطوابق ونوع المبنى.', en: 'Upload a hand sketch, floor plan, image or CAD/PDF file, set dimensions, floors and building type.' },
  how2_t: { ar: 'تحليل ذكي', en: 'AI Analysis' },
  how2_d: { ar: 'يحلل المساعد الذكي التوزيع وتوزيع الغرف والواجهات والنوافذ والإضاءة الطبيعية والتهوية ويقترح تحسينات.', en: 'The AI reviews layout, room distribution, facades, windows, daylight and ventilation, and suggests improvements.' },
  how3_t: { ar: 'ولّد بدائل وقارن', en: 'Generate & Compare' },
  how3_d: { ar: 'ولّد مفاهيم معمارية بأساليب عصرية أو تقليدية أو فاخرة، وقارن قبل/بعد، واستعرضها في مساحة ثلاثية الأبعاد.', en: 'Generate concepts in modern, classic or luxury styles, compare before/after, and view in the 3D workspace.' },

  feat_analysis_t: { ar: 'تحليل معماري ذكي', en: 'AI Architectural Analysis' },
  feat_analysis_d: { ar: 'تقييم منظم للتوزيع والغرف والواجهات والإضاءة والتهوية مع بطاقات توضيحية وتوصيات.', en: 'Structured evaluation of layout, rooms, facades, lighting and ventilation with cards and recommendations.' },
  feat_gen_t: { ar: 'مولّد التصاميم', en: 'Design Generator' },
  feat_gen_d: { ar: 'بدائل معمارية بأساليب عصرية، بسيطة، كلاسيكية، فاخرة ومعاصرة مع مقارنات قبل/بعد.', en: 'Alternatives in modern, minimalist, classic, luxury and contemporary styles with before/after comparisons.' },
  feat_struct_t: { ar: 'مساعد هندسي إنشائي', en: 'Structural Assistant' },
  feat_struct_d: { ar: 'مفاهيم الأعمدة والجسور والأساسات وملاحظات تصميم أولية — دون أي حسابات إنشائية نهائية.', en: 'Columns, beams, foundations concepts and preliminary observations — never final structural calculations.' },
  feat_chat_t: { ar: 'مساعد محادثة', en: 'AI Chat' },
  feat_chat_d: { ar: 'اسأل عن مشروعك واحصل على شرح للتوصيات مع ذكر سياق مشروعك المحفوظ.', en: 'Ask about your project and get explanations with your saved project context.' },
  feat_3d_t: { ar: 'مساحة ثلاثية الأبعاد', en: '3D Workspace' },
  feat_3d_d: { ar: 'تصور مفاهيمك في مساحة ثلاثية الأبعاد تفاعلية داخل المتصفح.', en: 'Visualize your concepts in an interactive in-browser 3D workspace.' },
  feat_proj_t: { ar: 'إدارة المشاريع', en: 'Project Management' },
  feat_proj_d: { ar: 'سجل كامل لمشاريعك وملفاتك وتقارير التحليل ومقارنات التصاميم.', en: 'A full history of your projects, files, analysis reports and design comparisons.' },

  faq1_q: { ar: 'هل يحل ArchAI محل المهندس المعماري؟', en: 'Does ArchAI replace an architect?' },
  faq1_a: { ar: 'لا. ArchAI أداة مساعدة تسرّع الاستكشاف والتحليل الأولي. القرارات النهائية والرسومات التنفيذية تبقى مسؤولية المهندسين المرخصين.', en: 'No. ArchAI accelerates exploration and first-pass review. Final decisions and construction documents remain the responsibility of licensed professionals.' },
  faq2_q: { ar: 'ما الملفات التي يمكنني رفعها؟', en: 'Which files can I upload?' },
  faq2_a: { ar: 'الصور (PNG/JPG)، مخططات الطوابق PDF، والرسومات. صيغ CAD و3D الشائعة (DWG/DXF/OBJ) يمكن رفعها حيث تُدعم تقنيًا.', en: 'Images (PNG/JPG), PDF floor plans, and sketches. Common CAD/3D formats (DWG/DXF/OBJ) can be uploaded where technically supported.' },
  faq3_q: { ar: 'هل يقوم النظام بحسابات إنشائية؟', en: 'Does it do structural calculations?' },
  faq3_a: { ar: 'لا يصدر النظام أي حسابات أو إقرارات سلامة إنشائية. يقدم ملاحظات تعليمية أولية فقط، ويجب التحقق من أي تصميم عبر برامج الهندسة الإنشائية ومهندس إنشائي مرخص.', en: 'The system never issues structural calculations or safety claims. It offers educational preliminary observations only; any design must be validated with structural engineering software and a licensed structural engineer.' },
  faq4_q: { ar: 'هل بياناتي آمنة؟', en: 'Is my data secure?' },
  faq4_a: { ar: 'نعم، كل مشروع مرتبط بحسابك فقط عبر سياسات أمان على مستوى الصفوف، ولا يمكن لأي مستخدم آخر الوصول إليه.', en: 'Yes. Every project is scoped to your account with row-level security; no other user can access it.' },
  faq5_q: { ar: 'ماذا لو لم يكن مفتاح الذكاء الاصطناعي مُعدًا؟', en: 'What if the AI API is not configured?' },
  faq5_a: { ar: 'ستظهر رسالة واضحة بأن الميزة تتطلب تهيئة مفتاح API، ولن يعرض النظام أي محتوى وهمي.', en: 'You will see a clear notice that the feature requires API configuration — the app never shows fake AI content.' },

  // auth
  login_title: { ar: 'مرحبًا بعودتك', en: 'Welcome Back' },
  login_sub: { ar: 'سجّل الدخول للوصول إلى مشاريعك', en: 'Sign in to access your projects' },
  signup_title: { ar: 'أنشئ حسابك', en: 'Create Your Account' },
  signup_sub: { ar: 'ابدأ أول مشروع معماري ذكي', en: 'Start your first smart architecture project' },
  email: { ar: 'البريد الإلكتروني', en: 'Email' },
  password: { ar: 'كلمة المرور', en: 'Password' },
  full_name: { ar: 'الاسم الكامل', en: 'Full Name' },
  confirm_password: { ar: 'تأكيد كلمة المرور', en: 'Confirm Password' },
  login_btn: { ar: 'دخول', en: 'Sign In' },
  signup_btn: { ar: 'إنشاء الحساب', en: 'Create Account' },
  no_account: { ar: 'ليس لديك حساب؟', en: "Don't have an account?" },
  have_account: { ar: 'لديك حساب بالفعل؟', en: 'Already have an account?' },
  google_login: { ar: 'المتابعة مع Google', en: 'Continue with Google' },
  google_unavailable: { ar: 'تسجيل الدخول عبر Google غير مُفعّل في هذا المشروع بعد.', en: 'Google sign-in is not enabled for this project yet.' },
  err_email: { ar: 'أدخل بريدًا إلكترونيًا صحيحًا', en: 'Enter a valid email address' },
  err_pass_len: { ar: 'كلمة المرور 8 أحرف على الأقل', en: 'Password must be at least 8 characters' },
  err_pass_match: { ar: 'كلمتا المرور غير متطابقتين', en: 'Passwords do not match' },
  err_name: { ar: 'أدخل اسمك', en: 'Enter your name' },

  // dashboard
  my_projects: { ar: 'مشاريعي', en: 'My Projects' },
  new_project: { ar: 'مشروع جديد', en: 'New Project' },
  recent_projects: { ar: 'المشاريع الأخيرة', en: 'Recent Projects' },
  no_projects: { ar: 'لا توجد مشاريع بعد. أنشئ مشروعك الأول.', en: 'No projects yet. Create your first one.' },
  open_project: { ar: 'فتح المشروع', en: 'Open Project' },
  delete_project: { ar: 'حذف', en: 'Delete' },
  project_name: { ar: 'اسم المشروع', en: 'Project Name' },
  project_desc: { ar: 'وصف المشروع وأهدافه', en: 'Project description & goals' },
  building_type: { ar: 'نوع المبنى', en: 'Building Type' },
  style: { ar: 'الطراز المعماري', en: 'Architectural Style' },
  floors: { ar: 'عدد الطوابق', en: 'Number of Floors' },
  width: { ar: 'العرض (م)', en: 'Width (m)' },
  length: { ar: 'الطول (م)', en: 'Length (m)' },
  height: { ar: 'الارتفاع (م)', en: 'Height (m)' },
  create_btn: { ar: 'إنشاء', en: 'Create' },
  cancel: { ar: 'إلغاء', en: 'Cancel' },
  status_draft: { ar: 'مسودة', en: 'Draft' },
  status_analyzing: { ar: 'قيد التحليل', en: 'Analyzing' },
  status_analyzed: { ar: 'تم التحليل', en: 'Analyzed' },
  status_generating: { ar: 'قيد التوليد', en: 'Generating' },
  status_complete: { ar: 'مكتمل', en: 'Complete' },
  demo_badge: { ar: 'تجريبي', en: 'Demo' },

  // workspace tabs
  tab_overview: { ar: 'نظرة عامة', en: 'Overview' },
  tab_files: { ar: 'الملفات', en: 'Files' },
  tab_analysis: { ar: 'التحليل', en: 'Analysis' },
  tab_designs: { ar: 'التصاميم', en: 'Designs' },
  tab_structural: { ar: 'إنشائي', en: 'Structural' },
  tab_chat: { ar: 'المساعد', en: 'Chat' },
  save_changes: { ar: 'حفظ التغييرات', en: 'Save Changes' },
  saved: { ar: 'تم الحفظ', en: 'Saved' },

  // files
  upload_title: { ar: 'رفع الملفات', en: 'Upload Files' },
  upload_hint: { ar: 'صور، مخططات PDF، رسومات، أو ملفات CAD/3D', en: 'Images, PDF plans, sketches, or CAD/3D files' },
  upload_btn: { ar: 'اختر ملفًا', en: 'Choose File' },
  upload_action: { ar: 'رفع', en: 'Upload' },
  no_files: { ar: 'لم تُرفع ملفات بعد.', en: 'No files uploaded yet.' },
  view_file: { ar: 'عرض', en: 'View' },

  // analysis
  run_analysis: { ar: 'تشغيل التحليل الذكي', en: 'Run AI Analysis' },
  analyzing: { ar: 'جارٍ التحليل…', en: 'Analyzing…' },
  analysis_none: { ar: 'لا يوجد تحليل بعد. ارفع ملفاتك ثم شغّل التحليل.', en: 'No analysis yet. Upload files then run the analysis.' },
  ai_unconfigured: { ar: 'هذه الميزة تتطلب تهيئة مفتاح مزوّد الذكاء الاصطناعي (GEMINI_API_KEY). لن يعرض النظام محتوى وهميًا.', en: 'This feature requires an AI provider key (GEMINI_API_KEY) to be configured. The app will not show fake AI content.' },
  ai_error: { ar: 'تعذر إكمال التحليل. حاول مرة أخرى.', en: 'The analysis could not be completed. Please try again.' },
  summary: { ar: 'الملخص', en: 'Summary' },
  observations: { ar: 'الملاحظات', en: 'Observations' },
  recommendations: { ar: 'التوصيات', en: 'Recommendations' },
  score: { ar: 'التقييم', en: 'Score' },

  // designs
  gen_title: { ar: 'مولّد التصاميم', en: 'Design Generator' },
  gen_prompt: { ar: 'صف المفهوم المطلوب', en: 'Describe the desired concept' },
  gen_btn: { ar: 'توليد مفهوم', en: 'Generate Concept' },
  gen_none: { ar: 'لا توجد تصاميم مولّدة بعد.', en: 'No generated designs yet.' },
  compare_before: { ar: 'قبل', en: 'Before' },
  compare_after: { ar: 'بعد', en: 'After' },
  compare_title: { ar: 'مقارنة قبل / بعد', en: 'Before / After Comparison' },
  view_3d: { ar: 'مساحة العرض ثلاثية الأبعاد', en: '3D Visualization Workspace' },
  select_compare: { ar: 'اختر تصميمين للمقارنة', en: 'Pick two designs to compare' },
  original_upload: { ar: 'الرسم الأصلي', en: 'Original Upload' },

  // structural
  struct_title: { ar: 'المساعد الهندسي الإنشائي', en: 'Structural Engineering Assistant' },
  struct_sub: { ar: 'مفاهيم تعليمية وملاحظات أولية فقط — ليست حسابات إنشائية.', en: 'Educational concepts and preliminary observations only — not structural calculations.' },
  struct_columns: { ar: 'الأعمدة والجسور', en: 'Columns & Beams' },
  struct_foundations: { ar: 'الأساسات', en: 'Foundations' },
  struct_concepts: { ar: 'مفاهيم إنشائية أساسية', en: 'Basic Structural Concepts' },
  struct_flags: { ar: 'ملاحظات على مشروعك', en: 'Notes on Your Project' },
  struct_run: { ar: 'مراجعة إنشائية أولية', en: 'Preliminary Structural Review' },
  struct_disclaimer: {
    ar: 'تنبيه مهم: لا يصدر ArchAI أي حسابات إنشائية أو إقرارات سلامة. أي تصميم إنشائي يجب التحقق منه عبر برامج الهندسة الإنشائية المتخصصة ومراجعته من قبل مهندس إنشائي مرخص قبل التنفيذ.',
    en: 'Important: ArchAI never issues structural calculations or safety claims. Any structural design must be validated with specialized structural engineering software and reviewed by a licensed structural engineer before construction.',
  },

  // chat
  chat_title: { ar: 'مساعد ArchAI', en: 'ArchAI Assistant' },
  chat_placeholder: { ar: 'اسأل عن مشروعك…', en: 'Ask about your project…' },
  chat_send: { ar: 'إرسال', en: 'Send' },
  chat_welcome: { ar: 'مرحبًا! اسألني أي شيء عن مشروعك المعماري — التحليل، التوزيع، الواجهات، أو المفاهيم البديلة.', en: 'Hello! Ask me anything about your project — analysis, layout, facades, or alternative concepts.' },
  chat_no_ai: { ar: 'المساعد الذكي يتطلب تهيئة مفتاح API. أضف GEMINI_API_KEY لتفعيل المحادثة.', en: 'The AI assistant requires an API key. Add GEMINI_API_KEY to enable chat.' },

  // admin
  admin_title: { ar: 'لوحة الإدارة', en: 'Admin Dashboard' },
  admin_users: { ar: 'المستخدمون', en: 'Users' },
  admin_projects: { ar: 'المشاريع', en: 'Projects' },
  admin_stats: { ar: 'الإحصائيات', en: 'Statistics' },
  admin_settings: { ar: 'إعدادات المنصة', en: 'Platform Settings' },
  admin_no_perm: { ar: 'هذه الصفحة للمشرفين فقط.', en: 'This page is for admins only.' },
  total_users: { ar: 'إجمالي المستخدمين', en: 'Total Users' },
  total_projects: { ar: 'إجمالي المشاريع', en: 'Total Projects' },
  total_analyses: { ar: 'التحليلات', en: 'Analyses' },
  total_designs: { ar: 'التصاميم', en: 'Designs' },
  admin_note_users: { ar: 'إدارة الأدوار تتم عبر بيانات المستخدم الحساسة (app_metadata) ولا تُعرض هنا تعديلًا.', en: 'Role management happens in user app_metadata and is not editable here.' },
  platform_name: { ar: 'اسم المنصة', en: 'Platform Name' },
  platform_desc_en: { ar: 'وصف قصير بالإنجليزية', en: 'Short English description' },
  allow_signup: { ar: 'السماح بإنشاء حسابات جديدة', en: 'Allow new sign-ups' },
  save_settings: { ar: 'حفظ الإعدادات', en: 'Save Settings' },
  settings_note: { ar: 'هذه الإعدادات للعرض ضمن لوحة الإدارة في هذه النسخة.', en: 'These settings are displayed within the admin dashboard in this version.' },

  // misc
  loading: { ar: 'جارٍ التحميل…', en: 'Loading…' },
  error_generic: { ar: 'حدث خطأ. حاول مرة أخرى.', en: 'Something went wrong. Try again.' },
  back: { ar: 'رجوع', en: 'Back' },
  profile: { ar: 'الملف الشخصي', en: 'Profile' },
  member_since: { ar: 'عضو منذ', en: 'Member since' },
  confirm_delete: { ar: 'هل تريد حذف هذا المشروع نهائيًا؟', en: 'Delete this project permanently?' },
  required_field: { ar: 'هذا الحقل مطلوب', en: 'This field is required' },
  err_dims: { ar: 'أدخل أبعادًا موجبة', en: 'Enter positive dimensions' },
  err_floors: { ar: 'عدد الطوابق بين 1 و 100', en: 'Floors must be between 1 and 100' },
};

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
}

const Ctx = createContext<I18nCtx>({ lang: 'ar', setLang: () => {}, t: (k) => t(k, 'ar'), dir: 'rtl' });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem('archai_lang');
    return saved === 'en' ? 'en' : 'ar';
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('archai_lang', l);
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  return (
    <Ctx.Provider
      value={{
        lang,
        setLang,
        t: (k: string) => t(k, lang),
        dir: lang === 'ar' ? 'rtl' : 'ltr',
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useI18n = () => useContext(Ctx);

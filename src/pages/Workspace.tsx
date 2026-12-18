import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight, UploadCloud, File as FileIcon, Eye, Trash2, BrainCircuit, Wand2,
  DraftingCompass, MessageSquare, Save, Check, Loader2, Boxes, Image as ImageIcon,
  GitCompare, RotateCcw,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { aiAnalyze, aiGenerate, aiStructural, AiNotConfiguredError } from '@/lib/ai';
import type { Project, ProjectFile, Analysis, Design } from '@/lib/types';
import { BUILDING_TYPES, ARCH_STYLES } from '@/lib/types';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Building3D from '@/components/Building3D';
import ProjectChat from '@/components/ProjectChat';
import { Spinner, ErrorBanner, InfoBanner, ScoreRing } from '@/components/ui';
import { TYPE_AR } from './Dashboard';

type Tab = 'overview' | 'files' | 'analysis' | 'designs' | 'structural' | 'chat';

function useSignedUrl(path: string | null, getViewUrl: (p: string) => Promise<string | null>) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (path) getViewUrl(path).then(setUrl);
    else setUrl(null);
  }, [path, getViewUrl]);
  return url;
}

function FilePreview({ path, getViewUrl, icon }: { path: string; getViewUrl: (p: string) => Promise<string | null>; icon: ReactNode }) {
  const url = useSignedUrl(path, getViewUrl);
  return url ? <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" /> : icon;
}

function DesignCompare({
  designs,
  original,
  getViewUrl,
  noFilesLabel,
  beforeLabel,
  afterLabel,
}: {
  designs: Design[];
  original: ProjectFile | null;
  getViewUrl: (p: string) => Promise<string | null>;
  noFilesLabel: string;
  beforeLabel: string;
  afterLabel: string;
}) {
  const [bIdx, setB] = useState(0);
  const origUrl = useSignedUrl(original?.storage_path ?? null, getViewUrl);
  const b = designs[Math.min(bIdx, designs.length - 1)];
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <p className="mb-2 text-xs font-bold uppercase text-sky-400">{beforeLabel}</p>
        {origUrl ? (
          <img src={origUrl} alt="original" className="h-40 w-full rounded-lg object-cover" />
        ) : (
          <div className="flex h-40 items-center justify-center rounded-lg bg-navy-800 text-xs text-slate-500">
            {!original ? noFilesLabel : original.file_name}
          </div>
        )}
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase text-emerald-400">{afterLabel}</p>
          <select className="input !w-auto !py-1 text-xs" value={Math.min(bIdx, designs.length - 1)} onChange={(e) => setB(Number(e.target.value))}>
            {designs.map((d, i) => (
              <option key={d.id} value={i} className="bg-navy-900">{d.title}</option>
            ))}
          </select>
        </div>
        <div className="flex h-40 flex-col justify-center rounded-lg bg-navy-800 p-4">
          <p className="text-sm font-semibold text-white">{b?.title}</p>
          <p className="mt-1 line-clamp-4 text-xs text-slate-400">{b?.notes}</p>
        </div>
      </div>
    </div>
  );
}

function StructuralResult({ result, lang, t }: { result: Record<string, unknown>; lang: string; t: (k: string) => string }) {
  const concepts = result?.concepts as { en: string[]; ar: string[] } | undefined;
  const observations = result?.observations as { en: string[]; ar: string[] } | undefined;
  const concerns = result?.concerns as { en: string[]; ar: string[] } | undefined;
  const L = (o?: { en: string[]; ar: string[] }) => (o ? ((lang === 'ar' ? o.ar : o.en) ?? []) : []);
  const Section = ({ title, items, accent }: { title: string; items: string[]; accent: string }) =>
    items.length > 0 ? (
      <div className="glass rounded-2xl p-6">
        <h4 className={`text-sm font-bold uppercase tracking-wide ${accent}`}>{title}</h4>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm text-slate-300">
          {items.map((x, i) => <li key={i}>{x}</li>)}
        </ul>
      </div>
    ) : null;
  return (
    <div className="mt-6 grid gap-5 md:grid-cols-3">
      <Section title={t('struct_concepts')} items={L(concepts)} accent="text-sky-400" />
      <Section title={t('struct_flags')} items={L(observations)} accent="text-amber-300" />
      <Section title={t('struct_flags')} items={L(concerns)} accent="text-red-400" />
    </div>
  );
}

function Workspace() {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { user, loading: authLoading } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [history, setHistory] = useState<Analysis[]>([]);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  // overview form
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');
  const [height, setHeight] = useState('');
  const [floors, setFloors] = useState('');
  const [buildingType, setBuildingType] = useState('residential');
  const [style, setStyle] = useState('modern');
  const [saveOk, setSaveOk] = useState(false);

  // upload
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  // ai states
  const [analyzing, setAnalyzing] = useState(false);
  const [genBusy, setGenBusy] = useState(false);
  const [genPrompt, setGenPrompt] = useState('');
  const [genStyle, setGenStyle] = useState('modern');
  const [structBusy, setStructBusy] = useState(false);
  const [structResult, setStructResult] = useState<Record<string, unknown> | null>(null);
  const [aiNotConfigured, setAiNotConfigured] = useState(false);

  // edit-design panel state (live-updates the 3D model, saves as new design version)
  const [editOpen, setEditOpen] = useState(false);
  const [editW, setEditW] = useState('');
  const [editL, setEditL] = useState('');
  const [editH, setEditH] = useState('');
  const [editF, setEditF] = useState('');
  const [editRooms, setEditRooms] = useState('');
  const [editStyle, setEditStyle] = useState('modern');
  const [savingDesign, setSavingDesign] = useState(false);

  const loadAll = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const [projRes, filesRes, analysisRes, designsRes] = await Promise.all([
      supabase.from('projects').select('*').eq('id', id).maybeSingle(),
      supabase.from('project_files').select('*').eq('project_id', id).order('created_at', { ascending: false }),
      supabase.from('analyses').select('*').eq('project_id', id).order('created_at', { ascending: false }).limit(20),
      supabase.from('designs').select('*').eq('project_id', id).order('created_at', { ascending: false }),
    ]);
    if (projRes.error || !projRes.data) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    const p = projRes.data as Project;
    setProject(p);
    setName(p.name);
    setDescription(p.description ?? '');
    setWidth(String(p.width_m ?? ''));
    setLength(String(p.length_m ?? ''));
    setHeight(String(p.height_m ?? ''));
    setFloors(String(p.floors));
    setBuildingType(p.building_type ?? 'residential');
    setStyle(p.style ?? 'modern');
    setFiles(filesRes.data ?? []);
    const allAnalyses = (analysisRes.data as Analysis[]) ?? [];
    setAnalysis(allAnalyses[0] ?? null);
    setHistory(allAnalyses);
    setDesigns(designsRes.data ?? []);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    if (!authLoading && !user) return;
    if (user) loadAll();
  }, [user, authLoading, loadAll]);

  if (!user && !authLoading) {
    return (
      <div className="min-h-screen bg-navy-950"><Navbar />
        <div className="section-pad py-24 text-center">
          <p className="text-slate-400">{lang === 'ar' ? 'سجّل الدخول لعرض هذا المشروع.' : 'Sign in to view this project.'}</p>
          <Link to="/login" className="btn-primary mt-6">{t('nav_login')}</Link>
        </div>
      </div>
    );
  }
  if (loading || authLoading) {
    return <div className="min-h-screen bg-navy-950"><Navbar /><div className="flex justify-center py-32"><Spinner className="h-8 w-8" /></div></div>;
  }
  if (notFound || !project) {
    return (
      <div className="min-h-screen bg-navy-950"><Navbar />
        <div className="section-pad py-24 text-center">
          <p className="text-slate-400">{lang === 'ar' ? 'المشروع غير موجود.' : 'Project not found.'}</p>
          <Link to="/dashboard" className="btn-ghost mt-6">{t('nav_dashboard')}</Link>
        </div>
      </div>
    );
  }

  const saveOverview = async () => {
    setError('');
    const w = parseFloat(width), l = parseFloat(length), h = parseFloat(height), f = parseInt(floors, 10);
    if (!name.trim()) { setError(t('required_field')); return; }
    if ([w, l, h].some((v) => !isFinite(v) || v <= 0) || !isFinite(f) || f < 1 || f > 100) { setError(t('err_dims')); return; }
    const { data, error: err } = await supabase
      .from('projects')
      .update({ name: name.trim(), description, width_m: w, length_m: l, height_m: h, floors: f, building_type: buildingType, style })
      .eq('id', id)
      .select()
      .single();
    if (err) { setError(t('error_generic')); return; }
    setProject(data);
    setSaveOk(true);
    setTimeout(() => setSaveOk(false), 2000);
  };

  const uploadFile = async () => {
    const file = fileInput.current?.files?.[0];
    if (!file || !id || !user) return;
    setUploading(true);
    setError('');
    // Storage keys must be ASCII-safe: strip spaces, unicode (e.g. ×), and
    // other characters the storage API rejects as InvalidKey.
    const ext = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')).toLowerCase() : '';
    const safeExt = /^\.[a-z0-9]{1,10}$/.test(ext) ? ext : '';
    const safeName = `${crypto.randomUUID()}-${Date.now()}${safeExt}`;
    const path = `${user.id}/${id}/${safeName}`;
    const { error: upErr } = await supabase.storage.from('project-files').upload(path, file);
    if (upErr) {
      setError(upErr.message.includes('not found')
        ? (lang === 'ar' ? 'حاوية التخزين غير مهيأة بعد (project-files).' : 'Storage bucket (project-files) is not set up yet.')
        : upErr.message.includes('InvalidKey')
        ? (lang === 'ar' ? 'اسم الملف يحتوي على رموز غير مدعومة. أعد تسمية الملف وحاول مرة أخرى.' : 'The file name contains unsupported characters. Rename the file and try again.')
        : t('error_generic'));
      setUploading(false);
      return;
    }
    const { error: insErr } = await supabase.from('project_files').insert({
      project_id: id,
      file_name: file.name,
      file_type: file.type || file.name.split('.').pop(),
      file_size: file.size,
      storage_path: path,
    });
    setUploading(false);
    if (insErr) { setError(t('error_generic')); return; }
    if (fileInput.current) fileInput.current.value = '';
    const { data } = await supabase.from('project_files').select('*').eq('project_id', id).order('created_at', { ascending: false });
    setFiles(data ?? []);
  };

  const deleteFile = async (f: ProjectFile) => {
    await supabase.storage.from('project-files').remove([f.storage_path]);
    await supabase.from('project_files').delete().eq('id', f.id);
    setFiles((prev) => prev.filter((x) => x.id !== f.id));
  };

  const runAnalysis = async () => {
    setAnalyzing(true);
    setError('');
    setAiNotConfigured(false);
    await supabase.from('projects').update({ status: 'analyzing' }).eq('id', id);
    try {
      const res = await aiAnalyze(
        id!,
        lang,
        files.map((f) => f.file_name),
        files,
        getViewUrl,
      );
      await supabase.from('analyses').insert({
        project_id: id,
        model: 'gemini-3.5-flash-lite',
        summary: res.summary,
        result: res.result,
      });
      await supabase.from('projects').update({ status: 'analyzed' }).eq('id', id);
      await loadAll();
      setTab('analysis');
    } catch (e) {
      if (e instanceof AiNotConfiguredError) setAiNotConfigured(true);
      else setError(t('ai_error'));
      await supabase.from('projects').update({ status: 'draft' }).eq('id', id);
    } finally {
      setAnalyzing(false);
    }
  };

  const generateDesign = async () => {
    setGenBusy(true);
    setError('');
    setAiNotConfigured(false);
    try {
      const { concept } = await aiGenerate(id!, lang, genStyle, genPrompt);
      const { data, error: err } = await supabase
        .from('designs')
        .insert({
          project_id: id,
          title: (lang === 'ar' ? concept.title_ar : concept.title_en) ?? `${genStyle} concept`,
          style: genStyle,
          prompt: genPrompt || null,
          notes: (lang === 'ar' ? concept.description_ar : concept.description_en) ?? null,
          image_url: concept.imagePrompt ? `prompt:${concept.imagePrompt}` : null,
        })
        .select()
        .single();
      if (!err && data) setDesigns((d) => [data, ...d]);
    } catch (e) {
      if (e instanceof AiNotConfiguredError) setAiNotConfigured(true);
      else setError(t('ai_error'));
    } finally {
      setGenBusy(false);
    }
  };

  const runStructural = async () => {
    setStructBusy(true);
    setError('');
    setAiNotConfigured(false);
    try {
      const { result } = await aiStructural(id!, lang);
      setStructResult(result);
    } catch (e) {
      if (e instanceof AiNotConfiguredError) setAiNotConfigured(true);
      else setError(t('ai_error'));
    } finally {
      setStructBusy(false);
    }
  };

  const viewHistoryItem = (a: Analysis) => {
    setAnalysis(a);
  };

  const openEditDesign = () => {
    setEditW(width);
    setEditL(length);
    setEditH(height);
    setEditF(floors);
    setEditStyle(style);
    setEditOpen(true);
  };

  const saveDesignVersion = async () => {
    const w = parseFloat(editW), l = parseFloat(editL), h = parseFloat(editH), f = parseInt(editF, 10);
    const rm = parseInt(editRooms, 10) || 0;
    if ([w, l, h].some((v) => !isFinite(v) || v <= 0) || !isFinite(f) || f < 1 || f > 100) {
      setError(t('err_dims'));
      return;
    }
    setSavingDesign(true);
    setError('');
    const { data, error: err } = await supabase
      .from('designs')
      .insert({
        project_id: id,
        title: (lang === 'ar' ? 'نسخة معدّلة' : 'Edited version') + ` — ${w}×${l}m · ${f}${lang === 'ar' ? 'ط' : 'F'}`,
        style: editStyle,
        prompt: null,
        notes: (lang === 'ar'
          ? `نسخة تصميم: ${w}×${l}م، ارتفاع ${h}م، ${f} طوابق${rm ? `، ${rm} غرف` : ''}، طراز ${TYPE_AR[editStyle] ?? editStyle}.`
          : `Design version: ${w}×${l}m, height ${h}m, ${f} floor(s)${rm ? `, ${rm} rooms` : ''}, ${editStyle} style.`),
        params: { width_m: w, length_m: l, height_m: h, floors: f, rooms: rm, style: editStyle },
      })
      .select()
      .single();
    setSavingDesign(false);
    if (err || !data) {
      setError(t('error_generic'));
      return;
    }
    setDesigns((d) => [data, ...d]);
    setEditOpen(false);
  };

  const analyzeDesignVersion = async (d: Design) => {
    const p = (d.params ?? {}) as Record<string, number | string>;
    await supabase.from('projects').update({
      width_m: Number(p.width_m) || project!.width_m,
      length_m: Number(p.length_m) || project!.length_m,
      height_m: Number(p.height_m) || project!.height_m,
      floors: Number(p.floors) || project!.floors,
    }).eq('id', id);
    await loadAll();
    await runAnalysis();
  };

  const getViewUrl = async (path: string) => {
    const { data } = await supabase.storage.from('project-files').createSignedUrl(path, 3600);
    return data?.signedUrl ?? null;
  };

  const tabs: Array<{ key: Tab; icon: typeof BrainCircuit; label: string }> = [
    { key: 'overview', icon: Boxes, label: t('tab_overview') },
    { key: 'files', icon: UploadCloud, label: t('tab_files') },
    { key: 'analysis', icon: BrainCircuit, label: t('tab_analysis') },
    { key: 'designs', icon: Wand2, label: t('tab_designs') },
    { key: 'structural', icon: DraftingCompass, label: t('tab_structural') },
    { key: 'chat', icon: MessageSquare, label: t('tab_chat') },
  ];

  const cards = (analysis?.result?.cards ?? []) as unknown as Array<Record<string, unknown>>;
  const strengths = ((analysis?.result?.strengths ?? {}) as { en?: string[]; ar?: string[] });
  const weaknesses = ((analysis?.result?.weaknesses ?? {}) as { en?: string[]; ar?: string[] });
  const improvements = ((analysis?.result?.improvements ?? []) as Array<{ priority?: number; text_en?: string; text_ar?: string }>);

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <div className="section-pad py-10">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          {t('nav_dashboard')}
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{project.name}</h1>
            <p className="mt-1 text-sm text-slate-400">
              {lang === 'ar' ? TYPE_AR[project.building_type ?? ''] ?? project.building_type : project.building_type}
              {' · '}{project.floors} {lang === 'ar' ? 'طوابق' : 'floors'}
              {project.width_m ? ` · ${project.width_m}×${project.length_m}m` : ''}
            </p>
          </div>
          <span className="rounded-full bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">{t(`status_${project.status}`)}</span>
        </div>

        {/* tabs */}
        <div className="glass mt-8 flex gap-1 overflow-x-auto rounded-2xl p-1.5">
          {tabs.map((tb) => (
            <button
              key={tb.key}
              onClick={() => setTab(tb.key)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                tab === tb.key ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <tb.icon className="h-4 w-4" />
              {tb.label}
            </button>
          ))}
        </div>

        {error && <div className="mt-6"><ErrorBanner message={error} /></div>}
        {aiNotConfigured && <div className="mt-6"><InfoBanner message={t('ai_unconfigured')} /></div>}

        {/* ═══════ OVERVIEW ═══════ */}
        {tab === 'overview' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <div className="glass rounded-2xl p-6">
              <h3 className="font-bold text-white">{t('tab_overview')}</h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="label" htmlFor="oname">{t('project_name')}</label>
                  <input id="oname" className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="label" htmlFor="odesc">{t('project_desc')}</label>
                  <textarea id="odesc" className="input min-h-24" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label" htmlFor="otype">{t('building_type')}</label>
                    <select id="otype" className="input" value={buildingType} onChange={(e) => setBuildingType(e.target.value)}>
                      {BUILDING_TYPES.map((b) => <option key={b} value={b} className="bg-navy-900">{lang === 'ar' ? TYPE_AR[b] ?? b : b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="ostyle">{t('style')}</label>
                    <select id="ostyle" className="input" value={style} onChange={(e) => setStyle(e.target.value)}>
                      {ARCH_STYLES.map((s) => <option key={s} value={s} className="bg-navy-900">{lang === 'ar' ? TYPE_AR[s] ?? s : s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="ow">{t('width')}</label>
                    <input id="ow" type="number" min="1" step="0.1" className="input" value={width} onChange={(e) => setWidth(e.target.value)} />
                  </div>
                  <div>
                    <label className="label" htmlFor="ol">{t('length')}</label>
                    <input id="ol" type="number" min="1" step="0.1" className="input" value={length} onChange={(e) => setLength(e.target.value)} />
                  </div>
                  <div>
                    <label className="label" htmlFor="oh">{t('height')}</label>
                    <input id="oh" type="number" min="1" step="0.1" className="input" value={height} onChange={(e) => setHeight(e.target.value)} />
                  </div>
                  <div>
                    <label className="label" htmlFor="of">{t('floors')}</label>
                    <input id="of" type="number" min="1" max="100" className="input" value={floors} onChange={(e) => setFloors(e.target.value)} />
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                  <button className="btn-primary" onClick={saveOverview}>
                    {saveOk ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                    {saveOk ? t('saved') : t('save_changes')}
                  </button>
                  <button className="btn-ghost" onClick={runAnalysis} disabled={analyzing}>
                    {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
                    {analyzing ? t('analyzing') : t('run_analysis')}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 font-bold text-white">{t('view_3d')}</h3>
              <Building3D
                width={parseFloat(width) || 12}
                length={parseFloat(length) || 15}
                floors={parseInt(floors, 10) || 1}
              />
              <p className="mt-3 text-xs text-slate-500">
                {lang === 'ar'
                  ? 'نموذج كتلي أولي مبني على أبعاد مشروعك — للتوضيح الشكلي وليس نموذج تنفيذي.'
                  : 'Preliminary massing model from your project dimensions — indicative form study, not a construction model.'}
              </p>
            </div>
          </div>
        )}

        {/* ═══════ FILES ═══════ */}
        {tab === 'files' && (
          <div className="mt-8">
            <div className="glass rounded-2xl p-6">
              <h3 className="font-bold text-white">{t('upload_title')}</h3>
              <p className="mt-1 text-sm text-slate-400">{t('upload_hint')}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*,.pdf,.dxf,.obj,.glb,.gltf,.skp,.rvt,.dwg"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadFile()}
                />
                <button className="btn-ghost" onClick={() => fileInput.current?.click()} disabled={uploading}>
                  {uploading ? <Spinner /> : <UploadCloud className="h-4 w-4" />}
                  {uploading ? (lang === 'ar' ? 'جارٍ الرفع…' : 'Uploading…') : t('upload_btn')}
                </button>
              </div>
            </div>

            {files.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">{t('no_files')}</p>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {files.map((f) => (
                  <div key={f.id} className="glass group relative overflow-hidden rounded-2xl p-4">
                    <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-navy-800">
                      {f.file_type?.startsWith('image/') ? (
                        <FilePreview path={f.storage_path} getViewUrl={getViewUrl} icon={<ImageIcon className="h-8 w-8 text-slate-600" />} />
                      ) : (
                        <FileIcon className="h-10 w-10 text-slate-600" />
                      )}
                    </div>
                    <p className="mt-3 truncate text-sm font-medium text-white">{f.file_name}</p>
                    <p className="text-xs text-slate-500">
                      {f.file_size ? `${(f.file_size / 1024).toFixed(0)} KB` : ''} · {new Date(f.created_at).toLocaleDateString(lang === 'ar' ? 'ar' : 'en')}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        className="btn-ghost flex-1 !py-1.5 text-xs"
                        onClick={async () => {
                          const url = await getViewUrl(f.storage_path);
                          if (url) window.open(url, '_blank');
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        {t('view_file')}
                      </button>
                      <button className="btn-ghost !py-1.5 text-xs hover:!border-red-400/40 hover:!text-red-400" onClick={() => deleteFile(f)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ═══════ ANALYSIS ═══════ */}
        {tab === 'analysis' && (
          <div className="mt-8">
            {/* Re-run bar — always visible on the Analysis tab */}
            {!analyzing && (
              <div className="glass mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
                <div>
                  <h3 className="font-bold text-white">{t('run_analysis')}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {files.length > 0
                      ? (lang === 'ar' ? `سيتم تحليل ${files.length} ملف مرفوع حاليًا.` : `${files.length} uploaded file(s) will be analyzed.`)
                      : t('no_files')}
                  </p>
                </div>
                <button className="btn-primary" onClick={runAnalysis} disabled={analyzing}>
                  {analysis ? <RotateCcw className="h-4 w-4" /> : <BrainCircuit className="h-4 w-4" />}
                  {analysis ? (lang === 'ar' ? 'إعادة تشغيل التحليل' : 'Re-run Analysis') : t('run_analysis')}
                </button>
              </div>
            )}

            {!analysis && !analyzing && (
              <div className="glass flex flex-col items-center rounded-2xl p-14 text-center">
                <BrainCircuit className="h-12 w-12 text-slate-600" />
                <p className="mt-4 text-slate-400">{t('analysis_none')}</p>
              </div>
            )}
            {analyzing && (
              <div className="glass flex flex-col items-center rounded-2xl p-14">
                <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
                <p className="mt-4 text-slate-300">{t('analyzing')}</p>
              </div>
            )}
            {analysis && !analyzing && (
              <div>
                {analysis.summary && (
                  <div className="glass rounded-2xl p-6">
                    <h3 className="font-bold text-white">{t('summary')}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{analysis.summary}</p>
                  </div>
                )}

                {/* Strengths / Weaknesses */}
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {((lang === 'ar' ? strengths.ar : strengths.en) ?? []).length > 0 && (
                    <div className="glass rounded-2xl border-emerald-400/20 p-6">
                      <h4 className="text-sm font-bold uppercase tracking-wide text-emerald-400">
                        {lang === 'ar' ? 'نقاط القوة' : 'Strengths'}
                      </h4>
                      <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-slate-300">
                        {(lang === 'ar' ? strengths.ar : strengths.en)?.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  )}
                  {((lang === 'ar' ? weaknesses.ar : weaknesses.en) ?? []).length > 0 && (
                    <div className="glass rounded-2xl border-red-400/20 p-6">
                      <h4 className="text-sm font-bold uppercase tracking-wide text-red-400">
                        {lang === 'ar' ? 'نقاط الضعف' : 'Weaknesses'}
                      </h4>
                      <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-slate-300">
                        {(lang === 'ar' ? weaknesses.ar : weaknesses.en)?.map((w, i) => <li key={i}>{w}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Prioritized best improvements */}
                {improvements.length > 0 && (
                  <div className="glass mt-6 rounded-2xl p-6">
                    <h4 className="text-sm font-bold uppercase tracking-wide text-sky-400">
                      {lang === 'ar' ? 'أفضل التحسينات (حسب الأولوية)' : 'Best Improvements (prioritized)'}
                    </h4>
                    <ol className="mt-4 space-y-3">
                      {improvements
                        .slice()
                        .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
                        .map((imp, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-xs font-bold text-sky-300">
                              {i + 1}
                            </span>
                            <span className="text-sm leading-relaxed text-slate-300">
                              {lang === 'ar' ? imp.text_ar : imp.text_en}
                            </span>
                          </li>
                        ))}
                    </ol>
                  </div>
                )}

                {/* Structural engineer note */}
                <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm leading-relaxed text-amber-100">
                  {t('struct_disclaimer')}
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {cards.map((c, i) => (
                    <div key={i} className="glass card-hover rounded-2xl p-6">
                      <div className="flex items-start justify-between gap-4">
                        <h4 className="font-bold text-white">{lang === 'ar' ? String(c.title_ar) : String(c.title_en)}</h4>
                        <ScoreRing score={Number(c.score) || 0} />
                      </div>
                      <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-sky-400">{t('observations')}</p>
                        <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-slate-300">
                          {((lang === 'ar' ? c.observations_ar : c.observations_en) as string[])?.map((o, j) => <li key={j}>{o}</li>)}
                        </ul>
                      </div>
                      <div className="mt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">{t('recommendations')}</p>
                        <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-slate-300">
                          {((lang === 'ar' ? c.recommendations_ar : c.recommendations_en) as string[])?.map((r, j) => <li key={j}>{r}</li>)}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Previous analyses history */}
                {history.length > 1 && (
                  <div className="glass mt-6 rounded-2xl p-6">
                    <h3 className="font-bold text-white">
                      {lang === 'ar' ? 'التحليلات السابقة' : 'Previous Analyses'}
                      <span className="ms-2 rounded-full bg-white/5 px-2 py-0.5 text-xs font-normal text-slate-400">{history.length}</span>
                    </h3>
                    <div className="mt-4 space-y-2">
                      {history.map((h) => (
                        <button
                          key={h.id}
                          onClick={() => viewHistoryItem(h)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start transition-colors ${
                            h.id === analysis?.id
                              ? 'border-sky-400/40 bg-sky-500/10'
                              : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm text-slate-200">{h.summary ?? h.id}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {new Date(h.created_at).toLocaleString(lang === 'ar' ? 'ar' : 'en')} · {h.model ?? 'AI'}
                            </p>
                          </div>
                          {h.id === analysis?.id && <span className="shrink-0 text-xs font-semibold text-sky-300">{lang === 'ar' ? 'معروض' : 'Viewing'}</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ═══════ DESIGNS ═══════ */}
        {tab === 'designs' && (
          <div className="mt-8 space-y-8">
            <div className="glass rounded-2xl p-6">
              <h3 className="font-bold text-white">{t('gen_title')}</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-[200px_1fr_auto]">
                <select className="input" value={genStyle} onChange={(e) => setGenStyle(e.target.value)}>
                  {ARCH_STYLES.map((s) => <option key={s} value={s} className="bg-navy-900">{lang === 'ar' ? TYPE_AR[s] ?? s : s}</option>)}
                </select>
                <input className="input" placeholder={t('gen_prompt')} value={genPrompt} onChange={(e) => setGenPrompt(e.target.value)} />
                <button className="btn-primary" onClick={generateDesign} disabled={genBusy}>
                  {genBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                  {t('gen_btn')}
                </button>
              </div>
            </div>

            {designs.length === 0 ? (
              <p className="text-sm text-slate-500">{t('gen_none')}</p>
            ) : (
              <>
                <div className="grid gap-5 md:grid-cols-2">
                  {designs.map((d) => (
                    <div key={d.id} className="glass card-hover rounded-2xl p-6">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white">{d.title}</h4>
                        <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-slate-300">{lang === 'ar' ? TYPE_AR[d.style ?? ''] ?? d.style : d.style}</span>
                      </div>
                      {d.notes && <p className="mt-3 text-sm leading-relaxed text-slate-300">{d.notes}</p>}
                      {d.image_url?.startsWith('prompt:') && (
                        <p className="mt-3 rounded-xl bg-navy-800/80 p-3 text-xs leading-relaxed text-slate-400" dir="ltr">
                          <span className="font-semibold text-sky-400">Concept render prompt: </span>
                          {d.image_url.slice(7)}
                        </p>
                      )}
                      <p className="mt-3 text-xs text-slate-500">{new Date(d.created_at).toLocaleDateString(lang === 'ar' ? 'ar' : 'en')}</p>
                    </div>
                  ))}
                </div>
                <div className="glass rounded-2xl p-6">
                  <h3 className="font-bold text-white">{t('compare_title')}</h3>
                  <p className="mt-1 text-sm text-slate-400">{t('select_compare')}</p>
                  <DesignCompare
                    designs={designs}
                    original={files.find((f) => f.file_type?.startsWith('image/')) ?? null}
                    getViewUrl={getViewUrl}
                    noFilesLabel={t('no_files')}
                    beforeLabel={`${t('compare_before')} — ${t('original_upload')}`}
                    afterLabel={t('compare_after')}
                  />
                </div>
                <div>
                  <h3 className="mb-4 font-bold text-white">{t('view_3d')}</h3>
                  <Building3D width={parseFloat(width) || 12} length={parseFloat(length) || 15} floors={parseInt(floors, 10) || 1} />
                </div>
              </>
            )}
          </div>
        )}

        {/* ═══════ STRUCTURAL ═══════ */}
        {tab === 'structural' && (
          <div className="mt-8">
            <div className="glass rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-white">{t('struct_title')}</h3>
                  <p className="mt-1 text-sm text-slate-400">{t('struct_sub')}</p>
                </div>
                <button className="btn-primary" onClick={runStructural} disabled={structBusy}>
                  {structBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <DraftingCompass className="h-4 w-4" />}
                  {t('struct_run')}
                </button>
              </div>
              <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-400/10 p-4 text-sm leading-relaxed text-amber-100">
                {t('struct_disclaimer')}
              </div>
            </div>
            {structBusy && (
              <div className="glass mt-6 flex flex-col items-center rounded-2xl p-12">
                <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
              </div>
            )}
            {structResult && !structBusy && <StructuralResult result={structResult} lang={lang} t={t} />}
          </div>
        )}

        {/* ═══════ CHAT ═══════ */}
        {tab === 'chat' && (
          <div className="mt-8">
            <ProjectChat projectId={id!} />
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default Workspace;

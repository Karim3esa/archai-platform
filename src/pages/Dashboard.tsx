import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Trash2, FolderKanban, FlaskConical, ArrowRight, Building2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import type { Project, BuildingType, ArchStyle } from '@/lib/types';
import { BUILDING_TYPES, ARCH_STYLES } from '@/lib/types';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Modal, Spinner, ErrorBanner, FullPageLoader } from '@/components/ui';

const DEMO_PROJECTS: Array<Omit<Project, 'id' | 'user_id' | 'created_at' | 'updated_at'>> = [
  {
    name: 'Villa Al-Nakheel',
    description: 'Two-storey private villa with courtyard,majlis and pool. Goal: maximize natural light in living areas and privacy for the family wing.',
    building_type: 'villa',
    style: 'modern',
    width_m: 18,
    length_m: 24,
    height_m: 8,
    floors: 2,
    status: 'analyzed',
    is_demo: true,
  },
  {
    name: 'Downtown Mixed-Use Tower',
    description: 'Retail on ground floor, offices above. Goal: efficient core placement and daylight for deep floor plates.',
    building_type: 'mixed',
    style: 'contemporary',
    width_m: 32,
    length_m: 32,
    height_m: 42,
    floors: 10,
    status: 'draft',
    is_demo: true,
  },
];

export default function Dashboard() {
  const { t, lang } = useI18n();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [buildingType, setBuildingType] = useState<BuildingType>('residential');
  const [style, setStyle] = useState<ArchStyle>('modern');
  const [width, setWidth] = useState('12');
  const [length, setLength] = useState('15');
  const [height, setHeight] = useState('6');
  const [floors, setFloors] = useState('1');

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data, error: err } = await supabase
        .from('projects')
        .select('*')
        .order('updated_at', { ascending: false });
      if (err) setError(t('error_generic'));
      else setProjects(data ?? []);
      setLoading(false);
    })();
  }, [user, t]);

  const createProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const w = parseFloat(width), l = parseFloat(length), h = parseFloat(height), f = parseInt(floors, 10);
    if ([w, l, h].some((v) => !isFinite(v) || v <= 0) || !isFinite(f) || f < 1 || f > 100) {
      setError(t('err_dims'));
      return;
    }
    setBusy(true);
    setError('');
    const { data, error: err } = await supabase
      .from('projects')
      .insert({
        name: name.trim(),
        description: description.trim() || null,
        building_type: buildingType,
        style,
        width_m: w,
        length_m: l,
        height_m: h,
        floors: f,
      })
      .select()
      .single();
    setBusy(false);
    if (err) {
      setError(t('error_generic'));
      return;
    }
    setModalOpen(false);
    navigate(`/project/${data.id}`);
  };

  const deleteProject = async (id: string) => {
    if (!confirm(t('confirm_delete'))) return;
    const { error: err } = await supabase.from('projects').delete().eq('id', id);
    if (!err) setProjects((p) => p.filter((x) => x.id !== id));
  };

  const statusLabel = (s: string) => t(`status_${s}`) ?? s;
  const typeLabel = (bt: string | null) => (bt ? (lang === 'ar' ? TYPE_AR[bt] ?? bt : bt) : '—');
  const styleLabel = (st: string | null) => (st ? (lang === 'ar' ? STYLE_AR[st] ?? st : st) : '—');

  if (authLoading || loading) return <FullPageLoader />;

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <div className="section-pad py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">{t('my_projects')}</h1>
            <p className="mt-1 text-sm text-slate-400">{user?.email}</p>
          </div>
          <button className="btn-primary" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            {t('new_project')}
          </button>
        </div>

        {error && <div className="mt-6"><ErrorBanner message={error} /></div>}

        {/* Demo mode */}
        <div className="glass mt-8 rounded-2xl border-amber-400/20 bg-amber-400/[0.04] p-6">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-amber-300" />
            <h2 className="font-bold text-amber-100">{t('demo_mode')}</h2>
            <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs text-amber-300">{t('demo_badge')}</span>
          </div>
          <p className="mt-1 text-sm text-slate-400">{t('demo_note')}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {DEMO_PROJECTS.map((d) => (
              <div key={d.name} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-sky-400" />
                  <h3 className="font-bold text-white">{d.name}</h3>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">{d.description}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-slate-500">{typeLabel(d.building_type)} · {d.floors} {lang === 'ar' ? 'طوابق' : 'floors'}</span>
                  <Link to={`/demo/${d.name.toLowerCase().replace(/\s+/g, '-')}`} className="text-xs font-semibold text-sky-400 hover:text-sky-300">
                    {t('open_project')} ←
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Projects grid */}
        <h2 className="mt-12 text-xl font-bold text-white">{t('recent_projects')}</h2>
        {projects.length === 0 ? (
          <div className="glass mt-4 flex flex-col items-center rounded-2xl p-14 text-center">
            <FolderKanban className="h-12 w-12 text-slate-600" />
            <p className="mt-4 text-slate-400">{t('no_projects')}</p>
            <button className="btn-primary mt-6" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              {t('new_project')}
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <div key={p.id} className="glass card-hover group rounded-2xl p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <button
                    onClick={() => deleteProject(p.id)}
                    className="rounded-lg p-1.5 text-slate-500 opacity-0 transition-all hover:bg-red-500/10 hover:text-red-400 group-hover:opacity-100"
                    aria-label={t('delete_project')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="mt-3 font-bold text-white">{p.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">{p.description ?? ''}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-full bg-white/5 px-2.5 py-1 text-slate-300">{typeLabel(p.building_type)}</span>
                  <span className="rounded-full bg-white/5 px-2.5 py-1 text-slate-300">{styleLabel(p.style)}</span>
                  <span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-sky-300">{statusLabel(p.status)}</span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-slate-500">
                  <span>{p.floors} {lang === 'ar' ? 'طوابق' : 'floors'} · {p.width_m}×{p.length_m}m</span>
                  <Link to={`/project/${p.id}`} className="flex items-center gap-1 font-semibold text-sky-400 hover:text-sky-300">
                    {t('open_project')}
                    <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t('new_project')}>
        <form onSubmit={createProject} className="space-y-4">
          {error && <ErrorBanner message={error} />}
          <div>
            <label className="label" htmlFor="pname">{t('project_name')} *</label>
            <input id="pname" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="label" htmlFor="pdesc">{t('project_desc')}</label>
            <textarea id="pdesc" className="input min-h-20" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="ptype">{t('building_type')}</label>
              <select id="ptype" className="input" value={buildingType} onChange={(e) => setBuildingType(e.target.value as BuildingType)}>
                {BUILDING_TYPES.map((b) => (
                  <option key={b} value={b} className="bg-navy-900">{lang === 'ar' ? TYPE_AR[b] ?? b : b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="pstyle">{t('style')}</label>
              <select id="pstyle" className="input" value={style} onChange={(e) => setStyle(e.target.value as ArchStyle)}>
                {ARCH_STYLES.map((s) => (
                  <option key={s} value={s} className="bg-navy-900">{lang === 'ar' ? STYLE_AR[s] ?? s : s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="pw">{t('width')}</label>
              <input id="pw" type="number" min="1" step="0.1" className="input" value={width} onChange={(e) => setWidth(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="pl">{t('length')}</label>
              <input id="pl" type="number" min="1" step="0.1" className="input" value={length} onChange={(e) => setLength(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="ph">{t('height')}</label>
              <input id="ph" type="number" min="1" step="0.1" className="input" value={height} onChange={(e) => setHeight(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="pf">{t('floors')}</label>
              <input id="pf" type="number" min="1" max="100" className="input" value={floors} onChange={(e) => setFloors(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={busy} className="btn-primary flex-1">
              {busy ? <Spinner /> : t('create_btn')}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>{t('cancel')}</button>
          </div>
        </form>
      </Modal>
      <Footer />
    </div>
  );
}

export const TYPE_AR: Record<string, string> = {
  residential: 'سكني',
  villa: 'فيلا',
  commercial: 'تجاري',
  office: 'مكتبي',
  mixed: 'متعدد الاستخدامات',
  cultural: 'ثقافي',
  educational: 'تعليمي',
  hospitality: 'ضيافة',
  modern: 'حديث',
  minimalist: 'بسيط',
  classic: 'كلاسيكي',
  luxury: 'فاخر',
  contemporary: 'معاصر',
};

export const STYLE_AR = TYPE_AR;

import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Spinner, ErrorBanner, FullPageLoader } from '@/components/ui';
import { Users, FolderKanban, BrainCircuit, Wand2, Save, Check, Settings, FlaskConical } from 'lucide-react';


type Stats = { users: number; projects: number; analyses: number; designs: number };
type Row = Record<string, unknown>;

export default function Admin() {
  const { t, lang } = useI18n();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<'stats' | 'users' | 'projects' | 'settings'>('stats');
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<Row[]>([]);
  const [projects, setProjects] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [platformName, setPlatformName] = useState('ArchAI');
  const [platformDesc, setPlatformDesc] = useState('');
  const [allowSignup, setAllowSignup] = useState(true);
  const [savedOk, setSavedOk] = useState(false);



  if (authLoading) return <FullPageLoader />;
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-navy-950">
        <Navbar />
        <div className="section-pad py-24 text-center">
          <p className="text-slate-400">{t('admin_no_perm')}</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <AdminInner
        tab={tab}
        setTab={setTab}
        stats={stats}
        setStats={setStats}
        users={users}
        setUsers={setUsers}
        projects={projects}
        setProjects={setProjects}
        loading={loading}
        setLoading={setLoading}
        error={error}
        setError={setError}
        lang={lang}
        t={t}
        platformName={platformName}
        setPlatformName={setPlatformName}
        platformDesc={platformDesc}
        setPlatformDesc={setPlatformDesc}
        allowSignup={allowSignup}
        setAllowSignup={setAllowSignup}
        savedOk={savedOk}
        setSavedOk={setSavedOk}
      />
      <Footer />
    </div>
  );
}

function AdminInner(props: {
  tab: 'stats' | 'users' | 'projects' | 'settings';
  setTab: (t: 'stats' | 'users' | 'projects' | 'settings') => void;
  stats: Stats | null;
  setStats: (s: Stats) => void;
  users: Row[];
  setUsers: (u: Row[]) => void;
  projects: Row[];
  setProjects: (p: Row[]) => void;
  loading: boolean;
  setLoading: (b: boolean) => void;
  error: string;
  setError: (e: string) => void;
  lang: string;
  t: (k: string) => string;
  platformName: string;
  setPlatformName: (s: string) => void;
  platformDesc: string;
  setPlatformDesc: (s: string) => void;
  allowSignup: boolean;
  setAllowSignup: (b: boolean) => void;
  savedOk: boolean;
  setSavedOk: (b: boolean) => void;
}) {
  const {
    tab, setTab, stats, setStats, users, setUsers, projects, setProjects,
    loading, setLoading, error, setError, lang, t,
    platformName, setPlatformName, platformDesc, setPlatformDesc,
    allowSignup, setAllowSignup, savedOk, setSavedOk,
  } = props;

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    setLoaded(true);
    (async () => {
      setLoading(true);
      const [u, p, a, d, usersRes, projectsRes] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('projects').select('id', { count: 'exact', head: true }),
        supabase.from('analyses').select('id', { count: 'exact', head: true }),
        supabase.from('designs').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id, full_name, role, created_at').order('created_at', { ascending: false }).limit(50),
        supabase.from('projects').select('id, name, building_type, floors, status, is_demo, created_at').order('created_at', { ascending: false }).limit(50),
      ]);
      setStats({ users: u.count ?? 0, projects: p.count ?? 0, analyses: a.count ?? 0, designs: d.count ?? 0 });
      setUsers(usersRes.data ?? []);
      setProjects(projectsRes.data ?? []);
      if ([u, p, a, d, usersRes, projectsRes].some((r) => r.error)) setError(t('error_generic'));
      setLoading(false);
    })();
  }, [loaded, setStats, setUsers, setProjects, setLoading, setError, t]);

  const tabs = [
    { key: 'stats' as const, label: t('admin_stats'), icon: FlaskConical },
    { key: 'users' as const, label: t('admin_users'), icon: Users },
    { key: 'projects' as const, label: t('admin_projects'), icon: FolderKanban },
    { key: 'settings' as const, label: t('admin_settings'), icon: Settings },
  ];

  const statCards = [
    { label: t('total_users'), value: stats?.users ?? 0, icon: Users },
    { label: t('total_projects'), value: stats?.projects ?? 0, icon: FolderKanban },
    { label: t('total_analyses'), value: stats?.analyses ?? 0, icon: BrainCircuit },
    { label: t('total_designs'), value: stats?.designs ?? 0, icon: Wand2 },
  ];

  return (
    <div className="section-pad py-10">
      <h1 className="text-3xl font-bold text-white">{t('admin_title')}</h1>

      <div className="glass mt-6 flex gap-1 overflow-x-auto rounded-2xl p-1.5">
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
      {loading && <div className="flex justify-center py-20"><Spinner className="h-8 w-8" /></div>}

      {!loading && tab === 'stats' && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((s) => (
            <div key={s.label} className="glass card-hover rounded-2xl p-6">
              <s.icon className="h-6 w-6 text-sky-400" />
              <p className="mt-4 text-3xl font-extrabold text-white">{s.value}</p>
              <p className="mt-1 text-sm text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {!loading && tab === 'users' && (
        <div className="glass mt-8 overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-start text-xs uppercase text-slate-500">
                <th className="px-6 py-4 text-start">{t('email')}</th>
                <th className="px-6 py-4 text-start">{t('full_name')}</th>
                <th className="px-6 py-4 text-start">{t('profile')}</th>
                <th className="px-6 py-4 text-start">{t('member_since')}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={String(u.id)} className="border-b border-white/5">
                  <td className="px-6 py-3.5 text-slate-300" dir="ltr">{String(u.id).slice(0, 8)}…</td>
                  <td className="px-6 py-3.5 text-white">{String(u.full_name ?? '—')}</td>
                  <td className="px-6 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-xs ${u.role === 'admin' ? 'bg-sky-500/15 text-sky-300' : 'bg-white/5 text-slate-300'}`}>
                      {String(u.role)}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-400">{new Date(String(u.created_at)).toLocaleDateString(lang === 'ar' ? 'ar' : 'en')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="px-6 py-4 text-xs text-slate-500">{t('admin_note_users')}</p>
        </div>
      )}

      {!loading && tab === 'projects' && (
        <div className="glass mt-8 overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-slate-500">
                <th className="px-6 py-4 text-start">{t('project_name')}</th>
                <th className="px-6 py-4 text-start">{t('building_type')}</th>
                <th className="px-6 py-4 text-start">{t('floors')}</th>
                <th className="px-6 py-4 text-start">{t('score')}</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={String(p.id)} className="border-b border-white/5">
                  <td className="px-6 py-3.5 text-white">
                    {String(p.name)} {p.is_demo ? <span className="ms-2 rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] text-amber-300">{t('demo_badge')}</span> : null}
                  </td>
                  <td className="px-6 py-3.5 text-slate-300">{String(p.building_type ?? '—')}</td>
                  <td className="px-6 py-3.5 text-slate-300">{String(p.floors)}</td>
                  <td className="px-6 py-3.5 text-slate-300">{t(`status_${String(p.status)}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'settings' && (
        <div className="glass mt-8 max-w-xl rounded-2xl p-6">
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="setname">{t('platform_name')}</label>
              <input id="setname" className="input" value={platformName} onChange={(e) => setPlatformName(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="setdesc">{t('platform_desc_en')}</label>
              <textarea id="setdesc" className="input min-h-20" value={platformDesc} onChange={(e) => setPlatformDesc(e.target.value)} />
            </div>
            <label className="flex items-center gap-3 text-sm text-slate-300">
              <input type="checkbox" checked={allowSignup} onChange={(e) => setAllowSignup(e.target.checked)} className="h-4 w-4 rounded accent-sky-500" />
              {t('allow_signup')}
            </label>
            <button
              className="btn-primary"
              onClick={() => {
                setSavedOk(true);
                setTimeout(() => setSavedOk(false), 2000);
              }}
            >
              {savedOk ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {savedOk ? t('saved') : t('save_settings')}
            </button>
            <p className="text-xs text-slate-500">{t('settings_note')}</p>
          </div>
        </div>
      )}
    </div>
  );
}

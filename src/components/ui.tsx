import { useState, type ReactNode } from 'react';
import { Loader2, AlertCircle, Building2, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export function Spinner({ className = '' }: { className?: string }) {
  return <Loader2 className={`h-5 w-5 animate-spin text-sky-400 ${className}`} />;
}

export function FullPageLoader() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950">
      <div className="flex flex-col items-center gap-3">
        <Spinner className="h-8 w-8" />
        <p className="text-sm text-slate-400">{t('loading')}</p>
      </div>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function InfoBanner({ message, icon }: { message: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
      {icon ?? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
      <span>{message}</span>
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-strong relative w-full max-w-lg rounded-2xl p-6 animate-fade-up max-h-[90vh] overflow-y-auto">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="close">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/30">
        <Building2 className="h-5 w-5 text-white" />
      </div>
      {!compact && (
        <span className="text-xl font-extrabold tracking-tight text-white">
          Arch<span className="text-sky-400">AI</span>
        </span>
      )}
    </div>
  );
}

export function ScoreRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const color = clamped >= 75 ? '#34d399' : clamped >= 50 ? '#fbbf24' : '#f87171';
  return (
    <div
      className="relative flex h-14 w-14 items-center justify-center rounded-full"
      style={{ background: `conic-gradient(${color} ${clamped * 3.6}deg, rgba(255,255,255,0.08) 0deg)` }}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-white">
        {clamped}
      </div>
    </div>
  );
}

export function ProgressSteps({ step, labels }: { step: number; labels: string[] }) {
  return (
    <div className="flex items-center gap-2">
      {labels.map((label, i) => (
        <div key={label} className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
              i < step ? 'bg-sky-500 text-white' : i === step ? 'bg-sky-500/20 text-sky-300 ring-2 ring-sky-500/50' : 'bg-white/5 text-slate-500'
            }`}
          >
            {i + 1}
          </div>
          <span className={`hidden text-xs sm:inline ${i <= step ? 'text-slate-200' : 'text-slate-500'}`}>{label}</span>
          {i < labels.length - 1 && <div className={`h-px w-6 sm:w-10 ${i < step ? 'bg-sky-500' : 'bg-white/10'}`} />}
        </div>
      ))}
    </div>
  );
}

export function CopyButton({ text }: { text: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="btn-ghost !px-3 !py-1.5 text-xs"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? '✓' : t('save_changes')}
    </button>
  );
}

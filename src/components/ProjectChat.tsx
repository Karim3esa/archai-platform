import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { aiChat, AiNotConfiguredError } from '@/lib/ai';
import type { ChatMessage } from '@/lib/types';
import { Spinner, ErrorBanner } from '@/components/ui';

export default function ProjectChat({ projectId }: { projectId: string }) {
  const { t, lang } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: true });
      setMessages(data ?? []);
    })();
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setError('');
    setBusy(true);

    const { data: { user } } = await supabase.auth.getUser();
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      project_id: projectId,
      user_id: user?.id ?? '',
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((m) => [...m, userMsg]);

    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const { reply } = await aiChat(projectId, lang, text, history);
      const aiMsg: ChatMessage = {
        id: crypto.randomUUID(),
        project_id: projectId,
        user_id: user?.id ?? '',
        role: 'assistant',
        content: reply,
        created_at: new Date().toISOString(),
      };
      setMessages((m) => [...m, aiMsg]);
      // persist both messages
      await supabase.from('chat_messages').insert([
        { project_id: projectId, role: 'user', content: text },
        { project_id: projectId, role: 'assistant', content: reply },
      ]);
    } catch (e) {
      if (e instanceof AiNotConfiguredError) setNotConfigured(true);
      else setError(t('ai_error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-[520px] flex-col">
      {notConfigured && <div className="mb-3"><ErrorBanner message={t('ai_unconfigured')} /></div>}
      {error && <div className="mb-3"><ErrorBanner message={error} /></div>}

      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.02] p-4">
        {messages.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">{t('chat_welcome')}</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'rounded-ee-sm bg-sky-600/80 text-white'
                  : 'rounded-es-sm border border-white/10 bg-white/[0.06] text-slate-200'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-es-sm border border-white/10 bg-white/[0.06] px-4 py-3">
              <Spinner />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="mt-3 flex gap-2">
        <input
          className="input flex-1"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
          placeholder={t('chat_placeholder')}
          disabled={busy}
        />
        <button className="btn-primary !px-4" onClick={send} disabled={busy || !input.trim()} aria-label={t('chat_send')}>
          <Send className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}

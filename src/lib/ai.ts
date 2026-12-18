import { supabase } from './supabase';
import type { Analysis, ProjectFile } from './types';

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai`;

export class AiNotConfiguredError extends Error {
  constructor() {
    super('AI provider key not configured');
    this.name = 'AiNotConfiguredError';
  }
}

async function callAi(payload: Record<string, unknown>): Promise<any> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not signed in');
  const res = await fetch(FN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (res.status === 501 || body?.configured === false) throw new AiNotConfiguredError();
      if (body?.error) msg = body.error;
    } catch (e) {
      if (e instanceof AiNotConfiguredError) throw e;
    }
    throw new Error(msg);
  }
  const body = await res.json();
  if (body?.configured === false) throw new AiNotConfiguredError();
  return body;
}

export interface AnalysisResponse {
  summary: string;
  result: Analysis['result'];
}

/** Convert a stored project file to a base64 inline image for vision analysis. */
async function fileToInlineImage(
  file: ProjectFile,
  getViewUrl: (p: string) => Promise<string | null>,
): Promise<{ mime_type: string; data: string } | null> {
  if (!file.file_type?.startsWith('image/')) return null;
  try {
    const url = await getViewUrl(file.storage_path);
    if (!url) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    let binary = '';
    const bytes = new Uint8Array(buf);
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return { mime_type: file.file_type, data: btoa(binary) };
  } catch {
    return null;
  }
}

export const aiAnalyze = async (
  projectId: string,
  lang: string,
  fileNames: string[],
  imageFiles: ProjectFile[],
  getViewUrl: (p: string) => Promise<string | null>,
): Promise<AnalysisResponse> => {
  const images = (await Promise.all(imageFiles.slice(0, 4).map((f) => fileToInlineImage(f, getViewUrl)))).filter(
    (x): x is { mime_type: string; data: string } => x !== null,
  );
  return callAi({ action: 'analyze', projectId, lang, fileNames, images });
};

export const aiGenerate = (projectId: string, lang: string, style: string, prompt: string) =>
  callAi({ action: 'generate', projectId, lang, style, prompt }) as Promise<{ concept: Record<string, unknown> }>;

export const aiStructural = (projectId: string, lang: string) =>
  callAi({ action: 'structural', projectId, lang }) as Promise<{ result: Record<string, unknown> }>;

export const aiChat = (projectId: string | null, lang: string, message: string, history: Array<{ role: 'user' | 'assistant'; content: string }>) =>
  callAi({ action: 'chat', projectId, lang, message, history }) as Promise<{ reply: string }>;

export const isAiConfigured = async (): Promise<boolean> => {
  try {
    await callAi({ action: 'chat', projectId: null, lang: 'en', message: 'ping', history: [] });
    return true;
  } catch (e) {
    return !(e instanceof AiNotConfiguredError);
  }
};

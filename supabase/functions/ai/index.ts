// deno-lint-ignore-file no-explicit-any
import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

// Google Gemini API — key stays server-side only, never exposed to the frontend.
// gemini-2.0-flash / gemini-2.5-flash return 404 for new projects (deprecated).
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') ?? '';
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'] as const;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

const STRUCTURAL_DISCLAIMER_EN =
  'These are educational observations only, NOT structural calculations or safety assessments. Any structural design must be validated with specialized structural engineering software and reviewed by a licensed structural engineer.';
const STRUCTURAL_DISCLAIMER_AR =
  'هذه ملاحظات تعليمية فقط، وليست حسابات إنشائية أو إقرارات سلامة. أي تصميم إنشائي يجب التحقق منه عبر برامج الهندسة الإنشائية المتخصصة ومراجعته من قبل مهندس إنشائي مرخص.';

function buildSystemPrompt(task: string, lang: string, project: any): string {
  const langRule = lang === 'ar'
    ? 'Respond in Arabic (Modern Standard Arabic). Use clear professional architectural terminology.'
    : 'Respond in English. Use clear professional architectural terminology.';
  const projectCtx = project
    ? `Project context — name: ${project.name}; type: ${project.building_type}; style: ${project.style}; dimensions: ${project.width_m}m x ${project.length_m}m x ${project.height_m}m; floors: ${project.floors}; goals: ${project.description ?? 'n/a'}.`
    : 'No specific project context; answer generally.';
  return `You are ArchAI, a professional architectural design assistant for architects, engineers and building owners. ${langRule}

${projectCtx}

IMPORTANT: You provide architectural design guidance, spatial analysis, and aesthetic recommendations only. NEVER perform structural calculations, never claim structural safety, and never certify load capacities. For structural topics, give only educational/conceptual explanations and always recommend validation by a licensed structural engineer.

TASK: ${task}`;
}

interface GeminiPart {
  text?: string;
  inline_data?: { mime_type: string; data: string };
}

// Gemini call. parts may include text and inline_data images (base64, no prefix).
// Tries each model in order until one responds — first is the primary, rest are fallbacks.
async function callGemini(
  system: string,
  parts: GeminiPart[],
  maxOutputTokens = 3000,
  history: GeminiPart[][] = [],
  structured?: { response_mime_type: 'application/json' },
): Promise<string> {
  const payload = JSON.stringify({
    system_instruction: { parts: [{ text: system }] },
    contents: [...history, { role: 'user', parts }],
    generationConfig: {
      maxOutputTokens,
      temperature: 0.6,
      ...(structured ? structured : {}),
    },
  });

  let lastError = 'no model attempted';
  for (const model of GEMINI_MODELS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      },
    );
    if (!res.ok) {
      const body = await res.text();
      lastError = `Gemini API error ${res.status} (${model}): ${body.slice(0, 400)}`;
      // 404 = model unavailable for this key; try the next model. Other errors (401/429/5xx) surface immediately.
      if (res.status === 404) continue;
      throw new Error(lastError);
    }
    const data = await res.json();
    const cand = data?.candidates?.[0];
    const text = (cand?.content?.parts ?? [])
      .filter((p: any) => typeof p?.text === 'string')
      .map((p: any) => p.text)
      .join('\n')
      .trim();
    if (!text) {
      const reason = cand?.finishReason ?? data?.promptFeedback?.blockReason ?? 'empty response';
      throw new Error(`Gemini returned no text (${reason})`);
    }
    return text;
  }
  throw new Error(lastError);
}

function extractJson(text: string): any {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fence ? fence[1] : text;
  const start = raw.search(/[[{]/);
  if (start === -1) throw new Error('No JSON found in model response');
  return JSON.parse(raw.slice(start));
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 200, headers: corsHeaders });

  try {
    // Auth: verify the caller's JWT with Supabase
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace('Bearer ', '');
    if (!token) return json({ error: 'Missing authorization' }, 401);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('ANON_KEY') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userData } = await supabase.auth.getUser(token);
    const user = userData?.user;
    if (!user) return json({ error: 'Unauthorized' }, 401);

    const body = await req.json();
    const action = body?.action as string;
    const lang = (body?.lang as string) === 'en' ? 'en' : 'ar';
    const projectId = body?.projectId as string | undefined;

    // Load project context when provided (RLS still applies via user JWT)
    let project: any = null;
    if (projectId) {
      const { data } = await supabase.from('projects').select('*').eq('id', projectId).maybeSingle();
      project = data;
    }

    if (!GEMINI_API_KEY) {
      return json({ configured: false, error: 'GEMINI_API_KEY is not configured. This feature requires an AI provider key.' }, 501);
    }

    // Uploaded images sent by the client as {mime_type, data(base64)} for vision analysis
    const images: Array<{ mime_type: string; data: string }> = Array.isArray(body?.images)
      ? body.images.slice(0, 4).filter((i: any) => i?.mime_type && i?.data)
      : [];

    // ══════════ ANALYZE ══════════
    if (action === 'analyze') {
      const fileNames: string[] = body?.fileNames ?? [];
      const prompt = `Analyze this architectural project${images.length ? ' and the attached sketch/floor-plan image(s)' : ''}. Base observations on the project data provided${fileNames.length ? ` and the uploaded files (${fileNames.join(', ')})` : ''}. Ground every point in the specific dimensions, floors, type and goals${images.length ? ', and read the attached image(s) directly: describe what you actually see (plan layout, rooms, facades, windows) and base the analysis on it' : ''}.

Return ONLY a JSON object (no prose) with this exact shape:
{
  "summary": string,             // 2-3 sentence overall assessment
  "strengths": {                 // what already works well
    "en": string[3],
    "ar": string[3]
  },
  "weaknesses": {                // problems and risks
    "en": string[3],
    "ar": string[3]
  },
  "improvements": [              // prioritized best improvements, most impactful first
    { "priority": number, "text_en": string, "text_ar": string }
  ],
  "cards": [                     // detailed category cards
    {
      "category": string,        // one of: layout, rooms, space, facade, openings, lighting, ventilation, consistency
      "title_en": string,
      "title_ar": string,
      "score": number,           // 0-100 quality assessment
      "observations_en": string[3],
      "observations_ar": string[3],
      "recommendations_en": string[3],
      "recommendations_ar": string[3]
    }
  ],
  "structuralNotes": { "en": string[3], "ar": string[3] }  // educational preliminary observations only
}
Categories to cover: building layout, room distribution, space optimization, facade appearance, windows and doors, natural lighting, ventilation, architectural consistency. Order "improvements" from highest to lowest impact. Never provide structural calculations or safety claims.`;

      const parts: GeminiPart[] = [{ text: prompt }];
      for (const img of images) parts.push({ inline_data: { mime_type: img.mime_type, data: img.data } });
      const system = buildSystemPrompt('PROJECT ANALYSIS returning structured JSON only.', lang, project);

      // Structured output: ask Gemini to enforce JSON, validate, retry once on parse failure.
      let parsed: any = null;
      let lastText = '';
      for (let attempt = 0; attempt < 2 && !parsed; attempt++) {
        const text = await callGemini(
          system,
          parts,
          8192,
          [],
          attempt === 0 ? { response_mime_type: 'application/json' } : undefined,
        );
        lastText = text;
        try {
          const candidate = extractJson(text);
          // validate required shape before accepting
          if (candidate && typeof candidate === 'object' && Array.isArray(candidate.cards) && candidate.cards.length > 0) {
            parsed = candidate;
          }
        } catch {
          // fall through to retry
        }
      }

      if (!parsed) {
        // Model would not produce valid JSON — return raw text so nothing is faked or lost.
        return json({ configured: true, summary: lastText, result: null });
      }
      parsed.structuralNotes = {
        ...(parsed.structuralNotes ?? {}),
        disclaimer_en: STRUCTURAL_DISCLAIMER_EN,
        disclaimer_ar: STRUCTURAL_DISCLAIMER_AR,
      };
      return json({ configured: true, summary: parsed.summary ?? '', result: parsed });
    }

    // ══════════ GENERATE (design concept) ══════════
    if (action === 'generate') {
      const style = body?.style ?? 'modern';
      const userPrompt = body?.prompt ?? '';
      const prompt = `Generate an alternative architectural concept for this project in a ${style} style. Return ONLY JSON:
{
  "title_en": string,
  "title_ar": string,
  "description_en": string,   // 3-4 sentence concept description
  "description_ar": string,
  "keyFeatures_en": string[4],
  "keyFeatures_ar": string[4],
  "imagePrompt": string       // a vivid text-to-image prompt for this concept (English), mentioning "${style}" architecture, materials, form, lighting
}
${userPrompt ? `User's requested direction: ${userPrompt}` : ''}`;
      const text = await callGemini(buildSystemPrompt('DESIGN CONCEPT GENERATION returning JSON only.', lang, project), [{ text: prompt }], 2500);
      try {
        return json({ configured: true, concept: extractJson(text) });
      } catch {
        return json({ configured: true, concept: { description_en: text, description_ar: text } });
      }
    }

    // ══════════ STRUCTURAL ══════════
    if (action === 'structural') {
      const prompt = `Give a preliminary educational structural review. Return ONLY JSON:
{
  "concepts": { "en": string[3], "ar": string[3] },      // key concepts relevant to this building (columns, beams, foundations)
  "observations": { "en": string[4], "ar": string[4] },  // preliminary observations about this specific project — spacing sanity, typical grid considerations, material notes. EDUCATIONAL ONLY.
  "concerns": { "en": string[2], "ar": string[2] }       // potential engineering concerns to raise with a structural engineer
}
Never provide calculations, member sizes as final designs, or safety claims.`;
      const text = await callGemini(buildSystemPrompt('PRELIMINARY STRUCTURAL EDUCATION returning JSON only.', lang, project), [{ text: prompt }], 2500);
      try {
        const parsed = extractJson(text);
        parsed.disclaimer = { en: STRUCTURAL_DISCLAIMER_EN, ar: STRUCTURAL_DISCLAIMER_AR };
        return json({ configured: true, result: parsed });
      } catch {
        return json({ configured: true, result: { raw: text, disclaimer: { en: STRUCTURAL_DISCLAIMER_EN, ar: STRUCTURAL_DISCLAIMER_AR } } });
      }
    }

    // ══════════ CHAT ══════════
    if (action === 'chat') {
      const history: Array<{ role: 'user' | 'assistant'; content: string }> = body?.history ?? [];
      const contents: GeminiPart[][] = history.slice(-16).map((m) => [
        { text: m.content },
      ]);
      const reply = await callGemini(
        buildSystemPrompt('CONVERSATIONAL ASSISTANT. Answer helpfully, referencing the project context when relevant.', lang, project),
        [{ text: body?.message ?? '' }],
        2000,
        contents,
      );
      return json({ configured: true, reply });
    }

    return json({ error: 'Unknown action' }, 400);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Internal error' }, 500);
  }
});

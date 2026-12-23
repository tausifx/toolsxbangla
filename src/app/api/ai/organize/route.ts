import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const ALLOWED_CATS = ['AI Tools', 'Cyber Security', 'Tech Tips', 'Free Tools', 'কোর্স গাইড', 'অন্যান্য'];

const FALLBACK_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'qwen/qwen3-32b',
];

function cleanSrtText(raw: string): string {
  return raw
    .replace(/^\d+\s*$/gm, '')
    .replace(/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}.*$/gm, '')
    .replace(/\n{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractUrls(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s,)"'<>]+/gi) || [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of matches) {
    const cleaned = raw.replace(/[.,;!?]+$/, '');
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(cleaned);
    }
  }
  return out;
}

function labelFromUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    const parts = host.split('.');
    const name = parts[0] || host;
    return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    return url;
  }
}

async function verifySuperadminRequest(req: NextRequest): Promise<boolean> {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return false;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
  if (!supabaseUrl || !supabaseKey) return false;

  const client = createClient(supabaseUrl, supabaseKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });

  const { data: userData, error } = await client.auth.getUser(token);
  if (error || !userData.user) return false;

  const user = userData.user;
  const metaRole = user.app_metadata?.role || user.user_metadata?.role;
  if (metaRole === 'superadmin') return true;

  const envAdmins = (process.env.NEXT_PUBLIC_SUPERADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (user.email && envAdmins.includes(user.email.toLowerCase())) return true;

  if (user.email) {
    const { data: adminRow } = await client
      .from('admin_users')
      .select('role')
      .eq('email', user.email.toLowerCase())
      .maybeSingle();
    if (adminRow?.role === 'superadmin') return true;
  }

  return false;
}

async function callGroqWithModel(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string
) {
  return fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.25,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
}

export async function POST(req: NextRequest) {
  const isAuthorized = await verifySuperadminRequest(req);
  if (!isAuthorized) {
    return NextResponse.json(
      { error: 'অনুমোদিত নয়। শুধুমাত্র সুপার-অ্যাডমিন এই ফিচারটি ব্যবহার করতে পারবেন।' },
      { status: 401 }
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'GROQ_API_KEY সেট করা নেই। আপনার .env.local ফাইলে GROQ_API_KEY যোগ করে সার্ভার রিস্টার্ট করুন।',
      },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const rawVoiceover = String(body.voiceoverText || '').slice(0, 20000).trim();
    const voiceoverText = cleanSrtText(rawVoiceover).slice(0, 12000);
    const linksText = String(body.linksText || '').slice(0, 6000).trim();
    const kind = String(body.kind || 'resources');

    if (!voiceoverText && !linksText) {
      return NextResponse.json(
        { error: 'অনুগ্রহ করে ভিডিওর ভয়েসওভার টেক্সট অথবা লিংক দিন।' },
        { status: 400 }
      );
    }

    const inputUrls = extractUrls(`${linksText}\n${rawVoiceover}`);
    const preferredModel = process.env.GROQ_MODEL?.trim();
    const modelsToTry = preferredModel
      ? [preferredModel, ...FALLBACK_MODELS.filter((m) => m !== preferredModel)]
      : FALLBACK_MODELS;

    const systemPrompt = `You are the content organizer AI for "Tools-X Bangla", a Bengali-first AI tools, cybersecurity, and practical tech learning hub for non-tech beginners.
Your job is to take raw video voiceover text and/or website URLs, and organize them into a super clear, beginner-friendly Bengali ${kind} entry.

Return ONLY a valid JSON object with these exact keys:
{
  "title": "Catchy, clear Bengali title (keep recognizable English tech names in Latin script)",
  "slug": "lowercase-english-kebab-case-slug-max-60-chars",
  "category": "One of: AI Tools | Cyber Security | Tech Tips | Free Tools | কোর্স গাইড | অন্যান্য",
  "coverTitle": "Short 2-4 word cover headline",
  "coverSub": "Short 1-line Bengali subtitle for the cover card",
  "desc": "Clear 1-2 sentence Bengali summary",
  "tags": "comma, separated, lowercase, keywords",
  "content": "Clean Bengali Markdown guide using ## headings (e.g. ## শুরু করার আগে, ## কীভাবে ব্যবহার করবেন, ## টিপস), - bullet points, and 1. numbered steps. Whenever there is an AI prompt or text for the user to copy, wrap it inside [prompt]...[/prompt] blocks on its own lines. DO NOT wrap everything in raw **asterisks**.",
  "links": [
    {
      "label": "Clean Tool/Website Name (e.g. Cleanup.pictures, NotebookLM)",
      "url": "https://exact-url-from-input",
      "desc": "1 short, crystal-clear Bengali sentence explaining what this website does and how it helps a beginner"
    }
  ],
  "videoUrl": "If a YouTube/Facebook/TikTok/Instagram video URL was provided, put the main one here, else empty string",
  "fileUrl": "If a direct PDF/download URL was provided, put it here, else empty string"
}

CRITICAL RULES:
- Include EVERY SINGLE one of the ${inputUrls.length} URLs in the "links" array! Do NOT skip or merge URLs.
- Give each link a friendly "label" and a clear Bengali "desc" based on the voiceover so a non-tech user immediately understands what each website does.
- Keep "category" strictly one of the 6 allowed categories.`;

    const userPrompt = `Content Type: ${kind}
Total URLs provided (${inputUrls.length}):
${inputUrls.map((u, i) => `${i + 1}. ${u}`).join('\n') || '(None)'}

Voiceover / Formatted Message:
${voiceoverText || '(Not provided)'}`;

    let groqRes: Response | null = null;
    let lastErrorMsg = '';

    for (const model of modelsToTry) {
      const res = await callGroqWithModel(apiKey, model, systemPrompt, userPrompt);
      if (res.ok) {
        groqRes = res;
        break;
      }
      const errBody = await res.json().catch(() => ({}));
      lastErrorMsg = errBody?.error?.message || `HTTP ${res.status}`;
      if (res.status !== 404 && res.status !== 400) {
        return NextResponse.json(
          { error: `Groq API ত্রুটি (${res.status}): ${lastErrorMsg}` },
          { status: 502 }
        );
      }
    }

    if (!groqRes) {
      return NextResponse.json(
        { error: `Groq API ত্রুটি: ${lastErrorMsg || 'কোনো মডেল পাওয়া যায়নি।'}` },
        { status: 502 }
      );
    }

    const data = await groqRes.json();
    const rawContent = data?.choices?.[0]?.message?.content;
    if (!rawContent) {
      return NextResponse.json(
        { error: 'Groq থেকে কোনো উত্তর পাওয়া যায়নি।' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawContent);
    const category = ALLOWED_CATS.includes(parsed.category) ? parsed.category : 'AI Tools';
    const isSafeUrl = (u: string) => /^https?:\/\//i.test(u);

    const aiLinks: { label: string; url: string; desc: string }[] = Array.isArray(parsed.links)
      ? parsed.links
          .filter((l: unknown) => l && typeof l === 'object' && 'url' in l)
          .map((l: { label?: string; url?: string; desc?: string }) => ({
            label: String(l.label || '').trim(),
            url: String(l.url || '').trim(),
            desc: String(l.desc || '').trim(),
          }))
          .filter((l: { url: string }) => isSafeUrl(l.url))
      : [];

    // Ensure every single URL from inputUrls is preserved even if the LLM truncated
    const normalizeUrl = (u: string) => u.replace(/\/+$/, '').toLowerCase();
    const aiByNorm = new Map(aiLinks.map((l) => [normalizeUrl(l.url), l]));
    const mergedLinks = inputUrls.map((u) => {
      const found = aiByNorm.get(normalizeUrl(u));
      return {
        label: found?.label || labelFromUrl(u),
        url: found?.url || u,
        desc: found?.desc || 'বিস্তারিত দেখতে ওয়েবসাইটটি ভিজিট করুন।',
      };
    });
    for (const l of aiLinks) {
      if (!inputUrls.some((u) => normalizeUrl(u) === normalizeUrl(l.url))) {
        mergedLinks.push({
          label: l.label || labelFromUrl(l.url),
          url: l.url,
          desc: l.desc || 'বিস্তারিত দেখতে ওয়েবসাইটটি ভিজিট করুন।',
        });
      }
    }

    return NextResponse.json({
      title: String(parsed.title || '').trim(),
      slug: String(parsed.slug || '').trim(),
      category,
      coverTitle: String(parsed.coverTitle || '').trim(),
      coverSub: String(parsed.coverSub || '').trim(),
      desc: String(parsed.desc || '').trim(),
      tags: String(parsed.tags || '').trim(),
      content: String(parsed.content || '').trim(),
      links: mergedLinks,
      videoUrl: isSafeUrl(String(parsed.videoUrl || '').trim())
        ? String(parsed.videoUrl).trim()
        : '',
      fileUrl: isSafeUrl(String(parsed.fileUrl || '').trim())
        ? String(parsed.fileUrl).trim()
        : '',
    });
  } catch {
    return NextResponse.json({ error: 'সার্ভার ত্রুটি ঘটেছে।' }, { status: 500 });
  }
}

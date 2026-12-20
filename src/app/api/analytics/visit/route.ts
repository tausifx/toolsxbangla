import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get('cf-connecting-ip');
  if (cfIp) return cfIp.trim();
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '127.0.0.1';
}

function isPrivateIp(ip: string): boolean {
  return (
    !ip ||
    ip === '127.0.0.1' ||
    ip === '::1' ||
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    ip.startsWith('172.16.') ||
    ip.startsWith('fc') ||
    ip.startsWith('fd')
  );
}

function parseUserAgent(ua: string) {
  const s = ua.toLowerCase();
  const device = /ipad|tablet/.test(s)
    ? 'Tablet'
    : /mobile|android|iphone|ipod/.test(s)
    ? 'Mobile'
    : 'Desktop';

  const os = s.includes('android')
    ? 'Android'
    : s.includes('iphone') || s.includes('ipad')
    ? 'iOS'
    : s.includes('windows')
    ? 'Windows'
    : s.includes('mac os') || s.includes('macintosh')
    ? 'macOS'
    : s.includes('linux')
    ? 'Linux'
    : 'Other';

  const browser = s.includes('edg/')
    ? 'Edge'
    : s.includes('chrome/') && !s.includes('edg/')
    ? 'Chrome'
    : s.includes('safari/') && !s.includes('chrome/')
    ? 'Safari'
    : s.includes('firefox/')
    ? 'Firefox'
    : 'Other';

  return { device, os, browser };
}

async function verifySuperadmin(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
  if (!supabaseUrl || !supabaseKey) return null;

  const client = createClient(supabaseUrl, supabaseKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });

  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return null;

  const u = data.user;
  const metaRole = u.app_metadata?.role || u.user_metadata?.role;
  const envAdmins = (process.env.NEXT_PUBLIC_SUPERADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (metaRole === 'superadmin' || (u.email && envAdmins.includes(u.email.toLowerCase()))) {
    return client;
  }

  if (u.email) {
    const { data: row } = await client
      .from('admin_users')
      .select('role')
      .eq('email', u.email.toLowerCase())
      .maybeSingle();
    if (row?.role === 'superadmin') return client;
  }
  return null;
}

export async function POST(req: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ ok: true });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const path = String(body.path || '/').slice(0, 200);
    const referrer = String(body.referrer || '').slice(0, 300);

    // Never track admin page visits
    if (path.startsWith('/admin')) {
      return NextResponse.json({ ok: true });
    }

    const ip = getClientIp(req);
    const ua = req.headers.get('user-agent') || '';
    const { device, os, browser } = parseUserAgent(ua);

    // Zero-latency CDN geo headers (Vercel / Cloudflare)
    let country =
      req.headers.get('x-vercel-ip-country') ||
      req.headers.get('cf-ipcountry') ||
      '';
    let city =
      req.headers.get('x-vercel-ip-city') ||
      req.headers.get('cf-ipcity') ||
      '';
    let region =
      req.headers.get('x-vercel-ip-country-region') ||
      req.headers.get('cf-region') ||
      '';

    if (city) {
      try {
        city = decodeURIComponent(city);
      } catch {
        // keep raw
      }
    }

    // Fallback Geo-IP lookup only if CDN headers are absent and IP is public
    if (!country && !isPrivateIp(ip)) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 700);
        const geoRes = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (geoRes.ok) {
          const geo = await geoRes.json();
          if (geo.success !== false) {
            country = geo.country_code || geo.country || '';
            city = geo.city || '';
            region = geo.region || '';
          }
        }
      } catch {
        // Ignore timeout/network errors so analytics never fail
      }
    }

    if (!country) {
      country = isPrivateIp(ip) ? 'Localhost' : 'Unknown';
    }

    const client = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    await client.from('visitor_logs').insert({
      ip,
      country,
      city,
      region,
      device,
      browser,
      os,
      path,
      referrer,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}

export async function GET(req: NextRequest) {
  const client = await verifySuperadmin(req);
  if (!client) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await client
    .from('visitor_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ logs: [] });
  }
  return NextResponse.json({ logs: data || [] });
}

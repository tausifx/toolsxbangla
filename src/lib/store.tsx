'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  SEEDS,
  VIDEO_SEEDS,
  COMMENT_SEEDS,
  ENROLLMENT_SEEDS,
  MESSAGE_SEEDS,
  slugify,
} from './seed-data';
import { Comment, Enrollment, Item, Kind, Message, PromoCode, VideoItem } from './types';

type Lang = 'bn' | 'en';
type SupabaseStatus = 'checking' | 'connected' | 'fallback';

interface StoreContextValue {
  items: Record<Kind, Item[]>;
  videos: VideoItem[];
  comments: Comment[];
  enrollments: Enrollment[];
  messages: Message[];
  promoCodes: PromoCode[];
  loading: boolean;
  supabaseStatus: SupabaseStatus;
  isSuperadmin: boolean;
  accessToken: string;
  currentUserEmail: string;
  userEnrollments: Enrollment[];
  signOutUser: () => Promise<void>;
  confirmEnrollment: (id: string, status: 'active' | 'pending' | 'rejected') => Promise<void>;
  savePromo: (promo: Omit<PromoCode, 'id' | 'uses' | 'created_at'>) => Promise<boolean>;
  togglePromo: (id: string, active: boolean) => Promise<void>;
  deletePromo: (id: string) => Promise<void>;
  lang: Lang;
  setLang: (l: Lang) => void;
  dark: boolean;
  toggleDark: () => void;
  toast: string;
  showToast: (msg: string) => void;
  unlockedIds: Set<string>;
  unlockItem: (id: string) => Promise<void>;
  reactedKeys: Set<string>;
  reactToItem: (kind: Kind, id: string, field: 'likes' | 'loves') => Promise<void>;
  incrementView: (kind: Kind, id: string) => Promise<void>;
  addComment: (targetType: string, targetId: string, name: string, text: string) => Promise<boolean>;
  addEnrollment: (payload: Omit<Enrollment, 'id' | 'created_at'>) => Promise<boolean>;
  addMessage: (payload: Omit<Message, 'id' | 'created_at'>) => Promise<boolean>;
  saveItem: (kind: Kind, item: Item, isNew: boolean) => Promise<boolean>;
  deleteItem: (kind: Kind, id: string) => Promise<boolean>;
  saveVideo: (video: VideoItem, isNew: boolean) => Promise<boolean>;
  deleteVideo: (id: string) => Promise<boolean>;
  deleteComment: (id: string) => Promise<void>;
  deleteEnrollment: (id: string) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LS_KEY = 'toolsx_bangla_state_v1';

function mapRowToItem(row: Record<string, unknown>): Item {
  return {
    id: String(row.id || ''),
    kind: (row.kind as Kind) || 'resources',
    slug: String(row.slug || ''),
    title: String(row.title || ''),
    category: String(row.category || 'AI Tools'),
    coverTitle: String(row.cover_title || ''),
    coverSub: String(row.cover_sub || ''),
    coverColor: String(row.cover_color || '#16130F'),
    coverImage: String(row.cover_image || ''),
    desc: String(row.desc || ''),
    content: String(row.content || ''),
    price: Number(row.price || 0),
    oldPrice: Number(row.old_price || 0),
    isFree: Boolean(row.is_free ?? true),
    showDownload: Boolean(row.show_download ?? false),
    fileUrl: String(row.file_url || ''),
    fileName: String(row.file_name || ''),
    videoUrl: String(row.video_url || ''),
    links: Array.isArray(row.links) ? row.links : [],
    facebookVideoUrl: String(row.facebook_video_url || ''),
    youtubeVideoUrl: String(row.youtube_video_url || ''),
    instagramVideoUrl: String(row.instagram_video_url || ''),
    tiktokVideoUrl: String(row.tiktok_video_url || ''),
    tags: String(row.tags || ''),
    duration: String(row.duration || ''),
    level: String(row.level || 'সবার জন্য'),
    features: Array.isArray(row.features) ? row.features : [],
    modules: Array.isArray(row.modules) ? row.modules : [],
    enrollUrl: String(row.enroll_url || ''),
    iconLetter: String(row.icon_letter || ''),
    published: Boolean(row.published ?? true),
    featured: Boolean(row.featured ?? false),
    views: Number(row.views || 0),
    downloads: Number(row.downloads || 0),
    likes: Number(row.likes || 0),
    loves: Number(row.loves || 0),
    createdAt: String(row.created_at || ''),
  };
}

function mapItemToRow(it: Item) {
  return {
    id: it.id,
    kind: it.kind,
    slug: it.slug || slugify(it.title) || it.id,
    title: it.title,
    category: it.category,
    cover_title: it.coverTitle,
    cover_sub: it.coverSub,
    cover_color: it.coverColor,
    cover_image: it.coverImage || '',
    desc: it.desc,
    content: it.content,
    price: it.price,
    old_price: it.oldPrice,
    is_free: it.price === 0 ? true : it.isFree,
    show_download: Boolean(it.showDownload ?? false),
    file_url: it.fileUrl,
    file_name: it.fileName,
    video_url: it.videoUrl,
    links: it.links,
    facebook_video_url: it.facebookVideoUrl,
    youtube_video_url: it.youtubeVideoUrl,
    instagram_video_url: it.instagramVideoUrl,
    tiktok_video_url: it.tiktokVideoUrl,
    tags: it.tags,
    duration: it.duration,
    level: it.level,
    features: it.features,
    modules: it.modules || [],
    enroll_url: it.enrollUrl,
    icon_letter: it.iconLetter,
    published: it.published,
    featured: it.featured,
    views: it.views,
    downloads: it.downloads,
    likes: it.likes,
    loves: it.loves,
  };
}

function mapRowToVideo(row: Record<string, unknown>): VideoItem {
  return {
    id: String(row.id || ''),
    slug: String(row.slug || ''),
    title: String(row.title || ''),
    desc: String(row.desc || ''),
    platform: String(row.platform || 'YouTube'),
    duration: String(row.duration || ''),
    url: String(row.url || ''),
    playlist: String(row.playlist || 'AI Tools'),
    coverColor: String(row.cover_color || '#16130F'),
    coverTitle: String(row.cover_title || ''),
    relatedResourceSlug: String(row.related_resource_slug || ''),
    views: Number(row.views || 0),
    published: Boolean(row.published ?? true),
    featured: Boolean(row.featured ?? false),
    createdAt: String(row.created_at || ''),
  };
}

function mapVideoToRow(v: VideoItem) {
  return {
    id: v.id,
    slug: v.slug || slugify(v.title) || v.id,
    title: v.title,
    desc: v.desc,
    platform: v.platform,
    duration: v.duration,
    url: v.url,
    playlist: v.playlist,
    cover_color: v.coverColor,
    cover_title: v.coverTitle,
    related_resource_slug: v.relatedResourceSlug || '',
    views: v.views,
    published: v.published,
    featured: v.featured,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Record<Kind, Item[]>>(SEEDS);
  const [videos, setVideos] = useState<VideoItem[]>(VIDEO_SEEDS);
  const [comments, setComments] = useState<Comment[]>(COMMENT_SEEDS);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([
    {
      id: 'seed-p1',
      code: 'TOOLS20',
      discountType: 'percent',
      discountValue: 20,
      active: true,
      uses: 0,
      maxUses: 0,
      created_at: new Date().toISOString(),
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [supabaseStatus, setSupabaseStatus] = useState<SupabaseStatus>('checking');
  const [isSuperadmin, setIsSuperadmin] = useState(false);
  const [accessToken, setAccessToken] = useState('');
  const [currentUserEmail, setCurrentUserEmail] = useState('');
  const [userEnrollments, setUserEnrollments] = useState<Enrollment[]>([]);
  const [lang, setLang] = useState<Lang>('bn');
  const [dark, setDark] = useState(false);
  const [toast, setToast] = useState('');
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set());
  const [reactedKeys, setReactedKeys] = useState<Set<string>>(new Set());
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3000);
  }, []);

  const toggleDark = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next);
        localStorage.setItem('toolsx_dark', next ? '1' : '0');
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDark = localStorage.getItem('toolsx_dark') === '1';
      if (savedDark) {
        setDark(true);
        document.documentElement.classList.add('dark');
      }
    }
  }, []);

  const persistLocal = useCallback(
    (nextItems: Record<Kind, Item[]>, nextVideos: VideoItem[], nextComments: Comment[], nextEnrollments: Enrollment[], nextMessages: Message[]) => {
      if (typeof window === 'undefined') return;
      try {
        localStorage.setItem(
          LS_KEY,
          JSON.stringify({
            items: nextItems,
            videos: nextVideos,
            comments: nextComments,
            enrollments: nextEnrollments,
            messages: nextMessages,
          })
        );
      } catch {
        // ignore storage quota errors
      }
    },
    []
  );

  const checkSuperadminSession = useCallback(async () => {
    if (!supabase) {
      setIsSuperadmin(false);
      setAccessToken('');
      return false;
    }
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    const u = session?.user;
    if (!u || !session) {
      setIsSuperadmin(false);
      setAccessToken('');
      setCurrentUserEmail('');
      return false;
    }
    setAccessToken(session.access_token);
    setCurrentUserEmail(u.email || '');
    const metaRole = u.app_metadata?.role || u.user_metadata?.role;
    if (metaRole === 'superadmin') {
      setIsSuperadmin(true);
      return true;
    }
    const envAdmins = (process.env.NEXT_PUBLIC_SUPERADMIN_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (u.email && envAdmins.includes(u.email.toLowerCase())) {
      setIsSuperadmin(true);
      return true;
    }
    if (u.email) {
      try {
        const { data: row } = await supabase
          .from('admin_users')
          .select('role')
          .eq('email', u.email.toLowerCase())
          .maybeSingle();
        if (row?.role === 'superadmin') {
          setIsSuperadmin(true);
          return true;
        }
      } catch {
        // ignore
      }
    }
    setIsSuperadmin(false);
    return false;
  }, []);

  const refreshData = useCallback(async () => {
    const adminOk = await checkSuperadminSession();
    if (!isSupabaseConfigured || !supabase) {
      setSupabaseStatus('fallback');
      setLoading(false);
      return;
    }

    try {
      const [itemsRes, videosRes, commentsRes, promoRes] = await Promise.all([
        supabase.from('items').select('*').order('created_at', { ascending: false }),
        supabase.from('videos').select('*').order('created_at', { ascending: false }),
        supabase.from('comments').select('*').order('created_at', { ascending: false }),
        supabase.from('promo_codes').select('*').order('created_at', { ascending: false }),
      ]);
      if (!promoRes.error && promoRes.data) {
        setPromoCodes(
          promoRes.data.map((p: Record<string, unknown>) => ({
            id: String(p.id),
            code: String(p.code || '').toUpperCase(),
            discountType: (p.discount_type as 'percent' | 'fixed') || 'percent',
            discountValue: Number(p.discount_value || 0),
            active: Boolean(p.active ?? true),
            uses: Number(p.uses || 0),
            maxUses: Number(p.max_uses || 0),
            created_at: String(p.created_at || ''),
          }))
        );
      }

      if (itemsRes.error || videosRes.error) {
        throw itemsRes.error || videosRes.error;
      }

      const rawItems = itemsRes.data || [];
      const rawVideos = videosRes.data || [];

      if (rawItems.length === 0 && rawVideos.length === 0) {
        if (adminOk) {
          // Authenticated superadmin: seed initial records into Supabase automatically
          const allSeedItems = [
            ...SEEDS.resources,
            ...SEEDS.tutorials,
            ...SEEDS.courses,
            ...SEEDS.links,
          ].map(mapItemToRow);
          const allSeedVideos = VIDEO_SEEDS.map(mapVideoToRow);
          await supabase.from('items').upsert(allSeedItems, { onConflict: 'id' });
          await supabase.from('videos').upsert(allSeedVideos, { onConflict: 'id' });
          await supabase.from('comments').upsert(
            COMMENT_SEEDS.map((c) => ({
              id: c.id,
              target_type: c.targetType,
              target_id: c.targetId,
              name: c.name,
              text: c.text,
              created_at: c.created_at,
            })),
            { onConflict: 'id' }
          );
        }
        setItems(SEEDS);
        setVideos(VIDEO_SEEDS);
        setComments(COMMENT_SEEDS);
      } else {
        const grouped: Record<Kind, Item[]> = {
          resources: [],
          tutorials: [],
          courses: [],
          links: [],
        };
        for (const r of rawItems) {
          const mapped = mapRowToItem(r as Record<string, unknown>);
          if (grouped[mapped.kind]) grouped[mapped.kind].push(mapped);
        }
        setItems(grouped);
        setVideos(rawVideos.map((v) => mapRowToVideo(v as Record<string, unknown>)));
        setComments(
          (commentsRes.data || []).map((c: Record<string, unknown>) => ({
            id: String(c.id),
            targetType: String(c.target_type || 'resources'),
            targetId: String(c.target_id || ''),
            name: String(c.name || ''),
            text: String(c.text || ''),
            created_at: String(c.created_at || ''),
          }))
        );
      }

      // Only fetch private PII tables (enrollments & messages) for verified superadmin
      if (adminOk) {
        const [enrollRes, msgRes] = await Promise.all([
          supabase.from('enrollments').select('*').order('created_at', { ascending: false }),
          supabase.from('messages').select('*').order('created_at', { ascending: false }),
        ]);
        const mappedEnrolls: Enrollment[] = (enrollRes.data || []).map((e: Record<string, unknown>) => ({
          id: String(e.id),
          courseId: String(e.course_id || ''),
          courseTitle: String(e.course_title || ''),
          targetType: (e.target_type as 'courses' | 'resources') || 'courses',
          price: Number(e.price || 0),
          name: String(e.name || ''),
          phone: String(e.phone || ''),
          email: String(e.email || ''),
          paymentMethod: (e.payment_method as 'bKash' | 'Nagad') || 'bKash',
          senderNumber: String(e.sender_number || ''),
          trxId: String(e.trx_id || ''),
          status: String(e.status || 'pending'),
          created_at: String(e.created_at || ''),
        }));
        setEnrollments(mappedEnrolls);
        setUserEnrollments(mappedEnrolls);
        setMessages(
          (msgRes.data || []).map((m: Record<string, unknown>) => ({
            id: String(m.id),
            name: String(m.name || ''),
            contact: String(m.contact || ''),
            topic: String(m.topic || ''),
            text: String(m.text || ''),
            isRead: Boolean(m.is_read ?? false),
            created_at: String(m.created_at || ''),
          }))
        );
      } else {
        setEnrollments([]);
        setMessages([]);
        // If a regular student/user is logged in, fetch only their own enrollments
        const { data: sessionData } = await supabase.auth.getSession();
        const uEmail = sessionData.session?.user?.email;
        if (uEmail) {
          const { data: myEnrolls } = await supabase
            .from('enrollments')
            .select('*')
            .eq('email', uEmail)
            .order('created_at', { ascending: false });
          setUserEnrollments(
            (myEnrolls || []).map((e: Record<string, unknown>) => ({
              id: String(e.id),
              courseId: String(e.course_id || ''),
              courseTitle: String(e.course_title || ''),
              targetType: (e.target_type as 'courses' | 'resources') || 'courses',
              price: Number(e.price || 0),
              name: String(e.name || ''),
              phone: String(e.phone || ''),
              email: String(e.email || ''),
              paymentMethod: (e.payment_method as 'bKash' | 'Nagad') || 'bKash',
              senderNumber: String(e.sender_number || ''),
              trxId: String(e.trx_id || ''),
              status: String(e.status || 'pending'),
              created_at: String(e.created_at || ''),
            }))
          );
        } else {
          setUserEnrollments([]);
        }
      }

      setSupabaseStatus('connected');
    } catch {
      setSupabaseStatus('fallback');
      if (adminOk) {
        setEnrollments(ENROLLMENT_SEEDS);
        setMessages(MESSAGE_SEEDS);
      }
      if (typeof window !== 'undefined') {
        const cached = localStorage.getItem(LS_KEY);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (parsed.items) setItems(parsed.items);
            if (parsed.videos) setVideos(parsed.videos);
            if (parsed.comments) setComments(parsed.comments);
          } catch {
            // ignore
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }, [checkSuperadminSession]);

  useEffect(() => {
    refreshData();
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      refreshData();
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [refreshData]);

  const unlockItem = useCallback(
    async (id: string) => {
      setUnlockedIds((prev) => new Set(prev).add(id));
      let nextCount = 0;
      setItems((prev) => {
        const next = { ...prev };
        next.resources = prev.resources.map((it) => {
          if (it.id === id) {
            nextCount = it.downloads + 1;
            return { ...it, downloads: nextCount };
          }
          return it;
        });
        return next;
      });
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.rpc('increment_item_metric', { p_item_id: id, p_metric: 'downloads' });
      }
      showToast('ফ্রি রিসোর্স আনলক হয়েছে!');
    },
    [supabaseStatus, showToast]
  );

  const reactToItem = useCallback(
    async (kind: Kind, id: string, field: 'likes' | 'loves') => {
      const key = `${id}:${field}`;
      if (reactedKeys.has(key)) return;
      setReactedKeys((prev) => new Set(prev).add(key));
      let nextVal = 0;
      setItems((prev) => ({
        ...prev,
        [kind]: prev[kind].map((it) => {
          if (it.id === id) {
            nextVal = (it[field] || 0) + 1;
            return { ...it, [field]: nextVal };
          }
          return it;
        }),
      }));
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.rpc('increment_item_metric', { p_item_id: id, p_metric: field });
      }
    },
    [reactedKeys, supabaseStatus]
  );

  const incrementView = useCallback(
    async (kind: Kind, id: string) => {
      let nextViews = 0;
      setItems((prev) => ({
        ...prev,
        [kind]: prev[kind].map((it) => {
          if (it.id === id) {
            nextViews = it.views + 1;
            return { ...it, views: nextViews };
          }
          return it;
        }),
      }));
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.rpc('increment_item_metric', { p_item_id: id, p_metric: 'views' });
      }
    },
    [supabaseStatus]
  );

  const addComment = useCallback(
    async (targetType: string, targetId: string, name: string, text: string) => {
      const newComment: Comment = {
        id: `cm-${Date.now()}`,
        targetType,
        targetId,
        name: name.trim(),
        text: text.trim(),
        created_at: new Date().toISOString(),
      };
      const nextComments = [newComment, ...comments];
      setComments(nextComments);
      persistLocal(items, videos, nextComments, enrollments, messages);

      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('comments').insert({
          id: newComment.id,
          target_type: newComment.targetType,
          target_id: newComment.targetId,
          name: newComment.name,
          text: newComment.text,
        });
      }
      showToast('মন্তব্য যুক্ত হয়েছে!');
      return true;
    },
    [comments, items, videos, enrollments, messages, persistLocal, supabaseStatus, showToast]
  );

  const addEnrollment = useCallback(
    async (payload: Omit<Enrollment, 'id' | 'created_at'>) => {
      const newEnroll: Enrollment = {
        ...payload,
        id: `en-${Date.now()}`,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      const nextEnrollments = [newEnroll, ...enrollments];
      setEnrollments(nextEnrollments);
      setUserEnrollments((prev) => [newEnroll, ...prev]);
      persistLocal(items, videos, comments, nextEnrollments, messages);

      if (supabaseStatus === 'connected' && supabase) {
        const row: Record<string, unknown> = {
          id: newEnroll.id,
          course_id: newEnroll.courseId,
          course_title: newEnroll.courseTitle,
          target_type: newEnroll.targetType || 'courses',
          price: newEnroll.price,
          name: newEnroll.name,
          phone: newEnroll.phone,
          email: newEnroll.email,
          payment_method: newEnroll.paymentMethod || 'bKash',
          sender_number: newEnroll.senderNumber || newEnroll.phone,
          trx_id: newEnroll.trxId || '',
          status: 'pending',
        };
        const { error } = await supabase.from('enrollments').insert(row);
        if (error && error.message?.includes('column')) {
          await supabase.from('enrollments').insert({
            id: newEnroll.id,
            course_id: newEnroll.courseId,
            course_title: newEnroll.courseTitle,
            price: newEnroll.price,
            name: newEnroll.name,
            phone: newEnroll.phone,
            email: newEnroll.email,
            status: 'pending',
          });
        }
        if (payload.promoCode) {
          await supabase.rpc('increment_promo_use', { p_code: payload.promoCode });
        }
      }
      showToast('পেমেন্ট তথ্য ও আবেদন জমা হয়েছে! যাচাই শেষে অ্যাক্সেস চালু হবে।');
      return true;
    },
    [enrollments, items, videos, comments, messages, persistLocal, supabaseStatus, showToast]
  );

  const confirmEnrollment = useCallback(
    async (id: string, status: 'active' | 'pending' | 'rejected') => {
      setEnrollments((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      setUserEnrollments((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('enrollments').update({ status }).eq('id', id);
      }
      showToast(status === 'active' ? 'অ্যাক্সেস চালু করা হয়েছে!' : 'স্ট্যাটাস আপডেট হয়েছে');
    },
    [supabaseStatus, showToast]
  );

  const signOutUser = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setCurrentUserEmail('');
    setUserEnrollments([]);
    setIsSuperadmin(false);
    setAccessToken('');
    showToast('লগ আউট সম্পন্ন হয়েছে');
  }, [showToast]);

  const addMessage = useCallback(
    async (payload: Omit<Message, 'id' | 'created_at'>) => {
      const newMsg: Message = {
        ...payload,
        id: `msg-${Date.now()}`,
        isRead: false,
        created_at: new Date().toISOString(),
      };
      const nextMessages = [newMsg, ...messages];
      setMessages(nextMessages);
      persistLocal(items, videos, comments, enrollments, nextMessages);

      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('messages').insert({
          id: newMsg.id,
          name: newMsg.name,
          contact: newMsg.contact,
          topic: newMsg.topic,
          text: newMsg.text,
          is_read: false,
        });
      }
      showToast('আপনার বার্তা পাঠানো হয়েছে!');
      return true;
    },
    [messages, items, videos, comments, enrollments, persistLocal, supabaseStatus, showToast]
  );

  const saveItem = useCallback(
    async (kind: Kind, item: Item, isNew: boolean) => {
      const finalItem: Item = {
        ...item,
        kind,
        id: item.id || `item-${Date.now()}`,
        slug: item.slug || slugify(item.title) || `item-${Date.now()}`,
        createdAt: item.createdAt || new Date().toISOString(),
      };
      const nextItems = {
        ...items,
        [kind]: isNew
          ? [finalItem, ...items[kind]]
          : items[kind].map((it) => (it.id === finalItem.id ? finalItem : it)),
      };
      setItems(nextItems);
      persistLocal(nextItems, videos, comments, enrollments, messages);

      if (supabaseStatus === 'connected' && supabase) {
        const row = mapItemToRow(finalItem);
        const { error } = await supabase.from('items').upsert(row, { onConflict: 'id' });
        if (error && error.message?.includes('show_download')) {
          const { show_download: _omit, ...rowWithout } = row;
          await supabase.from('items').upsert(rowWithout, { onConflict: 'id' });
        }
      }
      showToast(isNew ? 'নতুন আইটেম যোগ করা হয়েছে' : 'পরিবর্তন সংরক্ষণ করা হয়েছে');
      return true;
    },
    [items, videos, comments, enrollments, messages, persistLocal, supabaseStatus, showToast]
  );

  const deleteItem = useCallback(
    async (kind: Kind, id: string) => {
      const nextItems = {
        ...items,
        [kind]: items[kind].filter((it) => it.id !== id),
      };
      setItems(nextItems);
      persistLocal(nextItems, videos, comments, enrollments, messages);
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('items').delete().eq('id', id);
      }
      showToast('মুছে ফেলা হয়েছে');
      return true;
    },
    [items, videos, comments, enrollments, messages, persistLocal, supabaseStatus, showToast]
  );

  const saveVideo = useCallback(
    async (video: VideoItem, isNew: boolean) => {
      const finalVideo: VideoItem = {
        ...video,
        id: video.id || `vid-${Date.now()}`,
        slug: video.slug || slugify(video.title) || `vid-${Date.now()}`,
        createdAt: video.createdAt || new Date().toISOString(),
      };
      const nextVideos = isNew
        ? [finalVideo, ...videos]
        : videos.map((v) => (v.id === finalVideo.id ? finalVideo : v));
      setVideos(nextVideos);
      persistLocal(items, nextVideos, comments, enrollments, messages);
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('videos').upsert(mapVideoToRow(finalVideo), { onConflict: 'id' });
      }
      showToast(isNew ? 'নতুন ভিডিও যোগ করা হয়েছে' : 'ভিডিও আপডেট হয়েছে');
      return true;
    },
    [items, videos, comments, enrollments, messages, persistLocal, supabaseStatus, showToast]
  );

  const deleteVideo = useCallback(
    async (id: string) => {
      const nextVideos = videos.filter((v) => v.id !== id);
      setVideos(nextVideos);
      persistLocal(items, nextVideos, comments, enrollments, messages);
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('videos').delete().eq('id', id);
      }
      showToast('ভিডিও মুছে ফেলা হয়েছে');
      return true;
    },
    [items, videos, comments, enrollments, messages, persistLocal, supabaseStatus, showToast]
  );

  const savePromo = useCallback(
    async (promo: Omit<PromoCode, 'id' | 'uses' | 'created_at'>) => {
      const cleanCode = promo.code.trim().toUpperCase();
      if (!cleanCode || promo.discountValue <= 0) return false;
      const newPromo: PromoCode = {
        ...promo,
        code: cleanCode,
        id: `promo-${Date.now()}`,
        uses: 0,
        created_at: new Date().toISOString(),
      };
      setPromoCodes((prev) => [newPromo, ...prev.filter((p) => p.code !== cleanCode)]);
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('promo_codes').upsert(
          {
            id: newPromo.id,
            code: newPromo.code,
            discount_type: newPromo.discountType,
            discount_value: newPromo.discountValue,
            active: newPromo.active,
            max_uses: newPromo.maxUses,
          },
          { onConflict: 'code' }
        );
      }
      showToast(`প্রোমো কোড ${cleanCode} সংরক্ষণ হয়েছে`);
      return true;
    },
    [supabaseStatus, showToast]
  );

  const togglePromo = useCallback(
    async (id: string, active: boolean) => {
      setPromoCodes((prev) => prev.map((p) => (p.id === id ? { ...p, active } : p)));
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('promo_codes').update({ active }).eq('id', id);
      }
      showToast(active ? 'প্রোমো কোড চালু হয়েছে' : 'প্রোমো কোড বন্ধ করা হয়েছে');
    },
    [supabaseStatus, showToast]
  );

  const deletePromo = useCallback(
    async (id: string) => {
      setPromoCodes((prev) => prev.filter((p) => p.id !== id));
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('promo_codes').delete().eq('id', id);
      }
      showToast('প্রোমো কোড মুছে ফেলা হয়েছে');
    },
    [supabaseStatus, showToast]
  );

  const deleteComment = useCallback(
    async (id: string) => {
      const next = comments.filter((c) => c.id !== id);
      setComments(next);
      persistLocal(items, videos, next, enrollments, messages);
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('comments').delete().eq('id', id);
      }
      showToast('মন্তব্য মুছে ফেলা হয়েছে');
    },
    [items, videos, comments, enrollments, messages, persistLocal, supabaseStatus, showToast]
  );

  const deleteEnrollment = useCallback(
    async (id: string) => {
      const next = enrollments.filter((e) => e.id !== id);
      setEnrollments(next);
      persistLocal(items, videos, comments, next, messages);
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('enrollments').delete().eq('id', id);
      }
      showToast('এনরোলমেন্ট মুছে ফেলা হয়েছে');
    },
    [items, videos, comments, enrollments, messages, persistLocal, supabaseStatus, showToast]
  );

  const deleteMessage = useCallback(
    async (id: string) => {
      const next = messages.filter((m) => m.id !== id);
      setMessages(next);
      persistLocal(items, videos, comments, enrollments, next);
      if (supabaseStatus === 'connected' && supabase) {
        await supabase.from('messages').delete().eq('id', id);
      }
      showToast('বার্তা মুছে ফেলা হয়েছে');
    },
    [items, videos, comments, enrollments, messages, persistLocal, supabaseStatus, showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        items,
        videos,
        comments,
        enrollments,
        messages,
        promoCodes,
        loading,
        supabaseStatus,
        isSuperadmin,
        accessToken,
        currentUserEmail,
        userEnrollments,
        signOutUser,
        confirmEnrollment,
        savePromo,
        togglePromo,
        deletePromo,
        lang,
        setLang,
        dark,
        toggleDark,
        toast,
        showToast,
        unlockedIds,
        unlockItem,
        reactedKeys,
        reactToItem,
        incrementView,
        addComment,
        addEnrollment,
        addMessage,
        saveItem,
        deleteItem,
        saveVideo,
        deleteVideo,
        deleteComment,
        deleteEnrollment,
        deleteMessage,
        refreshData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

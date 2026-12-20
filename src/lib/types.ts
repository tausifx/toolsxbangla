export type Kind = 'resources' | 'tutorials' | 'courses' | 'links';

export interface LinkRow {
  label: string;
  url: string;
  desc?: string;
}

export interface CourseModule {
  title: string;
  lessons: string;
}

export interface Item {
  id: string;
  kind: Kind;
  slug: string;
  title: string;
  category: string;
  coverTitle: string;
  coverSub: string;
  coverColor: string;
  coverImage?: string;
  desc: string;
  content: string;
  price: number;
  oldPrice: number;
  isFree: boolean;
  showDownload?: boolean;
  fileUrl: string;
  fileName: string;
  videoUrl: string;
  links: LinkRow[];
  facebookVideoUrl: string;
  youtubeVideoUrl: string;
  instagramVideoUrl: string;
  tiktokVideoUrl: string;
  tags: string;
  duration: string;
  level: string;
  features: string[];
  modules?: CourseModule[];
  enrollUrl: string;
  iconLetter: string;
  published: boolean;
  featured: boolean;
  views: number;
  downloads: number;
  likes: number;
  loves: number;
  createdAt: string;
}

export interface VideoItem {
  id: string;
  slug: string;
  title: string;
  desc: string;
  platform: string;
  duration: string;
  url: string;
  playlist: string;
  coverColor: string;
  coverTitle: string;
  relatedResourceSlug?: string;
  views: number;
  published: boolean;
  featured: boolean;
  createdAt: string;
}

export interface Comment {
  id: string;
  targetType: string;
  targetId: string;
  name: string;
  text: string;
  created_at: string;
}

export interface Enrollment {
  id: string;
  courseId: string;
  courseTitle: string;
  targetType?: 'courses' | 'resources';
  price: number;
  promoCode?: string;
  name: string;
  phone: string;
  email: string;
  paymentMethod?: 'bKash' | 'Nagad' | 'Rocket';
  senderNumber?: string;
  trxId?: string;
  status?: 'pending' | 'active' | 'rejected' | string;
  created_at: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  active: boolean;
  uses: number;
  maxUses: number;
  created_at: string;
}

export interface Message {
  id: string;
  name: string;
  contact: string;
  topic: string;
  text: string;
  isRead?: boolean;
  created_at: string;
}

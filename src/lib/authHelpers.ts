'use client';

const EMAIL_COOLDOWN_MS = 60_000;

export interface AuthErrorLike {
  message?: string;
  status?: number;
  code?: string;
}

/**
 * Returns remaining cooldown seconds for a given auth email action, or 0 if ready.
 */
export function getEmailCooldownRemaining(action: 'signup' | 'forgot', email: string): number {
  if (typeof sessionStorage === 'undefined') return 0;
  try {
    const key = `tx_auth_cd_${action}_${email.trim().toLowerCase()}`;
    const raw = sessionStorage.getItem(key);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (Number.isNaN(elapsed) || elapsed >= EMAIL_COOLDOWN_MS) return 0;
    return Math.ceil((EMAIL_COOLDOWN_MS - elapsed) / 1000);
  } catch {
    return 0;
  }
}

/**
 * Records the timestamp of an email-sending auth call to prevent accidental duplicate requests.
 */
export function markEmailSent(action: 'signup' | 'forgot', email: string): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    const key = `tx_auth_cd_${action}_${email.trim().toLowerCase()}`;
    sessionStorage.setItem(key, String(Date.now()));
  } catch {
    // ignore storage quota / private mode errors
  }
}

export function isRateLimitError(error: AuthErrorLike): boolean {
  const msg = (error.message || '').toLowerCase();
  const code = (error.code || '').toLowerCase();
  return (
    error.status === 429 ||
    code.includes('rate_limit') ||
    msg.includes('rate limit') ||
    msg.includes('too many requests') ||
    msg.includes('sending confirmation') ||
    msg.includes('sending recovery')
  );
}

/**
 * Maps Supabase Auth errors into clear Bangla messages with rate-limit awareness.
 */
export function formatAuthError(
  error: AuthErrorLike,
  context: 'login' | 'signup' | 'forgot' | 'reset'
): { message: string; switchToLogin?: boolean } {
  const msg = (error.message || '').toLowerCase();

  if (isRateLimitError(error)) {
    return {
      message:
        'ইমেইল পাঠানোর সীমা (Rate Limit) পূর্ণ হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন অথবা অ্যাডমিনের সাথে যোগাযোগ করুন।',
    };
  }

  if (context === 'login') {
    if (msg.includes('email not confirmed')) {
      return {
        message: 'আপনার ইমেইলটি এখনো ভেরিফাই করা হয়নি। ইনবক্স বা স্প্যাম ফোল্ডার চেক করুন।',
      };
    }
    return { message: 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।' };
  }

  if (context === 'signup') {
    if (msg.includes('already registered') || msg.includes('already exists')) {
      return {
        message: 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে। লগইন করুন।',
        switchToLogin: true,
      };
    }
    return { message: error.message || 'অ্যাকাউন্ট তৈরি করা যায়নি।' };
  }

  if (context === 'forgot') {
    return {
      message: 'পাসওয়ার্ড রিসেট ইমেইল পাঠানো যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।',
    };
  }

  return {
    message: 'রিসেট লিংকের মেয়াদ শেষ হয়েছে বা অনুমোদিত নয়। আবার চেষ্টা করুন।',
  };
}

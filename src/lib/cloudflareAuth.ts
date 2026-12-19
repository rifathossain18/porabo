

import { User, UserRole, UserGender, RegistrationVerificationDocuments } from './types';

const TOKEN_KEY = 'porabo_cf_jwt_token';
const SESSION_USER_KEY = 'porabo_active_session';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string) || '';

async function authFetch<T>(path: string, body: unknown) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  let data: any = {};
  try { data = await res.json(); } catch {}
  return { ok: res.ok, status: res.status, data: data as T & { error?: string } };
}

export async function cfRegister(params: {
  email: string; googleRegistrationTicket: string; fullName: string; phone: string;
  guardianName: string; guardianPhone: string;
  role: UserRole; gender: UserGender;
  district: string; areaName: string; exactAddress: string;
  latitude: number; longitude: number;
  profilePicture: string;
  verificationDocuments: RegistrationVerificationDocuments;
  institution?: string;
  teacherDetails?: Partial<User>;
}): Promise<{ success: boolean; user?: User; token?: string; error?: string }> {
  try {
    const res = await authFetch<{ user: User; token: string }>('/api/auth/register', params);
    if (!res.ok) return { success: false, error: res.data.error || 'Registration failed' };
    localStorage.setItem(TOKEN_KEY, res.data.token);
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(res.data.user));
    return { success: true, user: res.data.user, token: res.data.token };
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
}

export function cfStartGoogleLogin(
  flow: "login" | "register",
  role?: UserRole,
): void {
  if (!API_BASE) {
    throw new Error("Google sign-in is not configured. Please contact Porabo support.");
  }
  const apiOrigin = new URL(API_BASE, window.location.origin);
  const startUrl = new URL("/api/auth/google/start", apiOrigin);
  startUrl.searchParams.set("origin", window.location.origin);
  startUrl.searchParams.set("flow", flow);
  if (flow === "register" && role) startUrl.searchParams.set("role", role);
  window.location.assign(startUrl.toString());
}

export function cfConsumeGoogleAuthRedirect(): {
  code?: string;
  registrationTicket?: string;
  email?: string;
  fullName?: string;
  role?: UserRole;
  error?: string;
} | null {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const code = params.get("google_code");
  const registrationTicket = params.get("google_registration_ticket");
  const error = params.get("google_error");
  if (!code && !registrationTicket && !error) return null;

  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}`,
  );
  const role = params.get("google_role");
  return {
    code: code || undefined,
    registrationTicket: registrationTicket || undefined,
    email: params.get("google_email") || undefined,
    fullName: params.get("google_name") || undefined,
    role: role === "TUTOR" || role === "STUDENT" ? role : undefined,
    error: error || undefined,
  };
}

export async function cfCompleteGoogleLogin(
  code: string,
): Promise<{ success: boolean; user?: User; token?: string; error?: string }> {
  try {
    const res = await authFetch<{ user: User; token: string }>(
      "/api/auth/google/complete",
      { code },
    );
    if (!res.ok) {
      return { success: false, error: res.data.error || "Google sign-in failed." };
    }
    localStorage.setItem(TOKEN_KEY, res.data.token);
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(res.data.user));
    return { success: true, user: res.data.user, token: res.data.token };
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
}

export function cfLogout(): void {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
  } catch {}
}

export function cfGetSession(): { user: User | null; token: string | null } {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const u = localStorage.getItem(SESSION_USER_KEY);
    return { token, user: u ? JSON.parse(u) : null };
  } catch {
    return { user: null, token: null };
  }
}

export async function cfRequestPasswordReset(
  _email: string
): Promise<{ success: boolean; message: string; resetToken?: string }> {
  return {
    success: false,
    message:
      'For security, password reset requires admin verification. Contact Porabo support on WhatsApp: +880 1642-695161',
  };
}

export async function cfUpdatePassword(
  _email: string, newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const session = cfGetSession();
  if (!session.token) {
    return { success: false, error: 'You must be logged in to change password.' };
  }
  try {
    const res = await fetch(`${API_BASE}/api/auth/update-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({ newPassword }),
    });
    const data: any = await res.json();
    if (!res.ok) return { success: false, error: data.error };
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function cfValidateAndRefreshSession(): Promise<{
  valid: boolean; user?: User; tokenRefreshed?: boolean; error?: string;
}> {
  try {
    const session = cfGetSession();
    if (!session.token || !session.user) return { valid: false };
    const res = await fetch(`${API_BASE}/api/auth/session`, {
      headers: { Authorization: `Bearer ${session.token}` },
    });
    if (res.status === 401) {
      cfLogout();
      return { valid: false, error: 'Google sign-in required' };
    }
    if (!res.ok) return { valid: false, error: `Session validation failed (${res.status})` };
    const data = await res.json() as { user?: User };
    if (!data.user) {
      cfLogout();
      return { valid: false, error: 'User no longer exists' };
    }
    const fresh = data.user;
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(fresh));
    return { valid: true, user: fresh };
  } catch (err: any) {
    return { valid: false, error: err.message };
  }
}
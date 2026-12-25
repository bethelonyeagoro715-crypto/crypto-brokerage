"use client";

import { useSyncExternalStore } from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "trader";
}

export type OtpPurpose = "signup" | "reset";

export interface AuthState {
  user: AuthUser | null;
  pendingName: string;
  pendingEmail: string;
  pendingPhone: string;
  pendingPassword: string;
  otpCode: string;
  otpPurpose: OtpPurpose | null;
  resetVerified: boolean;
  resetEmail: string;
}

const STORAGE_KEY = "admerce_auth_v1";
const EVENT_NAME = "admerce-auth";

const defaultState: AuthState = {
  user: {
    id: "USR-1001",
    name: "Alex Trader",
    email: "alex@admerce.app",
    phone: "+234 800 000 0000",
    role: "trader",
  },
  pendingName: "",
  pendingEmail: "",
  pendingPhone: "",
  pendingPassword: "",
  otpCode: "",
  otpPurpose: null,
  resetVerified: false,
  resetEmail: "",
};

function normalizeAuth(raw: Partial<AuthState> | null): AuthState {
  if (!raw) return defaultState;
  return {
    user:
      raw.user && typeof raw.user.email === "string"
        ? {
            id: raw.user.id || `USR-${Math.floor(1000 + Math.random() * 9000)}`,
            name: raw.user.name || "Admerce Trader",
            email: raw.user.email,
            phone: raw.user.phone || "",
            role: "trader",
          }
        : defaultState.user,
    pendingName: typeof raw.pendingName === "string" ? raw.pendingName : "",
    pendingEmail: typeof raw.pendingEmail === "string" ? raw.pendingEmail : "",
    pendingPhone: typeof raw.pendingPhone === "string" ? raw.pendingPhone : "",
    pendingPassword:
      typeof raw.pendingPassword === "string" ? raw.pendingPassword : "",
    otpCode: typeof raw.otpCode === "string" ? raw.otpCode : "",
    otpPurpose:
      raw.otpPurpose === "signup" || raw.otpPurpose === "reset"
        ? raw.otpPurpose
        : null,
    resetVerified: Boolean(raw.resetVerified),
    resetEmail: typeof raw.resetEmail === "string" ? raw.resetEmail : "",
  };
}

let cachedRaw: string | null = null;
let cachedState: AuthState = defaultState;

function getSnapshot(): AuthState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedState = raw
        ? normalizeAuth(JSON.parse(raw) as Partial<AuthState>)
        : defaultState;
    }
    return cachedState;
  } catch {
    return defaultState;
  }
}

function getServerSnapshot(): AuthState {
  return defaultState;
}

function subscribe(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT_NAME, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT_NAME, cb);
  };
}

export function saveAuth(next: AuthState): void {
  if (typeof window === "undefined") return;
  cachedRaw = JSON.stringify(next);
  cachedState = next;
  window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function startSignup(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): string {
  const otp = generateOtp();
  saveAuth({
    ...cachedState,
    pendingName: input.name.trim(),
    pendingEmail: input.email.trim().toLowerCase(),
    pendingPhone: input.phone.trim(),
    pendingPassword: input.password,
    otpCode: otp,
    otpPurpose: "signup",
    resetVerified: false,
    resetEmail: "",
  });
  return otp;
}

export function verifySignupOtp(code: string): boolean {
  if (!cachedState.otpCode || cachedState.otpCode !== code.trim()) return false;
  if (cachedState.otpPurpose !== "signup") return false;

  const newUser: AuthUser = {
    id: `USR-${Math.floor(1000 + Math.random() * 9000)}`,
    name: cachedState.pendingName || "Admerce Trader",
    email: cachedState.pendingEmail,
    phone: cachedState.pendingPhone,
    role: "trader",
  };

  saveAuth({
    ...cachedState,
    user: newUser,
    pendingName: "",
    pendingEmail: "",
    pendingPhone: "",
    pendingPassword: "",
    otpCode: "",
    otpPurpose: null,
    resetVerified: false,
    resetEmail: "",
  });
  return true;
}

export function loginUser(email: string, password: string): {
  ok: boolean;
  error?: string;
} {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }

  const user: AuthUser = {
    id: cachedState.user?.id || `USR-${Math.floor(1000 + Math.random() * 9000)}`,
    name:
      cleanEmail === defaultState.user?.email
        ? defaultState.user.name
        : cleanEmail.split("@")[0].replace(/[._-]/g, " "),
    email: cleanEmail,
    phone: cachedState.user?.phone || "",
    role: "trader",
  };

  saveAuth({
    ...cachedState,
    user,
    pendingPassword: "",
  });
  return { ok: true };
}

export function startPasswordReset(email: string): {
  ok: boolean;
  otp?: string;
  error?: string;
} {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { ok: false, error: "Enter a valid email address." };
  }
  const otp = generateOtp();
  saveAuth({
    ...cachedState,
    otpCode: otp,
    otpPurpose: "reset",
    resetVerified: false,
    resetEmail: cleanEmail,
    pendingEmail: cleanEmail,
  });
  return { ok: true, otp };
}

export function verifyResetOtp(code: string): boolean {
  if (!cachedState.otpCode || cachedState.otpCode !== code.trim()) return false;
  if (cachedState.otpPurpose !== "reset") return false;

  saveAuth({
    ...cachedState,
    resetVerified: true,
    otpCode: "",
  });
  return true;
}

export function completePasswordReset(newPassword: string): {
  ok: boolean;
  error?: string;
} {
  if (!cachedState.resetVerified) {
    return { ok: false, error: "Verify your reset code first." };
  }
  if (newPassword.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  saveAuth({
    ...cachedState,
    pendingPassword: newPassword,
    resetVerified: false,
    resetEmail: "",
    otpPurpose: null,
  });
  return { ok: true };
}

export function logoutUser(): void {
  saveAuth({
    ...cachedState,
    user: null,
  });
}

export function useAuth() {
  const auth = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    auth,
    startSignup,
    verifySignupOtp,
    loginUser,
    startPasswordReset,
    verifyResetOtp,
    completePasswordReset,
    logoutUser,
  };
}
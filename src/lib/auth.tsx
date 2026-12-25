import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError, playerAuthApi } from "./api";
import { signInWithGoogle, signOutGoogle } from "./googleSignIn";
import type { User } from "./types";

/**
 * Player session. The backend's `gx_player` cookie is the session (same accounts as the website);
 * on start the app asks /api/auth/me who is logged in.
 */
interface AuthContextValue {
  /** false until the first /auth/me answer. */
  ready: boolean;
  user: User | null;
  /** Player login AND sign-up, Google only (verified by the backend). */
  loginWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  refresh: (user: User) => void;
  /** Re-reads the account from the backend (pull to refresh). */
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const reload = useCallback(
    () =>
      playerAuthApi.me().then(
        (u) => {
          setUser(u);
          setReady(true);
        },
        (e: unknown) => {
          // Logged out or banned → no user. Network errors keep whatever we had.
          if (e instanceof ApiError && (e.status === 401 || e.status === 403)) setUser(null);
          setReady(true);
        },
      ),
    [],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  const loginWithGoogle = useCallback(async () => {
    const idToken = await signInWithGoogle();
    const u = await playerAuthApi.google(idToken);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await playerAuthApi.logout();
    await signOutGoogle();
  }, []);

  const value = useMemo<AuthContextValue>(() => ({ ready, user, loginWithGoogle, logout, refresh: setUser, reload }), [ready, user, loginWithGoogle, logout, reload]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

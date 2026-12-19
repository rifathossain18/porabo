import { LogIn, RefreshCw } from "lucide-react";
import { useAppContext } from "../../AppContext";
import type { LoginFormProps } from "./AuthTypes";

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const { authLoading, handleLoginSubmit } = useAppContext();

  return (
    <form onSubmit={handleLoginSubmit} className="space-y-4">
      <p className="text-center text-sm text-slate-600">
        Sign in securely with the Google account linked to your Porabo registration.
      </p>
      <button
        type="submit"
        disabled={authLoading}
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-3"
      >
        {authLoading ? (
          <RefreshCw className="w-4 h-4 animate-spin" />
        ) : (
          <span aria-hidden="true" className="text-lg font-bold text-blue-600">G</span>
        )}
        <span>{authLoading ? "Connecting to Google..." : "Continue with Google"}</span>
      </button>

      <div className="text-center pt-2">
        <p className="text-xs text-slate-500">
          Don&apos;t have an account yet?{" "}
          <button type="button" onClick={onSwitchToRegister} className="text-blue-700 hover:underline font-medium">
            Register here
          </button>
        </p>
      </div>
    </form>
  );
}

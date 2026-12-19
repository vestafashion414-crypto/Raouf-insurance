import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";
import { useLang } from "../lib/LanguageContext";
import {
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  LogOut,
  FileVideo,
  ShieldCheck,
} from "lucide-react";

interface VideoFile {
  name: string;
  created_at: string | null;
  metadata: { size?: number } | null;
}

export default function AdminDashboard() {
  const { t } = useLang();
  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signErr, setSignErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; msg: string } | null>(null);
  const [activePath, setActivePath] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [files, setFiles] = useState<VideoFile[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setSession(true);
        loadState();
      } else {
        setSession(false);
        setChecking(false);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s) {
        setSession(true);
        loadState();
      } else {
        setSession(false);
        setChecking(false);
        setPreviewUrl(null);
        setActivePath(null);
        setFiles([]);
      }
    });
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function authedFetch(path: string, init?: RequestInit) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error("Not signed in");
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${path}`, {
      ...init,
      headers: { ...(init?.headers ?? {}), Authorization: `Bearer ${token}` },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
    return body;
  }

  async function loadState() {
    try {
      const signed = await authedFetch("admin-video?action=sign");
      setActivePath(signed.path ?? null);
      setPreviewUrl(signed.url ?? null);
      const list = await authedFetch("admin-video?action=list");
      setFiles(list.files ?? []);
    } catch (err) {
      console.error(err);
      setNotice({ kind: "err", msg: t("adminLoadFailed") });
    } finally {
      setChecking(false);
    }
  }

  async function handleSignIn() {
    setSignErr("");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) setSignErr(t("adminSignInFailed"));
  }

  async function handleUpload(file: File) {
    setBusy(true);
    setNotice(null);
    try {
      const form = new FormData();
      form.append("file", file);
      await authedFetch("admin-video", { method: "POST", body: form });
      setNotice({ kind: "ok", msg: t("adminUploadOk") });
      await loadState();
    } catch (err) {
      setNotice({ kind: "err", msg: err instanceof Error ? err.message : t("adminUploadFailed") });
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function handleActivate(path: string) {
    setBusy(true);
    try {
      await authedFetch(`admin-video?action=activate&path=${encodeURIComponent(path)}`, {
        method: "POST",
      });
      setNotice({ kind: "ok", msg: t("adminActivateOk") });
      await loadState();
    } catch (err) {
      setNotice({ kind: "err", msg: err instanceof Error ? err.message : t("adminActionFailed") });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(path: string) {
    setBusy(true);
    try {
      await authedFetch(`admin-video?action=delete&path=${encodeURIComponent(path)}`, {
        method: "DELETE",
      });
      await loadState();
    } catch (err) {
      setNotice({ kind: "err", msg: err instanceof Error ? err.message : t("adminActionFailed") });
    } finally {
      setBusy(false);
    }
  }

  /* ---------- loading ---------- */
  if (checking || session === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-400" />
      </div>
    );
  }

  /* ---------- sign-in ---------- */
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="card-lux w-full max-w-sm p-7 shadow-gold-lg">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-500/40 bg-gradient-to-br from-ink-800 to-ink-900 shadow-gold">
              <Lock className="h-6 w-6 text-gold-400" />
            </div>
            <h1 className="font-display text-2xl font-semibold text-white">{t("adminTitle")}</h1>
            <p className="mt-1 text-sm text-gray-400">{t("adminSubtitle")}</p>
          </div>
          <div className="space-y-3">
            <input
              type="email"
              className="input-lux"
              placeholder={t("emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              className="input-lux"
              placeholder={t("adminPassword")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSignIn()}
            />
            {signErr && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-center text-sm text-red-300">
                {signErr}
              </p>
            )}
            <button
              onClick={handleSignIn}
              disabled={busy || !email || !password}
              className={`btn-gold-lg ${!email || !password ? "pointer-events-none opacity-40" : ""}`}
            >
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-5 w-5" />}
              {t("adminSignIn")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- dashboard ---------- */
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold-500/40 bg-gradient-to-br from-ink-800 to-ink-900 shadow-gold">
            <ShieldCheck className="h-6 w-6 text-gold-400" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold text-white">{t("adminTitle")}</h1>
            <p className="text-xs text-gray-400">{t("adminSubtitle")}</p>
          </div>
        </div>
        <button onClick={() => supabase.auth.signOut()} className="btn-ghost">
          <LogOut className="h-4 w-4" />
          {t("adminSignOut")}
        </button>
      </div>

      {notice && (
        <div
          className={`mb-6 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
            notice.kind === "ok"
              ? "border-green-500/30 bg-green-500/10 text-green-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {notice.kind === "ok" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          {notice.msg}
        </div>
      )}

      {/* current video preview */}
      <div className="card-lux mb-6 p-5">
        <p className="label-lux">{t("adminCurrentVideo")}</p>
        {previewUrl ? (
          <video
            key={previewUrl}
            src={previewUrl}
            className="mt-2 aspect-video w-full rounded-xl border border-white/10 bg-black object-cover"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <p className="mt-2 rounded-xl border border-white/10 bg-ink-900/60 px-4 py-6 text-center text-sm text-gray-400">
            {t("adminNoVideo")}
          </p>
        )}
        {activePath && <p className="mt-2 truncate text-xs text-gray-500">{activePath}</p>}
      </div>

      {/* upload */}
      <div className="card-lux mb-6 p-5">
        <p className="label-lux">{t("adminUploadNew")}</p>
        <input
          ref={fileInput}
          type="file"
          accept="video/mp4,video/webm,.mp4,.webm"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleUpload(f);
          }}
        />
        <button
          onClick={() => fileInput.current?.click()}
          disabled={busy}
          className={`btn-gold-lg ${busy ? "pointer-events-none opacity-60" : ""}`}
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
          {t("adminChooseFile")}
        </button>
        <p className="mt-2 text-center text-xs text-gray-500">{t("adminUploadHint")}</p>
      </div>

      {/* uploaded files */}
      <div className="card-lux p-5">
        <p className="label-lux">{t("adminFiles")}</p>
        {files.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">{t("adminNoFiles")}</p>
        ) : (
          <ul className="space-y-2">
            {files.map((f) => {
              const path = `background/${f.name}`;
              const isActive = path === activePath;
              return (
                <li
                  key={f.name}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                    isActive ? "border-gold-500/50 bg-gold-500/10" : "border-white/10 bg-ink-900/60"
                  }`}
                >
                  <FileVideo className={`h-5 w-5 shrink-0 ${isActive ? "text-gold-400" : "text-gray-500"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-gray-200">{f.name}</p>
                    {f.metadata?.size != null && (
                      <p className="text-xs text-gray-500">{(f.metadata.size / 1048576).toFixed(1)} MB</p>
                    )}
                  </div>
                  {!isActive && (
                    <button
                      onClick={() => handleActivate(path)}
                      disabled={busy}
                      className="rounded-lg border border-gold-500/40 px-3 py-1.5 text-xs font-semibold text-gold-200 transition hover:bg-gold-500/15 disabled:opacity-40"
                    >
                      {t("adminActivate")}
                    </button>
                  )}
                  {isActive && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-gold-300">
                      <CheckCircle2 className="h-4 w-4" />
                      {t("adminActive")}
                    </span>
                  )}
                  <button
                    onClick={() => handleDelete(path)}
                    disabled={busy}
                    className="rounded-lg border border-red-500/30 p-1.5 text-red-400 transition hover:bg-red-500/15 disabled:opacity-40"
                    aria-label={t("adminDelete")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

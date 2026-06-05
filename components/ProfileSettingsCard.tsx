"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Pencil, Lock, LogOut, Trash2,
  Check, X, Eye, EyeOff, Loader2,
  Thermometer, ChevronRight,
  Moon, MoonStar, Sun, Globe,
} from "lucide-react";
import { t, type Lang } from "@/lib/translations";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/context";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";

const C = {
  text:   "var(--wm-text)",
  muted:  "var(--wm-muted)",
  dimmed: "var(--wm-dim)",
  card:   "var(--wm-glass-bg)",
  border: "var(--wm-glass-border)",
};

const CARD: React.CSSProperties = {
  background: C.card,
  border: `1px solid ${C.border}`,
  borderRadius: 16,
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
};

function SectionEyebrow({ children, danger }: { children: React.ReactNode; danger?: boolean }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.18em] mb-3"
      style={{ color: danger ? "rgba(252,165,165,0.55)" : C.dimmed }}>
      {children}
    </p>
  );
}

function Divider() {
  return <div className="h-px my-1" style={{ background: "rgba(255,255,255,0.05)" }} />;
}

/* ── Redaktə edilə bilən sətir ────────────────────────────────────────── */
function EditableRow({
  label, value, onSave, az,
}: {
  label: string; value: string;
  onSave: (v: string) => Promise<string | null>;
  az: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft,   setDraft]   = useState(value);
  const [saving,  setSaving]  = useState(false);
  const [err,     setErr]     = useState<string | null>(null);

  async function save() {
    const trimmed = draft.trim();
    if (!trimmed || trimmed === value) { setEditing(false); setDraft(value); return; }
    setSaving(true); setErr(null);
    const error = await onSave(trimmed);
    if (error) { setErr(error); setSaving(false); return; }
    setSaving(false); setEditing(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between py-2.5">
        <span className="text-sm" style={{ color: C.muted }}>{label}</span>
        {editing ? (
          <div className="flex items-center gap-1.5">
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") save(); if (e.key === "Escape") { setEditing(false); setDraft(value); } }}
              className="rounded-xl px-2.5 py-1 text-sm outline-none w-36"
              style={{ background: "rgba(75,142,239,0.10)", border: "1px solid rgba(75,142,239,0.30)", color: "rgba(238,242,255,0.90)" }}
            />
            <button onClick={save} disabled={saving}
              className="w-7 h-7 flex items-center justify-center rounded-lg cursor-pointer transition-all disabled:opacity-50"
              style={{ background: "rgba(52,211,153,0.15)", border: "1px solid rgba(52,211,153,0.25)" }}>
              {saving ? <Loader2 size={12} className="animate-spin text-emerald-400" /> : <Check size={12} className="text-emerald-400" />}
            </button>
            <button onClick={() => { setEditing(false); setDraft(value); }}
              className="w-7 h-7 flex items-center justify-center rounded-lg cursor-pointer"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <X size={12} style={{ color: C.dimmed }} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: C.text }}>{value}</span>
            <button onClick={() => setEditing(true)}
              className="w-6 h-6 flex items-center justify-center rounded-lg cursor-pointer transition-all"
              style={{ color: C.dimmed }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#93c5fd"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = C.dimmed; }}>
              <Pencil size={11} strokeWidth={2} />
            </button>
          </div>
        )}
      </div>
      {err && <p className="text-xs pb-1" style={{ color: "rgba(252,165,165,0.85)" }}>⚠ {err}</p>}
    </div>
  );
}

/* ── Şifrə dəyişmə bölməsi ───────────────────────────────────────────── */
function PasswordSection({ az }: { az: boolean }) {
  const [open,     setOpen]    = useState(false);
  const [current,  setCurrent] = useState("");
  const [next,     setNext]    = useState("");
  const [confirm,  setConfirm] = useState("");
  const [showCur,  setShowCur] = useState(false);
  const [showNext, setShowNext]= useState(false);
  const [saving,   setSaving]  = useState(false);
  const [err,      setErr]     = useState<string | null>(null);

  async function handleSave() {
    setErr(null);
    if (next.length < 6) { setErr(az ? "Şifrə ən az 6 simvol olmalıdır" : "Password must be at least 6 characters"); return; }
    if (next !== confirm) { setErr(az ? "Şifrələr uyğun gəlmir" : "Passwords don't match"); return; }

    setSaving(true);
    // Cari şifrəni yoxlamaq üçün yenidən giriş et
    const { data: { session } } = await supabase.auth.getSession();
    const email = session?.user?.email;
    if (email && current) {
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password: current });
      if (signInErr) { setErr(az ? "Cari şifrə səhvdir" : "Current password is incorrect"); setSaving(false); return; }
    }

    const { error } = await supabase.auth.updateUser({ password: next });
    setSaving(false);
    if (error) { setErr(error.message); return; }

    toast.success(az ? "Şifrə yeniləndi ✓" : "Password updated ✓");
    setOpen(false); setCurrent(""); setNext(""); setConfirm("");
  }

  return (
    <div>
      <div className="flex items-center justify-between py-2.5 cursor-pointer" onClick={() => { setOpen(o => !o); setErr(null); }}>
        <div className="flex items-center gap-2">
          <Lock size={13} style={{ color: C.dimmed }} />
          <span className="text-sm" style={{ color: C.muted }}>{az ? "Şifrəni dəyiş" : "Change password"}</span>
        </div>
        <ChevronRight size={14} style={{ color: C.dimmed, transform: open ? "rotate(90deg)" : "none", transition: "transform 0.2s" }} />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="space-y-2 pb-3">
              {[
                { label: az ? "Cari şifrə" : "Current password", val: current, set: setCurrent, show: showCur, toggle: () => setShowCur(v => !v) },
                { label: az ? "Yeni şifrə" : "New password",     val: next,    set: setNext,    show: showNext,toggle: () => setShowNext(v => !v) },
                { label: az ? "Təkrar yeni şifrə" : "Confirm new password", val: confirm, set: setConfirm, show: showNext, toggle: () => setShowNext(v => !v) },
              ].map(({ label, val, set, show, toggle }) => (
                <div key={label} className="relative">
                  <input
                    type={show ? "text" : "password"}
                    placeholder={label}
                    value={val}
                    onChange={(e) => { set(e.target.value); setErr(null); }}
                    className="w-full h-9 pl-3 pr-9 rounded-xl text-sm outline-none transition-all"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)", color: "rgba(238,242,255,0.88)" }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(75,142,239,0.50)"; e.currentTarget.style.background = "rgba(75,142,239,0.06)"; }}
                    onBlur={(e)  => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"; e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                  />
                  <button type="button" onClick={toggle}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    style={{ color: C.dimmed }}>
                    {show ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              ))}

              {err && <p className="text-xs" style={{ color: "rgba(252,165,165,0.85)" }}>⚠ {err}</p>}

              <button onClick={handleSave} disabled={saving}
                className="w-full h-9 rounded-xl text-sm font-semibold text-white cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
                style={{ background: "linear-gradient(135deg,#4b8eef,#818cf8)", boxShadow: "0 4px 16px rgba(75,142,239,0.25)" }}>
                {saving && <Loader2 size={13} className="animate-spin" />}
                {az ? "Yadda saxla" : "Save password"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Əsas kart ───────────────────────────────────────────────────────── */
export default function ProfileSettingsCard() {
  const { lang, setLang, theme, setTheme, user, unit, setUnit, logout, authState } = useApp();
  const az = lang === "az";

  const THEME_OPTS = [
    { key: "dark"     as const, Icon: Moon,     label: { az: "Tünd",  en: "Dark",     tr: "Koyu", ru: "Тёмная"   } },
    { key: "midnight" as const, Icon: MoonStar, label: { az: "Gecə",  en: "Midnight", tr: "Gece", ru: "Полночь"  } },
    { key: "light"    as const, Icon: Sun,      label: { az: "Açıq",  en: "Light",    tr: "Açık", ru: "Светлая"  } },
  ];
  const LANG_OPTS: { key: Lang; label: string }[] = [
    { key: "az", label: t[lang].azLang },
    { key: "en", label: t[lang].enLang },
    { key: "tr", label: t[lang].trLang },
    { key: "ru", label: t[lang].ruLang },
  ];
  const router = useRouter();

  const [isEmailUser, setIsEmailUser] = useState(false);
  const [deleteStep,  setDeleteStep]  = useState<0 | 1 | 2>(0);
  const [deleting,    setDeleting]    = useState(false);
  const [signOutAll,  setSignOutAll]  = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const identities = session?.user?.identities ?? [];
      setIsEmailUser(identities.some((i: { provider: string }) => i.provider === "email"));
    });
  }, []);

  if (authState === "guest") return null;

  /* ── Ad dəyişmək ── */
  async function saveName(newName: string): Promise<string | null> {
    const { error: metaErr } = await supabase.auth.updateUser({ data: { full_name: newName } });
    if (metaErr) return metaErr.message;
    const { error: dbErr } = await supabase.from("users").update({ name: newName }).eq("id", (await supabase.auth.getUser()).data.user?.id ?? "");
    if (dbErr) return dbErr.message;
    toast.success(az ? "Ad yeniləndi ✓" : "Name updated ✓");
    return null;
  }

  /* ── Bütün cihazlardan çıxış ── */
  async function handleSignOutAll() {
    if (!signOutAll) { setSignOutAll(true); return; }
    await supabase.auth.signOut({ scope: "global" });
    logout();
    router.push("/");
  }

  /* ── Hesabı sil ── */
  async function handleDelete() {
    if (deleteStep === 0) { setDeleteStep(1); return; }
    if (deleteStep === 1) { setDeleteStep(2); return; }
    setDeleting(true);
    try {
      let { data: { session } } = await supabase.auth.getSession();
      if (!session) { const { data } = await supabase.auth.refreshSession(); session = data.session; }
      if (!session?.access_token) { setDeleting(false); return; }
      const res = await fetch("/api/user/delete-account", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) {
        logout();
        router.push("/");
      } else {
        toast.error(az ? "Silinmə uğursuz oldu" : "Deletion failed");
      }
    } catch {
      toast.error(az ? "Xəta baş verdi" : "An error occurred");
    } finally {
      setDeleting(false);
      setDeleteStep(0);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
    >
      <div style={CARD}>
        <div className="p-4">

          {/* ── Profil məlumatları ────────────────────────────────── */}
          <SectionEyebrow>{az ? "Profil məlumatları" : "Profile info"}</SectionEyebrow>

          <EditableRow
            label={az ? "Ad" : "Name"}
            value={user?.name ?? ""}
            onSave={saveName}
            az={az}
          />

          <Divider />

          {/* ── Təhlükəsizlik ─────────────────────────────────────── */}
          <SectionEyebrow>{az ? "Təhlükəsizlik" : "Security"}</SectionEyebrow>

          {isEmailUser && (
            <>
              <PasswordSection az={az} />
              <Divider />
            </>
          )}

          <div className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2">
              <LogOut size={13} style={{ color: C.dimmed }} />
              <span className="text-sm" style={{ color: C.muted }}>
                {az ? "Bütün cihazlardan çıxış" : "Sign out all devices"}
              </span>
            </div>
            <AnimatePresence mode="wait">
              {signOutAll ? (
                <motion.div key="confirm" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-1.5">
                  <button onClick={handleSignOutAll}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                    style={{ background: "rgba(239,68,68,0.14)", border: "1px solid rgba(239,68,68,0.24)", color: "rgba(252,165,165,0.9)" }}>
                    {az ? "Təsdiq" : "Confirm"}
                  </button>
                  <button onClick={() => setSignOutAll(false)}
                    className="w-6 h-6 flex items-center justify-center rounded-lg cursor-pointer"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <X size={11} style={{ color: C.dimmed }} />
                  </button>
                </motion.div>
              ) : (
                <motion.button key="btn" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  onClick={handleSignOutAll}
                  className="text-xs px-2.5 py-1 rounded-lg cursor-pointer transition-all"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: C.muted }}>
                  {az ? "Çıxış" : "Sign out"}
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <Divider />

          {/* ── Hava vahidi ───────────────────────────────────────── */}
          <SectionEyebrow>{az ? "Hava vahidi" : "Temperature unit"}</SectionEyebrow>

          <div className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2">
              <Thermometer size={13} style={{ color: C.dimmed }} />
              <span className="text-sm" style={{ color: C.muted }}>
                {az ? "Temperatur vahidi" : "Display unit"}
              </span>
            </div>
            <div className="flex p-0.5 rounded-xl gap-0.5"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
              {(["C", "F"] as const).map((u) => (
                <button key={u} onClick={() => setUnit(u)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all duration-200"
                  style={unit === u
                    ? { background: "rgba(75,142,239,0.22)", border: "1px solid rgba(75,142,239,0.35)", color: "#93c5fd" }
                    : { background: "transparent", border: "1px solid transparent", color: C.dimmed }}>
                  °{u}
                </button>
              ))}
            </div>
          </div>

          <Divider />

          {/* ── Görünüş (mövzu) ───────────────────────────────────── */}
          <SectionEyebrow>{az ? "Görünüş" : "Appearance"}</SectionEyebrow>
          <div className="grid grid-cols-3 gap-2 py-1.5">
            {THEME_OPTS.map(({ key, Icon, label }) => {
              const active = theme === key;
              return (
                <button key={key} onClick={() => setTheme(key)}
                  className="flex flex-col items-center gap-1.5 py-2.5 rounded-xl cursor-pointer transition-all duration-200"
                  style={active
                    ? { background: "rgba(75,142,239,0.16)", border: "1px solid rgba(75,142,239,0.40)" }
                    : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <Icon size={17} style={{ color: active ? "#4b8eef" : C.dimmed }} />
                  <span className="text-[11px] font-semibold" style={{ color: active ? "#93c5fd" : C.dimmed }}>
                    {label[lang]}
                  </span>
                </button>
              );
            })}
          </div>

          <Divider />

          {/* ── Dil ───────────────────────────────────────────────── */}
          <SectionEyebrow>{az ? "Dil" : "Language"}</SectionEyebrow>
          <div className="flex items-center gap-2 mb-2 pt-0.5">
            <Globe size={13} style={{ color: C.dimmed }} />
            <span className="text-sm" style={{ color: C.muted }}>{az ? "Tətbiq dili" : "App language"}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pb-1.5">
            {LANG_OPTS.map(({ key, label }) => {
              const active = lang === key;
              return (
                <button key={key} onClick={() => setLang(key)}
                  className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200"
                  style={active
                    ? { background: "rgba(75,142,239,0.16)", border: "1px solid rgba(75,142,239,0.40)", color: "#93c5fd" }
                    : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", color: C.dimmed }}>
                  <span className="uppercase opacity-50 text-[10px]">{key}</span>
                  {label}
                </button>
              );
            })}
          </div>

          <Divider />

          {/* ── Təhlükəli zona ────────────────────────────────────── */}
          <SectionEyebrow danger>
            {az ? "Təhlükəli zona" : "Danger zone"}
          </SectionEyebrow>

          <div className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2">
              <Trash2 size={13} style={{ color: "rgba(252,165,165,0.60)" }} />
              <div>
                <span className="text-sm" style={{ color: "rgba(252,165,165,0.75)" }}>
                  {az ? "Hesabı sil" : "Delete account"}
                </span>
                {deleteStep > 0 && (
                  <p className="text-[11px] mt-0.5" style={{ color: "rgba(252,165,165,0.55)" }}>
                    {deleteStep === 1
                      ? (az ? "Əminsiniz? Bu əməliyyat geri qaytarıla bilməz." : "Are you sure? This cannot be undone.")
                      : (az ? "Son təsdiq — bütün məlumatlarınız silinəcək!" : "Final confirmation — all your data will be deleted!")}
                  </p>
                )}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {deleteStep === 0 ? (
                <motion.button key="d0" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  onClick={handleDelete}
                  className="text-xs px-2.5 py-1 rounded-lg cursor-pointer transition-all"
                  style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)", color: "rgba(252,165,165,0.70)" }}>
                  {az ? "Sil" : "Delete"}
                </motion.button>
              ) : (
                <motion.div key="dconfirm" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-1.5">
                  <button onClick={handleDelete} disabled={deleting}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-60"
                    style={{ background: "rgba(239,68,68,0.20)", border: "1px solid rgba(239,68,68,0.35)", color: "rgba(252,165,165,0.95)" }}>
                    {deleting && <Loader2 size={11} className="animate-spin" />}
                    {deleteStep === 1 ? (az ? "Bəli, davam et" : "Yes, continue") : (az ? "Bəli, sil" : "Yes, delete")}
                  </button>
                  <button onClick={() => setDeleteStep(0)}
                    className="w-6 h-6 flex items-center justify-center rounded-lg cursor-pointer"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <X size={11} style={{ color: C.dimmed }} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </motion.div>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/lib/context";
import { t } from "@/lib/translations";
import { supabase } from "@/lib/supabase";
import { AssistantRole, ChatMessage } from "@/lib/mockData";
import { Crown, Send, Loader2, MessageSquare } from "lucide-react";

import { FJ, FV, C, glass } from "@/lib/design";

const roles: { id: AssistantRole; emoji: string; labelAz: string; labelEn: string }[] = [
  { id:"friend",   emoji:"👫", labelAz:"Dost",    labelEn:"Friend"   },
  { id:"official", emoji:"👔", labelAz:"Rəsmi",   labelEn:"Official" },
  { id:"expert",   emoji:"🧠", labelAz:"Ekspert", labelEn:"Expert"   },
  { id:"humor",    emoji:"😄", labelAz:"Yumorlu", labelEn:"Humorous" },
];

/* ── Page ────────────────────────────────────────────────────────────── */
export default function AIChatPage() {
  const { lang, weather, isPremium, premiumLoading, refreshPremium } = useApp();
  const tr = t[lang];
  const isAz = lang === "az";

  const [role, setRole]         = useState<AssistantRole>("friend");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id:"1", role:"assistant", content:tr.chatWelcome, timestamp:new Date() },
  ]);
  const [input, setInput]       = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { refreshPremium(); }, [refreshPremium]);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages, isTyping]);

  async function sendMessage() {
    if (!input.trim() || !weather || isTyping) return;
    const userContent = input.trim();
    const userMsg: ChatMessage = {
      id: Date.now().toString(), role:"user",
      content: userContent, timestamp: new Date(),
    };
    setMessages(p => [...p, userMsg]);
    setInput(""); setIsTyping(true); setError(null);

    const historyForAPI = [...messages, userMsg]
      .filter(m => m.id !== "1")
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const isDevDemo = !session?.access_token && isPremium;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization:`Bearer ${session.access_token}` } : {}),
          ...(isDevDemo ? { "X-Dev-Premium": "1" } : {}),
        },
        body: JSON.stringify({
          messages: historyForAPI, role, lang,
          weatherContext: {
            city: weather.current.city, temp: weather.current.temp,
            description: weather.current.description,
            humidity: weather.current.humidity, windSpeed: weather.current.windSpeed,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? "Xəta");
      setMessages(p => [...p, {
        id:(Date.now()+1).toString(), role:"assistant",
        content:data.content, timestamp:new Date(),
      }]);
    } catch {
      setError(isAz ? "Cavab alınmadı. Yenidən cəhd edin."
                    : "Failed to get response. Please try again.");
    } finally { setIsTyping(false); }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  /* ── Premium yüklənir ────────────────────────────────────────────── */
  if (!isPremium && premiumLoading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 size={28} className="animate-spin" style={{ color:C.dim }}/>
    </div>
  );

  /* ── Premium deyil — upsell ──────────────────────────────────────── */
  if (!isPremium) return (
    <motion.div initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}
      transition={{ duration:0.4 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center"
      style={{ gap:20, fontFamily:FJ }}>
      <motion.div animate={{ y:[0,-9,0] }}
        transition={{ repeat:Infinity, duration:3.5, ease:"easeInOut" }}
        className="w-20 h-20 rounded-2xl flex items-center justify-center"
        style={{ background:"rgba(75,142,239,0.12)", border:`1px solid ${C.border}`,
          boxShadow:"0 8px 32px rgba(75,142,239,0.12)" }}>
        <MessageSquare size={36} strokeWidth={1.4} style={{ color:C.accent }}/>
      </motion.div>
      <div>
        <h2 style={{ fontSize:20, fontWeight:700, color:C.text, fontFamily:FV }}>
          {tr.chatTitle}
        </h2>
        <p style={{ fontSize:13, marginTop:8, maxWidth:260, lineHeight:1.6, color:C.muted }}>
          {tr.premiumRequired}
        </p>
      </div>
      <Link href="/premium"
        className="flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm text-black transition-all hover:-translate-y-0.5"
        style={{ background:"linear-gradient(135deg,#f59e0b,#f97316)",
          boxShadow:"0 6px 24px rgba(245,158,11,0.28)" }}>
        <Crown size={14} strokeWidth={2.5}/> {tr.unlockPremium}
      </Link>
    </motion.div>
  );

  const currentRole = roles.find(r => r.id === role);

  return (
    <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}
      transition={{ duration:0.35 }}
      style={{ display:"flex", flexDirection:"column",
        height:"calc(100vh - 10rem)", fontFamily:FJ }}>

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <p style={{ fontSize:10, color:C.dim, textTransform:"uppercase",
            letterSpacing:"0.18em", fontWeight:700 }}>
            {isAz ? "AI Söhbəti" : "AI Chat"}
          </p>
          <h1 style={{ fontSize:22, fontWeight:700, color:C.text, letterSpacing:"-0.02em",
            marginTop:2, fontFamily:FV }}>
            {weather?.current.city ?? "—"}
          </h1>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
          style={glass({ borderRadius:12, padding:"6px 12px" })}>
          <span style={{ fontSize:14 }}>{currentRole?.emoji}</span>
          <span style={{ fontSize:12, fontWeight:600, color:C.muted }}>
            {isAz ? currentRole?.labelAz : currentRole?.labelEn}
          </span>
        </div>
      </div>

      {/* ── Rol seçici ──────────────────────────────────────────────── */}
      <div className="flex gap-1.5 mb-3 overflow-x-auto scrollbar-none pb-0.5">
        {roles.map(r => (
          <motion.button key={r.id} whileTap={{ scale:0.93 }}
            onClick={() => setRole(r.id)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm whitespace-nowrap relative overflow-hidden cursor-pointer outline-none transition-colors"
            style={{ color: role===r.id ? C.text : C.dim }}>
            {role===r.id && (
              <motion.span layoutId="role-pill"
                className="absolute inset-0 rounded-xl"
                style={{ background:"rgba(75,142,239,0.14)", border:`1px solid ${C.border}` }}
                transition={{ type:"spring", bounce:0.2, duration:0.4 }}/>
            )}
            <span className="relative z-10">{r.emoji}</span>
            <span className="relative z-10 font-semibold">
              {isAz ? r.labelAz : r.labelEn}
            </span>
          </motion.button>
        ))}
      </div>

      {/* ── Mesajlar ────────────────────────────────────────────────── */}
      <div style={{ flex:1, overflowY:"auto", marginBottom:12 }}
        className="scrollbar-none">
        <div className="space-y-3 pr-1">
          <AnimatePresence initial={false}>
            {messages.map(msg => (
              <motion.div key={msg.id}
                initial={{ opacity:0, y:10, scale:0.97 }}
                animate={{ opacity:1, y:0, scale:1 }}
                transition={{ duration:0.22 }}
                className={`flex ${msg.role==="user" ? "justify-end" : "justify-start"}`}>

                {msg.role==="assistant" && (
                  <span style={{ fontSize:18, marginRight:8, marginTop:4,
                    flexShrink:0, userSelect:"none" }}>
                    {currentRole?.emoji ?? "🤖"}
                  </span>
                )}

                <div style={{
                  maxWidth:"80%", padding:"10px 16px", fontSize:13,
                  lineHeight:1.55,
                  ...(msg.role==="user"
                    ? { background:C.grad, color:"#fff",
                        borderRadius:"16px 16px 4px 16px" }
                    : { ...glass({ borderRadius:"16px 16px 16px 4px",
                          padding:"10px 16px", boxShadow:"none" }),
                        color:C.muted }),
                }}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {isTyping && (
            <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
              className="flex justify-start">
              <span style={{ fontSize:18, marginRight:8, userSelect:"none" }}>
                {currentRole?.emoji ?? "🤖"}
              </span>
              <div style={{ ...glass({ borderRadius:"16px 16px 16px 4px",
                padding:"10px 16px", boxShadow:"none" }),
                display:"flex", gap:6, alignItems:"center" }}>
                {[0, 150, 300].map(delay => (
                  <motion.span key={delay}
                    style={{ width:7, height:7, borderRadius:"50%",
                      background:C.accent, display:"inline-block" }}
                    animate={{ y:[0,-5,0] }}
                    transition={{ repeat:Infinity, duration:0.8, delay:delay/1000 }}/>
                ))}
              </div>
            </motion.div>
          )}

          {/* Xəta */}
          {error && (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
              style={{ textAlign:"center", fontSize:13, padding:"8px 16px",
                borderRadius:14, background:"rgba(239,68,68,0.10)",
                border:"1px solid rgba(239,68,68,0.22)", color:"rgba(252,165,165,0.90)" }}>
              {error}
            </motion.div>
          )}

          <div ref={bottomRef}/>
        </div>
      </div>

      {/* ── Input barı ──────────────────────────────────────────────── */}
      <div className="flex gap-2">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tr.typeMessage}
          rows={1}
          className="flex-1 resize-none outline-none transition-all"
          style={{ ...glass({ borderRadius:16, padding:"10px 16px",
            boxShadow:"0 0 0 0 transparent" }),
            color:C.text, fontSize:13 }}
          onFocus={e => {
            e.currentTarget.style.borderColor="rgba(75,142,239,0.50)";
            e.currentTarget.style.boxShadow="0 0 0 3px rgba(75,142,239,0.12)";
          }}
          onBlur={e => {
            e.currentTarget.style.borderColor=C.border;
            e.currentTarget.style.boxShadow="0 4px 24px rgba(0,0,0,0.28)";
          }}
        />
        <motion.button whileTap={{ scale:0.92 }}
          onClick={sendMessage}
          disabled={!input.trim() || isTyping}
          className="text-white rounded-2xl px-4 cursor-pointer disabled:cursor-not-allowed flex items-center justify-center disabled:opacity-30 transition-all"
          style={{ background:C.grad, boxShadow:"0 4px 18px rgba(75,142,239,0.30)",
            minWidth:48 }}>
          <Send size={16} strokeWidth={2}/>
        </motion.button>
      </div>

    </motion.div>
  );
}

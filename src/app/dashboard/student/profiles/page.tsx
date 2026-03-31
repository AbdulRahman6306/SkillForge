"use client";

import { useState, useEffect } from "react";
import { ExternalLink, RefreshCw, CheckCircle2, Plus, Zap } from "lucide-react";

const platforms = [
  {
    id: "leetcodeUrl", name: "LeetCode",
    accent: "#f59e0b", accentBg: "rgba(245,158,11,0.08)", accentBorder: "rgba(245,158,11,0.2)",
    placeholder: "https://leetcode.com/username",
    stats: { solved: 142, rank: "#12,408", badge: "Knight" },
    icon: (
      <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H19.922a1.38 1.38 0 0 0 1.382-1.382 1.38 1.38 0 0 0-1.382-1.382z" fill="#f59e0b"/>
      </svg>
    ),
  },
  {
    id: "hackerrankUrl", name: "HackerRank",
    accent: "#22c55e", accentBg: "rgba(34,197,94,0.08)", accentBorder: "rgba(34,197,94,0.2)",
    placeholder: "https://hackerrank.com/username",
    stats: { solved: 87, rank: "5★ Gold", badge: "Problem Solver" },
    icon: (
      <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <path d="M12 0c1.285 0 9.75 4.886 10.392 6 .645 1.115.645 10.885 0 12S13.287 24 12 24C10.714 24 2.25 19.114 1.608 18 .963 16.885.963 7.115 1.608 6 2.25 4.886 10.715 0 12 0zm2.295 6.799c-.141 0-.258.115-.258.258v3.875H9.963V7.057a.258.258 0 0 0-.516 0v9.886c0 .141.115.258.258.258.141 0 .258-.117.258-.258v-3.875h4.074v3.875c0 .141.117.258.258.258.143 0 .258-.117.258-.258V7.057a.256.256 0 0 0-.258-.258z" fill="#22c55e"/>
      </svg>
    ),
  },
  {
    id: "codechefUrl", name: "CodeChef",
    accent: "#d97706", accentBg: "rgba(217,119,6,0.08)", accentBorder: "rgba(217,119,6,0.2)",
    placeholder: "https://codechef.com/users/username",
    stats: { solved: 63, rank: "4★", badge: "Contributor" },
    icon: (
      <svg viewBox="0 0 50 50" width="20" height="20" fill="#d97706">
        <path d="M25 2C12.3 2 2 12.3 2 25s10.3 23 23 23 23-10.3 23-23S37.7 2 25 2zm0 4c3.9 0 7.5 1.1 10.5 3.1L10.1 35.5A18.9 18.9 0 0 1 6 25c0-10.5 8.5-19 19-19zm0 38c-3.9 0-7.5-1.1-10.5-3.1l25.4-26.4A18.9 18.9 0 0 1 44 25c0 10.5-8.5 19-19 19z"/>
      </svg>
    ),
  },
  {
    id: "codeforcesUrl", name: "Codeforces",
    accent: "#3b82f6", accentBg: "rgba(59,130,246,0.08)", accentBorder: "rgba(59,130,246,0.2)",
    placeholder: "https://codeforces.com/profile/username",
    stats: { solved: 201, rank: "Specialist", badge: "Rated 1580" },
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="#3b82f6">
        <path d="M4.5 7.5C5.328 7.5 6 8.172 6 9v10.5c0 .828-.672 1.5-1.5 1.5h-3C.672 21 0 20.328 0 19.5V9c0-.828.672-1.5 1.5-1.5h3zm9-4.5c.828 0 1.5.672 1.5 1.5V19.5c0 .828-.672 1.5-1.5 1.5h-3c-.828 0-1.5-.672-1.5-1.5V4.5C9 3.672 9.672 3 10.5 3h3zm9 7.5c.828 0 1.5.672 1.5 1.5v9c0 .828-.672 1.5-1.5 1.5h-3c-.828 0-1.5-.672-1.5-1.5V12c0-.828.672-1.5 1.5-1.5h3z"/>
      </svg>
    ),
  },
];

export default function ProfilesPage() {
  const [links, setLinks] = useState<Record<string, string>>({ leetcodeUrl: "", hackerrankUrl: "", codechefUrl: "", codeforcesUrl: "" });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profiles")
      .then(res => res.json())
      .then(data => {
        if (data.profile) {
          setLinks({
            leetcodeUrl: data.profile.leetcodeUrl || "",
            hackerrankUrl: data.profile.hackerrankUrl || "",
            codechefUrl: data.profile.codechefUrl || "",
            codeforcesUrl: data.profile.codeforcesUrl || ""
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/profiles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(links)
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error("Failed to save profiles:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch("/api/sync", { method: "POST" });
    } catch (error) {
      console.error("Sync failed:", error);
    } finally {
      setSyncing(false);
    }
  };

  const linkedCount = Object.values(links).filter(Boolean).length;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "white" }} className="w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=DM+Mono:wght@400;500&display=swap');
        input::placeholder { color: #1e293b; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:.5; } }
        .row-item { transition: background 0.15s ease; }
        .row-item:hover { background: rgba(255,255,255,0.025) !important; }
        .save-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
        .save-btn { transition: all 0.2s; }
        .sync-btn:hover { background: rgba(52,211,153,0.12) !important; }
        .sync-btn { transition: all 0.2s; }
      `}</style>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 720, margin: "0 auto", padding: "16px 0" }}>

        {/* Header */}
        <div style={{ marginBottom: 36, animation: "fadeSlideUp 0.6s ease both" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <Zap size={13} color="#34d399" />
            <span style={{ color: "#34d399", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>Profile Integrations</span>
          </div>
          <h1 style={{ fontSize: 34, fontWeight: 800, background: "linear-gradient(130deg, #34d399 0%, #0d9488 60%, #6366f1 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.6px", lineHeight: 1.15, marginBottom: 10 }}>
            Linked Coding Profiles
          </h1>
          <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.7, maxWidth: 460 }}>
            Connect your external accounts to automatically sync your problem-solving progress across all platforms.
          </p>

          {/* Connection status strip */}
          <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 20 }}>
            {platforms.map(p => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: links[p.id] ? p.accent : "rgba(255,255,255,0.1)", boxShadow: links[p.id] ? `0 0 8px ${p.accent}` : "none", transition: "all 0.3s" }} />
                <span style={{ fontSize: 11, color: links[p.id] ? "#94a3b8" : "#1e293b", fontWeight: 500 }}>{p.name}</span>
              </div>
            ))}
            <span style={{ marginLeft: "auto", fontSize: 12, color: "#334155", fontWeight: 600 }}>{linkedCount}/4 active</span>
          </div>
        </div>

        {/* Main card */}
        <div style={{ borderRadius: 22, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.025)", backdropFilter: "blur(24px)", overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", animation: "fadeSlideUp 0.6s ease 0.1s both" }}>

          {/* Card header */}
          <div style={{ padding: "20px 28px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(255,255,255,0.01)" }}>
            <div>
              <p style={{ color: "#e2e8f0", fontWeight: 700, fontSize: 15, letterSpacing: "-0.2px" }}>Platform Integration</p>
              <p style={{ color: "#334155", fontSize: 12, marginTop: 3 }}>Auto-syncs daily at midnight UTC</p>
            </div>
            <button className="sync-btn" onClick={handleSync} style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 10, background: "rgba(52,211,153,0.07)", border: "1px solid rgba(52,211,153,0.15)", color: syncing ? "#34d399" : "#4ade80", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
              <RefreshCw size={13} style={{ animation: syncing ? "spin 0.9s linear infinite" : "none", color: syncing ? "#34d399" : "#4ade80" }} />
              {syncing ? "Syncing…" : "Sync Now"}
            </button>
          </div>

          {/* Platform rows */}
          {platforms.map((p, i) => {
            const hasLink = !!links[p.id];
            const isFocused = focused === p.id;
            const isHovered = hovered === p.id;
            return (
              <div key={p.id} className="row-item"
                onMouseEnter={() => setHovered(p.id)} onMouseLeave={() => setHovered(null)}
                style={{ padding: "20px 28px", borderBottom: i < platforms.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", display: "grid", gridTemplateColumns: "48px 1fr auto", alignItems: "center", gap: 18 }}>

                {/* Icon bubble */}
                <div style={{ width: 48, height: 48, borderRadius: 14, background: hasLink ? p.accentBg : "rgba(255,255,255,0.04)", border: `1px solid ${hasLink ? p.accentBorder : "rgba(255,255,255,0.06)"}`, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.3s", boxShadow: hasLink ? `0 0 16px ${p.accent}20` : "none" }}>
                  {p.icon}
                </div>

                {/* Input + label */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                    <span style={{ color: "#cbd5e1", fontSize: 13, fontWeight: 600 }}>{p.name}</span>
                    {hasLink && (
                      <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "rgba(52,211,153,0.1)", color: "#34d399", border: "1px solid rgba(52,211,153,0.2)", fontWeight: 700, letterSpacing: "0.03em" }}>
                        ● CONNECTED
                      </span>
                    )}
                    {hasLink && (
                      <span style={{ marginLeft: "auto", fontSize: 11, color: p.accent, fontFamily: "'DM Mono', monospace", fontWeight: 500 }}>
                        {p.stats.solved} solved · {p.stats.rank}
                      </span>
                    )}
                  </div>
                  <div style={{ position: "relative" }}>
                    <input
                      id={`input-${p.id}`}
                      type="url"
                      value={links[p.id] || ""}
                      onChange={e => setLinks({ ...links, [p.id]: e.target.value })}
                      onFocus={() => setFocused(p.id)}
                      onBlur={() => setFocused(null)}
                      placeholder={p.placeholder}
                      style={{ width: "100%", background: isFocused ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.3)", border: `1px solid ${isFocused ? p.accent + "60" : hasLink ? p.accent + "25" : "rgba(255,255,255,0.06)"}`, borderRadius: 11, padding: "10px 40px 10px 14px", color: "#e2e8f0", fontSize: 12, outline: "none", transition: "all 0.2s", fontFamily: "'DM Mono', monospace", letterSpacing: "0.01em" }}
                    />
                    {hasLink && <CheckCircle2 size={15} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: "#34d399" }} />}
                  </div>
                </div>

                {/* Action */}
                {hasLink ? (
                  <a href={links[p.id]?.startsWith('http') ? links[p.id] : `https://${links[p.id]}`} target="_blank" rel="noreferrer"
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 10, background: p.accentBg, border: `1px solid ${p.accentBorder}`, color: p.accent, fontSize: 12, fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}>
                    <ExternalLink size={13} /> View
                  </a>
                ) : (
                  <button onClick={() => {
                      const el = document.getElementById(`input-${p.id}`);
                      if (el) el.focus();
                    }}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 14px", borderRadius: 10, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "#475569", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "'DM Sans', sans-serif" }}>
                    <Plus size={13} /> Add
                  </button>
                )}
              </div>
            );
          })}

          {/* Footer */}
          <div style={{ padding: "18px 28px", borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.15)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <p style={{ color: "#1e293b", fontSize: 12 }}>Last synced: <span style={{ color: "#334155" }}>Today at 00:00 UTC</span></p>
            <button className="save-btn" onClick={handleSave} disabled={saving}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 26px", borderRadius: 12, background: saved ? "rgba(52,211,153,0.15)" : "linear-gradient(135deg, #059669, #0d9488)", border: saved ? "1px solid rgba(52,211,153,0.3)" : "1px solid transparent", color: saved ? "#34d399" : "white", fontWeight: 800, fontSize: 13, cursor: "pointer", boxShadow: saved ? "none" : "0 6px 24px rgba(5,150,105,0.35)", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.1px" }}>
              {saving
                ? <div style={{ width: 15, height: 15, border: "2px solid rgba(255,255,255,0.25)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                : saved
                  ? <><CheckCircle2 size={15} /> Saved!</>
                  : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Info note */}
        <div style={{ marginTop: 16, padding: "13px 18px", borderRadius: 12, background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.12)", display: "flex", gap: 10, alignItems: "flex-start", animation: "fadeSlideUp 0.6s ease 0.2s both" }}>
          <Zap size={14} color="#818cf8" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.65 }}>
            Once linked, your solved problems will auto-update on your <span style={{ color: "#a5b4fc", fontWeight: 600 }}>DSA Roadmap</span> and <span style={{ color: "#a5b4fc", fontWeight: 600 }}>Progress Dashboard</span> every day.
          </p>
        </div>
      </div>
    </div>
  );
}

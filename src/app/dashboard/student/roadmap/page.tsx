"use client";

import { useState, useEffect } from "react";
import { Layers, List, Network, Box, Hash, Lock, ChevronRight, CheckCircle2, HelpCircle, TrendingUp, Zap, ExternalLink, Star } from "lucide-react";

function ArcRing({ pct, accent, size = 60 }: { pct: number, accent: string, size?: number }) {
  const r = 24, cx = 30, cy = 30;
  const circ = 2 * Math.PI * r;
  const filled = (pct / 100) * circ;
  return (
    <svg width={size} height={size} viewBox="0 0 60 60">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4.5" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={accent} strokeWidth="4.5"
        strokeDasharray={`${filled} ${circ - filled}`} strokeLinecap="round"
        transform="rotate(-90 30 30)" style={{ transition: "stroke-dasharray 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="white" fontSize="10.5" fontWeight="700">{pct}%</text>
    </svg>
  );
}

import { categories } from "@/lib/problems";

const diffColor: Record<string, string> = { Easy: "#34d399", Medium: "#fb923c", Hard: "#f87171" };
const totalProblems = categories.reduce((a, c) => a + c.total, 0);

export default function RoadmapPage() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [solvedUrls, setSolvedUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/progress")
      .then(res => res.json())
      .then(data => {
        if (data.solvedUrls) setSolvedUrls(data.solvedUrls);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleStatus = async (e: React.MouseEvent, p: any, cat: any) => {
    e.preventDefault(); 
    const isDone = solvedUrls.includes(p.url);
    const newSolved = isDone ? solvedUrls.filter(u => u !== p.url) : [...solvedUrls, p.url];
    setSolvedUrls(newSolved);

    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: p.title,
          url: p.url,
          category: cat.title,
          difficulty: p.diff,
          done: !isDone
        })
      });
    } catch (error) {
      setSolvedUrls(solvedUrls);
    }
  };

  const dynamicCategories = categories.map(cat => ({
    ...cat,
    solved: cat.problems.filter(p => solvedUrls.includes(p.url)).length
  }));

  const totalSolved = dynamicCategories.reduce((a, c) => a + c.solved, 0);
  const overallPct = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "white" }} className="w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=DM+Mono:wght@400;500&display=swap');
        @keyframes fadeSlideUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shimmer { 0%,100% { opacity:0.5; } 50% { opacity:1; } }
        .cat-card { transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease; }
        .prob-row:hover span { color: #e2e8f0 !important; }
        .prob-row { transition: background 0.15s; }
        .prob-row:hover { background: rgba(255,255,255,0.03); }
      `}</style>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1080, margin: "0 auto", padding: "16px 0" }}>

        {/* Header */}
        <div style={{ marginBottom: 40, animation: "fadeSlideUp 0.6s ease both" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 12 }}>
            <Zap size={13} color="#818cf8" />
            <span style={{ color: "#818cf8", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>Structured Learning Path</span>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, background: "linear-gradient(130deg, #818cf8 0%, #6366f1 50%, #a78bfa 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.7px", lineHeight: 1.15, marginBottom: 10 }}>
            DSA Mastery Roadmap
          </h1>
          <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.7, maxWidth: 480, marginBottom: 24 }}>
            A structured path to conquer Data Structures & Algorithms and ace your technical interviews.
          </p>

          {/* Overall progress bar */}
          <div style={{ padding: "18px 22px", borderRadius: 16, background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 20, maxWidth: 560 }}>
            <div style={{ flex: 1 }}>
              {totalSolved > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600 }}>Overall Progress</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#34d399", fontSize: 12, fontWeight: 700 }}>
                    <TrendingUp size={12} /> Recent Activity
                  </div>
                </div>
              )}
              {totalSolved === 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600 }}>Get Started</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, color: "#cbd5e1", fontSize: 12, fontWeight: 700 }}>
                    <Zap size={12} /> Begin your journey
                  </div>
                </div>
              )}
              <div style={{ height: 6, borderRadius: 10, background: "rgba(255,255,255,0.05)", overflow: "hidden", marginBottom: 8 }}>
                <div style={{ width: `${overallPct}%`, height: "100%", borderRadius: 10, background: "linear-gradient(90deg, #6366f1, #a78bfa)", transition: "width 1.2s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#334155", fontSize: 11 }}>{totalSolved} problems solved</span>
                <span style={{ color: "#6366f1", fontSize: 11, fontWeight: 700 }}>{overallPct}% complete</span>
              </div>
            </div>
            <div style={{ textAlign: "center", flexShrink: 0 }}>
              <p style={{ color: "white", fontSize: 26, fontWeight: 800, fontFamily: "'DM Mono', monospace", letterSpacing: "-1px" }}>{totalSolved}<span style={{ color: "#334155", fontSize: 14 }}>/{totalProblems}</span></p>
              <p style={{ color: "#475569", fontSize: 10, marginTop: 2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Total Solved</p>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16, marginBottom: 20, opacity: loading ? 0.5 : 1, transition: "opacity 0.3s" }}>
          {dynamicCategories.map((cat, idx) => {
            const pct = Math.round((cat.solved / cat.total) * 100);
            const isHov = hovered === cat.id;
            return (
              <div key={cat.id} className="cat-card"
                onMouseEnter={() => setHovered(cat.id)} onMouseLeave={() => setHovered(null)}
                style={{ display: "flex", flexDirection: "column", borderRadius: 20, border: `1px solid ${isHov ? cat.accentBorder : "rgba(255,255,255,0.06)"}`, background: isHov ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.02)", backdropFilter: "blur(16px)", overflow: "hidden", transform: isHov ? "translateY(-4px)" : "none", boxShadow: isHov ? `0 16px 48px ${cat.accent}15` : "none", animation: `fadeSlideUp 0.5s ease ${idx * 0.07}s both` }}>

                {/* Top section */}
                <div style={{ padding: "22px 22px 16px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
                    <div style={{ width: 46, height: 46, borderRadius: 13, background: cat.accentBg, border: `1px solid ${cat.accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: isHov ? `0 0 20px ${cat.accent}20` : "none", transition: "box-shadow 0.25s" }}>
                      <cat.Icon size={21} color={cat.accent} />
                    </div>
                    <ArcRing pct={pct} accent={cat.accent} />
                  </div>

                  <h3 style={{ color: "#f1f5f9", fontSize: 16, fontWeight: 800, letterSpacing: "-0.3px", marginBottom: 4 }}>{cat.title}</h3>
                  <p style={{ color: "#475569", fontSize: 12, lineHeight: 1.5, marginBottom: 14 }}>{cat.desc}</p>

                  {/* Progress bar */}
                  <div style={{ height: 3, borderRadius: 6, background: "rgba(255,255,255,0.05)", overflow: "hidden", marginBottom: 5 }}>
                    <div style={{ width: `${pct}%`, height: "100%", borderRadius: 6, background: `linear-gradient(90deg, ${cat.accent}88, ${cat.accent})`, transition: "width 1.2s ease" }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#334155", fontSize: 11 }}>{cat.solved} / {cat.total} solved</span>
                    <span style={{ color: cat.accent, fontSize: 11, fontWeight: 700 }}>{cat.total - cat.solved} remaining</span>
                  </div>
                </div>

                {/* Divider */}
                <div style={{ height: 1, background: "rgba(255,255,255,0.04)", margin: "0 22px" }} />

                {/* Problem list */}
                <div style={{ padding: "14px 22px", flex: 1, display: "flex", flexDirection: "column" }}>
                  {cat.problems.slice(0, 6).map((p, i) => {
                    const isDone = solvedUrls.includes(p.url);
                    return (
                    <a key={i} href={p.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                      <div className="prob-row" style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 8px", borderRadius: 8, marginBottom: 2, cursor: "pointer" }}>
                        <div onClick={(e) => toggleStatus(e, p, cat)} style={{ display: 'flex', alignItems: 'center' }}>
                          {isDone
                            ? <CheckCircle2 size={16} color="#34d399" style={{ flexShrink: 0 }} />
                            : <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.4)", flexShrink: 0, transition: 'border-color 0.2s' }} 
                                   onMouseEnter={(e) => e.currentTarget.style.borderColor = '#34d399'} 
                                   onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)'} />}
                        </div>
                        <div style={{ flex: 1, display: "flex", alignItems: "center", minWidth: 0 }}>
                          <span style={{ 
                            fontSize: 13, 
                            color: isDone ? "#64748b" : "#f1f5f9", 
                            textDecorationLine: isDone ? "line-through" : "none", 
                            textDecorationColor: "#1e293b", 
                            transition: "color 0.15s",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            display: "block",
                            width: "100%"
                          }}>
                            {p.title}
                          </span>
                        </div>
                        <span style={{ fontSize: 10, fontWeight: 700, color: diffColor[p.diff], fontFamily: "'DM Mono', monospace" }}>{p.diff}</span>
                        <ExternalLink size={12} color="#475569" className="hover:text-white transition-colors" />
                      </div>
                    </a>
                  )})}
                </div>

                {/* CTA */}
                {cat.problems.length > 6 && (
                  <div style={{ padding: "0 22px 18px", marginTop: "auto" }}>
                    <a href={`/dashboard/student/roadmap/${cat.id}`} style={{ textDecoration: 'none' }}>
                      <button 
                        style={{ width: "100%", padding: "9px 0", borderRadius: 11, background: isHov ? cat.accentBg : "rgba(255,255,255,0.03)", border: `1px solid ${isHov ? cat.accentBorder : "rgba(255,255,255,0.06)"}`, color: isHov ? cat.accent : "#475569", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif" }}
                      >
                        View All {cat.total} Problems
                        <ChevronRight size={13} style={{ transition: 'transform 0.2s' }} />
                      </button>
                    </a>
                  </div>
                )}
              </div>
            );
          })}

          {/* Locked card */}
          <div style={{ borderRadius: 20, border: "1px dashed rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.01)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center", minHeight: 280, animation: `fadeSlideUp 0.5s ease ${categories.length * 0.07}s both` }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, animation: "shimmer 3s ease infinite" }}>
              <Lock size={20} color="#1e293b" />
            </div>
            <p style={{ color: "#475569", fontSize: 15, fontWeight: 800, letterSpacing: "-0.2px", marginBottom: 6 }}>Advanced Algorithms</p>
            <p style={{ color: "#1e293b", fontSize: 12, lineHeight: 1.6, maxWidth: 180 }}>Complete 3 more categories to unlock this module</p>
            <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 20, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
              {[0,1,2,3,4].map(i => <Star key={i} size={10} color={i < 2 ? "#6366f1" : "#1e293b"} fill={i < 2 ? "#6366f1" : "transparent"} />)}
              <span style={{ color: "#334155", fontSize: 10, fontWeight: 600, marginLeft: 4 }}>2 / 5 unlocked</span>
            </div>
          </div>
        </div>

        {/* Help note */}
        <div style={{ padding: "16px 20px", borderRadius: 14, background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.13)", display: "flex", gap: 14, alignItems: "flex-start", animation: "fadeSlideUp 0.6s ease 0.4s both" }}>
          <HelpCircle size={16} color="#818cf8" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.7 }}>
            Progress syncs automatically when your coding profiles are linked. Head to <span style={{ color: "#a5b4fc", fontWeight: 700, cursor: "pointer" }}>Coding Profiles</span> to connect LeetCode, HackerRank, or CodeStudio and have completed problems checked off automatically.
          </p>
        </div>
      </div>
    </div>
  );
}

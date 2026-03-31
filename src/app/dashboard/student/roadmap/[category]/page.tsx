"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { categories } from "@/lib/problems";
import { CheckCircle2, ExternalLink, ArrowLeft, Zap, TrendingUp } from "lucide-react";
import Link from "next/link";

const diffColor: Record<string, string> = { Easy: "#34d399", Medium: "#fb923c", Hard: "#f87171" };

export default function CategoryPage() {
  const { category } = useParams();
  const router = useRouter();
  
  const [solvedUrls, setSolvedUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Find the category based on the ID in the URL
  const cat = categories.find(c => c.id === category);

  useEffect(() => {
    // 1. Fetch current progress state
    const fetchProgress = async () => {
      try {
        const res = await fetch("/api/progress");
        const data = await res.json();
        if (data.solvedUrls) setSolvedUrls(data.solvedUrls);
      } catch (err) {
        console.error("Failed to fetch progress", err);
      } finally {
        setLoading(false);
      }
    };
    
    // 2. Trigger a background sync from linked profiles
    // It's fire-and-forget. If it finds new solves, it won't instantly update the page
    // but the next load (or explicit refresh) will show it.
    const runBackgroundSync = async () => {
      try {
        const res = await fetch("/api/sync", { method: "POST" });
        const data = await res.json();
        // If sync found new problems, silently refresh the progress list
        if (data.success && data.newSolves && data.newSolves > 0) {
           fetchProgress(); 
        }
      } catch (error) {
         // Silently fail sync
      }
    };

    fetchProgress();
    runBackgroundSync();
  }, []);

  if (!cat) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Category not found</h2>
          <button onClick={() => router.back()} className="text-indigo-400 hover:text-indigo-300">← Go Back</button>
        </div>
      </div>
    );
  }

  const toggleStatus = async (e: React.MouseEvent, p: any) => {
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
      setSolvedUrls(solvedUrls); // revert on error
    }
  };

  const solvedCount = cat.problems.filter(p => solvedUrls.includes(p.url)).length;
  const pct = Math.round((solvedCount / cat.problems.length) * 100);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: "white" }} className="w-full min-h-screen pb-20">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800&family=DM+Mono:wght@400;500&display=swap');
        @keyframes fadeSlideUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        .prob-row:hover span { color: #e2e8f0 !important; }
        .prob-row { transition: background 0.15s, transform 0.2s, box-shadow 0.2s; }
        .prob-row:hover { background: rgba(255,255,255,0.04); transform: translateX(4px); }
      `}</style>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1080, margin: "0 auto", padding: "16px 0" }}>
        
        {/* Navigation */}
        <div style={{ animation: "fadeSlideUp 0.6s ease both" }}>
          <Link href="/dashboard/student/roadmap" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#94a3b8", fontSize: 13, fontWeight: 600, marginBottom: 24, transition: "color 0.2s", textDecoration: "none" }} className="hover:text-white">
            <ArrowLeft size={16} /> Back to Roadmap
          </Link>
        </div>

        {/* Header */}
        <div style={{ marginBottom: 40, animation: "fadeSlideUp 0.6s ease 0.1s both", padding: "32px 40px", borderRadius: 24, background: cat.accentBg, border: `1px solid ${cat.accentBorder}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20, flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: cat.accent, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 20px ${cat.accent}40` }}>
                  <cat.Icon size={20} color="white" />
                </div>
                <span style={{ color: cat.accent, fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>Mastery Module</span>
              </div>
              <h1 style={{ fontSize: 38, fontWeight: 800, color: "white", letterSpacing: "-0.8px", lineHeight: 1.15, marginBottom: 8 }}>
                {cat.title}
              </h1>
              <p style={{ color: "#94a3b8", fontSize: 15, maxWidth: 600 }}>
                {cat.desc}. Complete all {cat.problems.length} challenges to unlock your mastery badge.
              </p>
            </div>

            {/* Progress Stats */}
            <div style={{ background: "rgba(0,0,0,0.2)", padding: "20px 24px", borderRadius: 16, minWidth: 240, border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>Your Progress</span>
                <span style={{ color: cat.accent, fontSize: 13, fontWeight: 700 }}>{solvedCount} / {cat.problems.length}</span>
              </div>
              <div style={{ height: 8, borderRadius: 10, background: "rgba(255,255,255,0.05)", overflow: "hidden", marginBottom: 10 }}>
                <div style={{ width: `${pct}%`, height: "100%", borderRadius: 10, background: cat.accent, transition: "width 1.2s cubic-bezier(0.4, 0, 0.2, 1)" }} />
              </div>
              <p style={{ fontSize: 24, fontWeight: 800, fontFamily: "'DM Mono', monospace", color: "white", textAlign: "right" }}>{pct}%</p>
            </div>
          </div>
        </div>

        {/* Problem List */}
        <div style={{ animation: "fadeSlideUp 0.6s ease 0.2s both", opacity: loading ? 0.5 : 1, transition: "opacity 0.3s" }}>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, padding: "0 10px" }}>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: "white" }}>Challenges</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: diffColor.Easy }}/> <span style={{ fontSize: 12, color: "#94a3b8" }}>Easy</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: diffColor.Medium }}/> <span style={{ fontSize: 12, color: "#94a3b8" }}>Medium</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: "50%", background: diffColor.Hard }}/> <span style={{ fontSize: 12, color: "#94a3b8" }}>Hard</span></div>
            </div>
          </div>

          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 20, overflow: "hidden", backdropFilter: "blur(16px)" }}>
            {cat.problems.map((p, i) => {
              const isDone = solvedUrls.includes(p.url);
              return (
                <div key={i} style={{ borderBottom: i !== cat.problems.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                  <a href={p.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
                    <div className="prob-row" style={{ display: "flex", alignItems: "center", padding: "18px 24px", gap: 20, cursor: "pointer" }}>
                      
                      <div onClick={(e) => toggleStatus(e, p)} style={{ display: 'flex', alignItems: 'center' }}>
                        {isDone
                          ? <CheckCircle2 size={22} color="#34d399" style={{ flexShrink: 0, filter: "drop-shadow(0 0 8px rgba(52,211,153,0.4))" }} />
                          : <div style={{ width: 22, height: 22, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", flexShrink: 0, transition: 'all 0.2s', background: "rgba(0,0,0,0.2)" }} 
                                 onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#34d399'; e.currentTarget.style.background = 'rgba(52,211,153,0.1)'; }} 
                                 onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; e.currentTarget.style.background = 'rgba(0,0,0,0.2)'; }} />}
                      </div>

                      <div style={{ flex: 1 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 600, color: isDone ? "#64748b" : "#f8fafc", textDecorationLine: isDone ? "line-through" : "none", textDecorationColor: "#475569", transition: "color 0.2s", marginBottom: 2 }}>
                          {i + 1}. {p.title}
                        </h3>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <span style={{ fontSize: 12, fontWeight: 700, color: diffColor[p.diff], fontFamily: "'DM Mono', monospace" }}>{p.diff}</span>
                          <span style={{ fontSize: 12, color: "#475569" }}>•</span>
                          <span style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 4 }}><ExternalLink size={12}/> Open Challenge</span>
                        </div>
                      </div>

                    </div>
                  </a>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Code2, Target, Trophy, Flame, CheckCircle2, ExternalLink } from "lucide-react";
import Link from "next/link";
import { categories } from "@/lib/problems";

async function getStudentStats(userId: string) {
  const [solvedCount, easyCount, mediumCount, hardCount, recentActivity, profile, allProgress, totalStudents, allSolves] = await Promise.all([
    prisma.progress.count({ where: { userId, status: "SOLVED" } }),
    prisma.progress.count({ where: { userId, status: "SOLVED", problem: { difficulty: "Easy" } } }),
    prisma.progress.count({ where: { userId, status: "SOLVED", problem: { difficulty: "Medium" } } }),
    prisma.progress.count({ where: { userId, status: "SOLVED", problem: { difficulty: "Hard" } } }),
    prisma.progress.findMany({
      where: { userId, status: "SOLVED" },
      include: { problem: true },
      orderBy: { solvedAt: "desc" },
      take: 5
    }),
    prisma.profile.findUnique({
      where: { userId }
    }),
    prisma.progress.findMany({
      where: { userId, status: "SOLVED", solvedAt: { not: null } },
      select: { solvedAt: true },
      orderBy: { solvedAt: "desc" }
    }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.progress.findMany({
      where: { status: "SOLVED" },
      include: { problem: { select: { difficulty: true } } }
    })
  ]);

  let linkedcount = 0;
  if (profile) {
    if (profile.leetcodeUrl) linkedcount++;
    if (profile.hackerrankUrl) linkedcount++;
    if (profile.codechefUrl) linkedcount++;
    if (profile.codeforcesUrl) linkedcount++;
  }

  // Calculate streak
  const uniqueDates = new Set();
  allProgress.forEach(p => {
    if (p.solvedAt) {
      const d = new Date(p.solvedAt);
      uniqueDates.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`);
    }
  });

  let streak = 0;
  let currentDate = new Date();
  while (true) {
    const dStr = `${currentDate.getFullYear()}-${currentDate.getMonth()}-${currentDate.getDate()}`;
    if (uniqueDates.has(dStr)) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      // Check if they just missed today but had a streak yesterday (streak still active for today)
      if (streak === 0) {
        currentDate.setDate(currentDate.getDate() - 1);
        const yStr = `${currentDate.getFullYear()}-${currentDate.getMonth()}-${currentDate.getDate()}`;
        if (uniqueDates.has(yStr)) {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
          continue;
        }
      }
      break;
    }
  }

  // Calculate Global Rank mathematically
  const userScores = new Map<string, number>();
  
  for (const solve of allSolves) {
    const diff = solve.problem.difficulty;
    const pts = diff === "Easy" ? 10 : diff === "Medium" ? 30 : diff === "Hard" ? 80 : 0;
    userScores.set(solve.userId, (userScores.get(solve.userId) || 0) + pts);
  }

  // Ensure current user is in the map even with 0 points
  if (!userScores.has(userId)) {
    userScores.set(userId, 0);
  }

  // Sort scores descending
  const sortedScores = Array.from(userScores.entries()).sort((a, b) => b[1] - a[1]);
  
  // Find current user rank
  const rankIndex = sortedScores.findIndex(([id]) => id === userId);
  const numericRank = rankIndex !== -1 ? rankIndex + 1 : totalStudents;
  
  const rank = `${numericRank} / ${totalStudents || 1}`;
  const rankColor = numericRank === 1 ? "text-yellow-400" : numericRank <= 3 ? "text-slate-300" : "text-emerald-400";

  return { solvedCount, easyCount, mediumCount, hardCount, recentActivity, linkedcount, streak, rank, rankColor };
}

export default async function StudentDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  const stats = await getStudentStats(session.user.id);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
          Welcome back, {session.user.name?.split(" ")[0] || "Student"}
        </h1>
        <p className="text-slate-400">Keep up the momentum. Here is your DSA progress overview.</p>
      </header>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: "Total Solved", value: stats.solvedCount, icon: Target, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
          { label: "Current Streak", value: `${stats.streak} Day${stats.streak !== 1 ? 's' : ''}`, icon: Flame, color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" },
          { label: "Global Rank", value: stats.rank, icon: Trophy, color: stats.rankColor, bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
          { label: "Platforms Linked", value: stats.linkedcount > 0 ? `${stats.linkedcount}` : "None", icon: Code2, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
        ].map((stat, i) => (
          <div key={i} className={`p-6 rounded-2xl border bg-white/5 backdrop-blur-xl ${stat.border} transition-all hover:bg-white/10`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400">{stat.label}</p>
                <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Difficulty Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl">
            <h2 className="text-xl font-bold text-white mb-6">Problems Solved</h2>
            <div className="space-y-6">
              {[
                { label: "Easy", count: stats.easyCount, total: 100, color: "bg-emerald-500" },
                { label: "Medium", count: stats.mediumCount, total: 150, color: "bg-yellow-500" },
                { label: "Hard", count: stats.hardCount, total: 50, color: "bg-red-500" },
              ].map((diff) => (
                <div key={diff.label} className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="text-slate-300">{diff.label}</span>
                    <span className="text-white">{diff.count} <span className="text-slate-500">/ {diff.total}</span></span>
                  </div>
                  <div className="h-3 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className={`h-full ${diff.color} rounded-full transition-all duration-1000`} 
                      style={{ width: `${Math.min((diff.count / diff.total) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl">
            <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
            {stats.recentActivity.length === 0 ? (
              <div className="flex items-center justify-center p-8 border-2 border-dashed border-white/10 rounded-2xl">
                <p className="text-slate-400 text-sm">No recent problem solving activity found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-white">{activity.problem.title}</p>
                        <p className="text-xs text-slate-400">
                          {activity.problem.platform} • {new Date(activity.solvedAt || new Date()).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <a 
                      href={activity.problem.url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="p-2 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar / Recommended */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl border border-indigo-500/20 bg-indigo-500/5 backdrop-blur-xl">
            <h2 className="text-lg font-bold text-white mb-2">Next Steps</h2>
            <p className="text-sm text-slate-400 mb-6">Continue your DSA journey where you left off.</p>
            {stats.recentActivity.length > 0 ? (() => {
               const lastCategoryStr = stats.recentActivity[0].problem.category;
               const lastSlug = categories.find(c => c.title === lastCategoryStr)?.id || "arrays";
               return (
                 <Link href={`/dashboard/student/roadmap/${lastSlug}`} className="w-full block text-center py-3 px-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-semibold transition-colors shadow-lg shadow-indigo-500/25">
                   Resume Learning
                 </Link>
               );
            })() : (
              <Link href="/dashboard/student/roadmap/arrays" className="w-full block text-center py-3 px-4 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-semibold transition-colors shadow-lg shadow-indigo-500/25">
                 Start Learning 
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

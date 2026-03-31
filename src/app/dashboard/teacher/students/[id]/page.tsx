import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ArrowLeft, ExternalLink, Trophy, Flame, Target, Code2, Link as LinkIcon, Database, LayoutTemplate } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

// Calculate streak based on consecutive days of solving
function calculateStreak(progressList: { solvedAt: Date | null }[]) {
  if (!progressList.length) return 0;
  
  const solvedDates = progressList
    .filter(p => p.solvedAt)
    .map(p => {
      const d = new Date(p.solvedAt!);
      d.setHours(0,0,0,0);
      return d.getTime();
    })
    .sort((a, b) => b - a); // newest first

  if (!solvedDates.length) return 0;

  let streak = 1;
  const today = new Date();
  today.setHours(0,0,0,0);
  const todayTime = today.getTime();
  
  const yesterday = new Date(todayTime - 86400000);
  const yesterdayTime = yesterday.getTime();

  // If latest solve isn't today or yesterday, streak is 0
  if (solvedDates[0] !== todayTime && solvedDates[0] !== yesterdayTime) {
    return 0;
  }

  let currentDate = solvedDates[0];
  
  // Count consecutive days going backwards
  for (let i = 1; i < solvedDates.length; i++) {
    const expectedPrevDay = currentDate - 86400000;
    if (solvedDates[i] === expectedPrevDay) {
      streak++;
      currentDate = expectedPrevDay;
    } else if (solvedDates[i] < expectedPrevDay) {
      break; // Gap found
    }
    // If equal, it means multiple solves on same day, ignore and continue
  }

  return streak;
}

export default async function StudentDetailView({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  
  const { id } = await params;

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  const student = await prisma.user.findUnique({
    where: { id },
    include: {
      profile: true,
      progress: {
        where: { status: "SOLVED" },
        include: { problem: true },
        orderBy: { solvedAt: "desc" }
      }
    }
  });

  if (!student || student.role !== "STUDENT") {
    notFound();
  }

  // Calculate Rank (Position among all students by solved count)
  const allStudentsProgress = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: { id: true, _count: { select: { progress: { where: { status: "SOLVED" } } } } }
  });
  
  const sortedStudents = allStudentsProgress.sort((a, b) => b._count.progress - a._count.progress);
  const rank = sortedStudents.findIndex(s => s.id === student.id) + 1;
  const totalStudents = sortedStudents.length;

  const streak = calculateStreak(student.progress);
  const solvedCount = student.progress.length;
  const classification = solvedCount > 150 ? "Advanced" : solvedCount > 50 ? "Intermediate" : "Beginner";

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header / Breadcrumb */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/teacher/students" className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors border border-white/5">
          <ArrowLeft className="w-5 h-5 text-slate-400" />
        </Link>
        <div className="flex flex-col">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
            {student.name}
          </h1>
          <p className="text-slate-400">Student Performance Profile</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: "Total Solved", value: solvedCount, icon: Target, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
          { label: "Current Streak", value: `${streak} Day${streak !== 1 ? 's' : ''}`, icon: Flame, color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" },
          { label: "Global Rank", value: `${rank} / ${totalStudents}`, icon: Trophy, color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
          { label: "Skill Tier", value: classification, icon: Database, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        {/* Left Column: Linked Profiles */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl">
             <h2 className="text-xl font-bold text-white mb-6">Connected Platforms</h2>
             
             <div className="space-y-4">
               {/* LeetCode */}
               <div className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition">
                  <div className="flex items-center gap-3">
                    <img src="https://upload.wikimedia.org/wikipedia/commons/1/19/LeetCode_logo_black.png" alt="LeetCode" className="w-5 h-5 object-contain invert" />
                    <div>
                      <p className="text-sm font-medium text-white">LeetCode</p>
                      {student.profile?.leetcodeUrl ? (
                        <p className="text-xs text-slate-400 truncate max-w-[150px]">{student.profile.leetcodeUrl.replace("https://leetcode.com/", "").replace(/\/$/, "")}</p>
                      ) : (
                        <p className="text-xs text-slate-400 italic">Not connected</p>
                      )}
                    </div>
                  </div>
                  {student.profile?.leetcodeUrl && (
                    <a href={student.profile.leetcodeUrl} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
               </div>

               {/* HackerRank */}
               <div className="flex items-center justify-between p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-[#2EC866] rounded flex items-center justify-center font-bold text-white text-[10px]">H</div>
                    <div>
                      <p className="text-sm font-medium text-white">HackerRank</p>
                      {student.profile?.hackerrankUrl ? (
                         <p className="text-xs text-slate-400 truncate max-w-[150px]">{student.profile.hackerrankUrl.split('/').pop()}</p>
                      ) : (
                         <p className="text-xs text-slate-400 italic">Not connected</p>
                      )}
                    </div>
                  </div>
                  {student.profile?.hackerrankUrl && (
                    <a href={student.profile.hackerrankUrl} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition">
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
               </div>
             </div>
          </div>
        </div>

        {/* Right Column: Solved Questions Table */}
        <div className="lg:col-span-2">
           <div className="p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl h-full flex flex-col">
             <h2 className="text-xl font-bold text-white mb-6">Solved Questions</h2>
             
             <div className="overflow-x-auto flex-1 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 text-sm font-medium sticky top-0 bg-[#0d1017] z-10">
                      <th className="pb-4 font-semibold">Problem</th>
                      <th className="pb-4 font-semibold">Topic</th>
                      <th className="pb-4 font-semibold">Difficulty</th>
                      <th className="pb-4 font-semibold text-right">Date Solved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-sm">
                    {student.progress.length > 0 ? (
                      student.progress.map((p: any) => (
                        <tr key={p.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-4">
                            <a href={p.problem.url} target="_blank" rel="noopener noreferrer" className="text-white hover:text-indigo-400 font-medium transition-colors flex items-center gap-2 group">
                              {p.problem.title} 
                              <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-all" />
                            </a>
                          </td>
                          <td className="py-4 text-slate-400 whitespace-nowrap">
                            {p.problem.category}
                          </td>
                          <td className="py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold
                              ${p.problem.difficulty.toLowerCase() === "easy" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : 
                                p.problem.difficulty.toLowerCase() === "medium" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : 
                                "bg-red-500/10 text-red-400 border border-red-500/20"}
                            `}>
                              {p.problem.difficulty}
                            </span>
                          </td>
                          <td className="py-4 text-slate-400 whitespace-nowrap text-right">
                            {p.solvedAt ? new Date(p.solvedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : "-"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-slate-500">
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Target className="w-8 h-8 opacity-20" />
                            <p>No problems solved yet.</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
             </div>
           </div>
        </div>
        
      </div>

    </div>
  );
}

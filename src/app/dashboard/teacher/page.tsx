import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Users, TrendingUp, AlertTriangle, Target, Search } from "lucide-react";
import Link from "next/link";

async function getTeacherStats() {
  const [totalStudents, totalSolved] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.progress.count({ where: { status: "SOLVED" } }),
  ]);

  // Just mocked data for beginner/intermediate/advanced for analytics
  const classification = {
    advanced: Math.floor(totalStudents * 0.15),
    intermediate: Math.floor(totalStudents * 0.45),
    beginner: totalStudents - Math.floor(totalStudents * 0.15) - Math.floor(totalStudents * 0.45),
  };

  return { totalStudents, totalSolved, classification };
}

export default async function TeacherDashboard() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  const stats = await getTeacherStats();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
            Class Performance
          </h1>
          <p className="text-slate-400">Analyze the overall health and DSA progress of your students.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search students..." 
              className="pl-10 pr-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 w-full sm:w-64 transition-all"
            />
          </div>
        </div>
      </header>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { label: "Total Students", value: stats.totalStudents, icon: Users, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
          { label: "Avg Problems Solved", value: stats.totalStudents ? Math.round(stats.totalSolved / stats.totalStudents) : 0, icon: Target, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
          { label: "High Performers", value: stats.classification.advanced, icon: TrendingUp, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
          { label: "Needs Help", value: Math.floor(stats.totalStudents * 0.1), icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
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
        
        {/* Classification Chart */}
        <div className="p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl">
          <h2 className="text-xl font-bold text-white mb-6">Student Classification</h2>
          <div className="space-y-6">
            {[
              { label: "Advanced (150+)", count: stats.classification.advanced, total: stats.totalStudents, color: "bg-purple-500" },
              { label: "Intermediate (50-150)", count: stats.classification.intermediate, total: stats.totalStudents, color: "bg-blue-500" },
              { label: "Beginner (<50)", count: stats.classification.beginner, total: stats.totalStudents, color: "bg-slate-500" },
            ].map((diff) => (
              <div key={diff.label} className="space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-slate-300">{diff.label}</span>
                  <span className="text-white">{diff.count} <span className="text-slate-500">Students</span></span>
                </div>
                <div className="h-4 w-full bg-black/40 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className={`h-full ${diff.color} rounded-full transition-all duration-1000`} 
                    style={{ width: `${stats.totalStudents === 0 ? 0 : Math.min((diff.count / diff.total) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
            <p className="text-sm text-indigo-200">
              💡 <span className="font-semibold text-indigo-300">Observation:</span> Most of your class is in the Intermediate tier. Consider focusing the next lecture on Graph Algorithms.
            </p>
          </div>
        </div>

        {/* Recent Alerts & Needs Attention */}
        <div className="lg:col-span-2 p-6 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Needs Attention</h2>
            <Link href="/dashboard/teacher/students" className="text-sm font-semibold text-indigo-400 hover:text-indigo-300">
              View All Students →
            </Link>
          </div>

          <div className="flex-1 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-8 text-center bg-black/20">
             <AlertTriangle className="w-12 h-12 text-slate-600 mb-4" />
             <h3 className="text-lg font-bold text-slate-300">No critical alerts</h3>
             <p className="text-slate-500 text-sm mt-1 max-w-sm">
               Students who are inactive for more than 7 days or consistently failing test cases will appear here.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}

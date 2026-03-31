import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Filter } from "lucide-react";
import StudentListTable from "./StudentListTable";

async function getStudentsList() {
  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    include: {
      progress: {
        where: { status: "SOLVED" },
        include: { problem: true }
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return students.map((s: any) => {
    let easy = 0, medium = 0, hard = 0;
    
    s.progress.forEach((p: any) => {
      const diff = p.problem?.difficulty?.toLowerCase();
      if (diff === "easy") easy++;
      else if (diff === "medium") medium++;
      else if (diff === "hard") hard++;
    });

    return {
      id: s.id,
      uid: s.uid || "N/A",
      name: s.name || "Unknown",
      solvedCount: s.progress.length,
      easyCount: easy,
      mediumCount: medium,
      hardCount: hard,
      classification: s.progress.length > 150 ? "Advanced" : s.progress.length > 50 ? "Intermediate" : "Beginner",
    };
  });
}

export default async function StudentsListPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "TEACHER") {
    redirect("/login");
  }

  const students = await getStudentsList();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
            Student Analytics
          </h1>
          <p className="text-slate-400">Monitor individual progress across the entire class.</p>
        </div>
      </header>

      {/* Interactive Client Component for Search & Table rendering */}
      <StudentListTable students={students} />
    </div>
  );
}

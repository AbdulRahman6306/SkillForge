"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Filter } from "lucide-react";

type StudentProps = {
  id: string;
  uid: string;
  name: string;
  solvedCount: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  classification: string;
};

export default function StudentListTable({ students }: { students: StudentProps[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState<string>("All");

  const filteredStudents = students.filter((student) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      student.name.toLowerCase().includes(searchLower) || 
      student.uid.toLowerCase().includes(searchLower);
    const matchesTier = selectedTier === "All" || student.classification === selectedTier;
    return matchesSearch && matchesTier;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-end w-full md:w-auto gap-3">
        {/* Tier Filter Dropdown */}
        <div className="relative group">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
            <Filter className="w-4 h-4" />
          </div>
          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="pl-10 pr-8 py-2 bg-slate-900 border border-white/10 rounded-xl text-white appearance-none focus:outline-none focus:ring-2 focus:ring-emerald-500/50 w-full sm:w-40 transition-all cursor-pointer"
          >
            <option value="All">All Tiers</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          {/* Custom Dropdown Arrow */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search by name or UID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 w-full transition-all"
          />
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl overflow-hidden mt-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-white/10 bg-black/20 text-slate-400 text-sm font-semibold uppercase tracking-wider">
                <th className="p-4 sm:px-6 sm:py-5 font-semibold">Student Name</th>
                <th className="p-4 sm:px-6 sm:py-5 font-semibold">Problems Solved</th>
                <th className="p-4 sm:px-6 sm:py-5 font-semibold">Tier</th>
                <th className="p-4 sm:px-6 sm:py-5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4 sm:px-6 sm:py-4 whitespace-nowrap">
                      <Link href={`/dashboard/teacher/students/${student.id}`} className="flex items-center gap-3 w-fit cursor-pointer">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center">
                          {(student.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                          {student.name}
                        </span>
                        <span className="text-xs text-slate-500 font-mono bg-slate-800/50 px-2 py-0.5 rounded-md">
                          {student.uid}
                        </span>
                      </Link>
                    </td>
                    <td className="p-4 sm:px-6 sm:py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-full max-w-[100px] h-2 bg-black/40 rounded-full border border-white/5 overflow-hidden flex">
                            {student.solvedCount > 0 ? (
                              <>
                                <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${(student.easyCount / student.solvedCount) * 100}%` }} />
                                <div className="h-full bg-yellow-500 transition-all duration-1000" style={{ width: `${(student.mediumCount / student.solvedCount) * 100}%` }} />
                                <div className="h-full bg-red-500 transition-all duration-1000" style={{ width: `${(student.hardCount / student.solvedCount) * 100}%` }} />
                              </>
                            ) : (
                              <div className="h-full bg-slate-800 w-full" />
                            )}
                          </div>
                          <span className="text-white font-medium min-w-[30px]">{student.solvedCount}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-xs font-medium">
                          {student.easyCount > 0 && <span className="text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">{student.easyCount} Easy</span>}
                          {student.mediumCount > 0 && <span className="text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded">{student.mediumCount} Med</span>}
                          {student.hardCount > 0 && <span className="text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded">{student.hardCount} Hard</span>}
                          {student.solvedCount === 0 && <span className="text-slate-500">No problems solved</span>}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 sm:px-6 sm:py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold
                        ${student.classification === "Advanced" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : 
                          student.classification === "Intermediate" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" : 
                          "bg-slate-500/10 text-slate-400 border border-slate-500/20"}
                      `}>
                        {student.classification}
                      </span>
                    </td>
                    <td className="p-4 sm:px-6 sm:py-4 whitespace-nowrap text-slate-400 text-right">
                      <Link href={`/dashboard/teacher/students/${student.id}`}>
                        <button className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 font-medium rounded-lg hover:bg-emerald-500/20 transition-colors text-xs">
                          View Details
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500 border-b-0 space-y-3 bg-black/20">
                    <p className="font-medium text-slate-400">No students match your search.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

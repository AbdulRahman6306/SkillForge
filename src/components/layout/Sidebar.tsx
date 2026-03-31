"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Map,
  Link as LinkIcon,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  BookOpen
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";

export function Sidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [profileImage, setProfileImage] = useState(session?.user?.image || "");

  useEffect(() => {
    async function getProfile() {
      if (session?.user?.id) {
        try {
          const res = await fetch("/api/user/profile");
          if (res.ok) {
            const data = await res.json();
            if (data?.user?.image) {
              setProfileImage(data.user.image);
            }
          }
        } catch (err) {}
      }
    }
    getProfile();
  }, [session]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const role = session?.user?.role;

  const studentLinks = [
    { name: "Overview", href: "/dashboard/student", icon: LayoutDashboard },
    { name: "DSA Roadmap", href: "/dashboard/student/roadmap", icon: Map },
    { name: "Linked Profiles", href: "/dashboard/student/profiles", icon: LinkIcon },
    { name: "Settings", href: "/dashboard/student/settings", icon: Settings },
  ];

  const teacherLinks = [
    { name: "Class Overview", href: "/dashboard/teacher", icon: LayoutDashboard },
    { name: "Students List", href: "/dashboard/teacher/students", icon: Users },
    { name: "Settings", href: "/dashboard/teacher/settings", icon: Settings },
  ];

  const links = role === "TEACHER" ? teacherLinks : studentLinks;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">SkillForge</span>
        </div>
        {isMobile && (
          <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

      <div className="flex-1 px-4 py-6 overflow-y-auto">
        <div className="space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            const Icon = link.icon;
            
            return (
              <Link key={link.name} href={link.href}>
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? "bg-indigo-500/10 text-indigo-400 font-medium"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute left-0 w-1 h-8 bg-indigo-500 rounded-r-full"
                    />
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="p-4 border-t border-white/5">
        <Link href={`/dashboard/${role?.toLowerCase() || 'student'}/settings?tab=account`}>
          <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition cursor-pointer group">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-10 h-10 shrink-0 rounded-full object-cover border border-indigo-500/20 group-hover:border-indigo-400/50 transition" />
            ) : (
              <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-300 font-bold border border-indigo-500/20 group-hover:bg-indigo-500/30 transition">
                {session?.user?.name?.charAt(0) || "U"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate group-hover:text-indigo-300 transition">{session?.user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{session?.user?.email}</p>
            </div>
          </div>
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {isMobile && !isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-40 p-2 bg-slate-900 border border-white/10 rounded-xl text-white shadow-xl"
        >
          <Menu className="w-6 h-6" />
        </button>
      )}

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobile && isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 border-r border-white/5 shadow-2xl flex flex-col transition-transform ${
          !isMobile || isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </motion.aside>
    </>
  );
}

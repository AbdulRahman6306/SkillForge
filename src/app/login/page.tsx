"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, AlertCircle, ArrowRight, UserCircle, GraduationCap, ChevronLeft, Layers } from "lucide-react";

type Role = "STUDENT" | "TEACHER";

export default function AuthPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isLogin, setIsLogin] = useState(true);
  
  const [uid, setUid] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    // Strict UID validation based on the selected portal
    if (selectedRole === "STUDENT" && !/^\d{2}[a-zA-Z]{3}\d{5}$/.test(uid.toUpperCase())) {
      setError("Student UID must be in format like 24BCS23716");
      return;
    }
    if (selectedRole === "TEACHER" && !/^E\d{5}$/.test(uid.toUpperCase())) {
      setError("Faculty UID must be in format like E23826");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const res = await signIn("credentials", {
          uid,
          password,
          redirect: false,
        });
        
        if (res?.error) {
          setError(res.error);
        } else {
          router.push("/dashboard");
          router.refresh();
        }
      } else {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, uid, password, name, role: selectedRole }),
        });
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Registration failed");
        
        await signIn("credentials", { uid, password, redirect: false });
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const resetSelection = () => {
    setSelectedRole(null);
    setError("");
    setUid("");
    setEmail("");
    setPassword("");
    setName("");
    setIsLogin(true);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      
      {/* Background Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
      
      {/* Logo Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="mb-12 flex items-center justify-center gap-4 relative z-10"
      >
        <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <BookOpen className="w-6 h-6 text-white" />
        </div>
        <span className="text-3xl font-extrabold text-white tracking-tight">SkillForge</span>
      </motion.div>

      <div className="w-full max-w-4xl relative z-10">
        <AnimatePresence mode="wait">
          {!selectedRole ? (
            <motion.div
              key="role-selection"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <h1 className="text-2xl md:text-4xl font-bold text-white mb-4 tracking-tight">
                Choose your portal
              </h1>
              <p className="text-slate-400 mb-10 max-w-md mx-auto">
                Select your role to access the personalized dashboard and tools tailored just for you.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                {/* Student Card */}
                <button
                  onClick={() => setSelectedRole("STUDENT")}
                  className="group relative bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:bg-white/[0.05] hover:border-indigo-500/50 transition-all duration-300 text-left overflow-hidden shadow-2xl"
                >
                  <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-500">
                    <UserCircle className="w-32 h-32 text-indigo-400" />
                  </div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-indigo-500/20 border border-indigo-500/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-indigo-500/30 transition-all duration-300">
                      <UserCircle className="w-8 h-8 text-indigo-300" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Student Portal</h2>
                    <p className="text-slate-400 leading-relaxed max-w-[85%]">
                      Access your interactive DSA roadmap, connect coding profiles, and track your daily progress.
                    </p>
                    <div className="mt-8 flex items-center gap-2 text-indigo-400 font-semibold group-hover:gap-4 transition-all">
                      Continue as Student <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </button>

                {/* Teacher Card */}
                <button
                  onClick={() => setSelectedRole("TEACHER")}
                  className="group relative bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 hover:bg-white/[0.05] hover:border-blue-500/50 transition-all duration-300 text-left overflow-hidden shadow-2xl"
                >
                  <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-500">
                    <GraduationCap className="w-32 h-32 text-blue-400" />
                  </div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-blue-500/20 border border-blue-500/30 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-500/30 transition-all duration-300">
                      <GraduationCap className="w-8 h-8 text-blue-300" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Teacher Portal</h2>
                    <p className="text-slate-400 leading-relaxed max-w-[85%]">
                      Manage classrooms, monitor student progress across platforms, and analyze performance data.
                    </p>
                    <div className="mt-8 flex items-center gap-2 text-blue-400 font-semibold group-hover:gap-4 transition-all">
                      Continue as Teacher <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="auth-form"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.4, type: "spring", bounce: 0.4 }}
              className="max-w-md mx-auto"
            >
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative">
                
                {/* Form Header */}
                <div className={`h-2 w-full ${selectedRole === "STUDENT" ? "bg-gradient-to-r from-indigo-500 to-purple-500" : "bg-gradient-to-r from-blue-500 to-cyan-500"}`} />
                <div className="p-8 pb-6">
                  <button 
                    onClick={resetSelection}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium mb-6 group"
                  >
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to roles
                  </button>
                  
                  <div className="flex items-center gap-4 mb-2">
                    <div className={`p-3 rounded-xl ${selectedRole === "STUDENT" ? "bg-indigo-500/20 text-indigo-300" : "bg-blue-500/20 text-blue-300"}`}>
                      {selectedRole === "STUDENT" ? <UserCircle className="w-6 h-6" /> : <GraduationCap className="w-6 h-6" />}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">
                        {selectedRole === "STUDENT" ? "Student Login" : "Teacher Login"}
                      </h2>
                      <p className="text-slate-400 text-sm">
                        {isLogin ? "Welcome back to your portal" : "Create your account to get started"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-8 pb-8">
                  <AnimatePresence mode="wait">
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-6 flex items-start gap-3"
                      >
                        <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                        <p className="text-red-300 text-sm">{error}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-1.5"
                      >
                        <label className="text-sm font-medium text-slate-300">Full Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                          placeholder="John Doe"
                        />
                      </motion.div>
                    )}

                    {!isLogin && (
                      <div className="space-y-1.5">
                        <label className="text-sm font-medium text-slate-300">Email Address</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                          placeholder="name@example.com"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-300">UID</label>
                      <input
                        type="text"
                        required
                        value={uid}
                        onChange={(e) => setUid(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all uppercase"
                        placeholder={selectedRole === "STUDENT" ? "e.g., 24BCS23716" : "e.g., E23826"}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-slate-300">Password</label>
                        {isLogin && <a href="#" className="text-xs text-slate-400 hover:text-white transition-colors">Forgot password?</a>}
                      </div>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                        placeholder="••••••••"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className={`w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all mt-6 disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg font-semibold text-white ${
                        selectedRole === "STUDENT" 
                          ? "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 shadow-indigo-500/25"
                          : "bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-400 hover:to-cyan-500 shadow-blue-500/25"
                      }`}
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <span>{isLogin ? "Sign In" : "Create Account"}</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-8 text-center pt-6 border-t border-white/5">
                    <p className="text-sm text-slate-400">
                      {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setIsLogin(!isLogin);
                          setError("");
                        }}
                        className={`font-semibold hover:text-white transition-colors ${
                          selectedRole === "STUDENT" ? "text-indigo-400" : "text-blue-400"
                        }`}
                      >
                        {isLogin ? "Register here" : "Sign in"}
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

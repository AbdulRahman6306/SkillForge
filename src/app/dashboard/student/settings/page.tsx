"use client";

import { useState, useRef, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Camera, User, Mail, Shield, CheckCircle2, AlertCircle, Loader2, Settings as SettingsIcon, Bell, Lock, Trophy, MessageSquare, Award, Megaphone, MailSearch, ChevronRight, Key } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(session?.user?.name || "");
  const [email, setEmail] = useState(session?.user?.email || "");
  const [imagePreview, setImagePreview] = useState(session?.user?.image || "");
  const [imageFile, setImageFile] = useState<string | null>(null);

  useEffect(() => {
    async function getProfile() {
      try {
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = await res.json();
          if (data?.user?.image) {
            setImagePreview(data.user.image);
            setName(data.user.name || name);
            setEmail(data.user.email || email);
          }
        }
      } catch (err) {}
    }
    getProfile();
  }, []);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("account");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setError("Image must be less than 2MB");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setImageFile(base64String);
        setError("");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          name, 
          email, 
          ...(imageFile && { image: imageFile }) 
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to update profile");
      }

      // Update Next-Auth local session so UI matches DB (excluding image to prevent cookie bloat)
      await update({ name, email });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await fetch("/api/user/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to change password");
      }

      setPasswordSaved(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSaved(false), 3000);
    } catch (err: any) {
      setPasswordError(err.message || "Something went wrong.");
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full font-sans animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header */}
      <div className="mb-8 flex items-center gap-3 border-b border-white/10 pb-6">
        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
          <SettingsIcon className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Settings
          </h1>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Settings Sidebar */}
        <div className="md:w-64 shrink-0 flex flex-col gap-1">
          <button 
            onClick={() => setActiveTab("account")}
            className={`w-full text-left px-4 py-3 rounded-xl transition ${activeTab === "account" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
          >
            Account
          </button>
          <button 
            onClick={() => setActiveTab("privacy")}
            className={`w-full text-left px-4 py-3 rounded-xl transition ${activeTab === "privacy" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
          >
            Privacy
          </button>
          <button 
            onClick={() => setActiveTab("notifications")}
            className={`w-full text-left px-4 py-3 rounded-xl transition ${activeTab === "notifications" ? "bg-white/10 text-white font-semibold" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
          >
            Notifications
          </button>
        </div>

        {/* Content Pane */}
        <div className="flex-1 bg-[#1e1e1e]/50 border border-white/10 rounded-2xl p-6 sm:p-8 backdrop-blur-xl">
          
          {activeTab === "account" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
               {/* Avatar Section */}
               <div>
                 <h3 className="text-xl font-bold text-white mb-6">Profile Picture</h3>
                 <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8">
                   <div className="relative group shrink-0">
                     <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#f59e0b]/50 bg-[#f59e0b]/10 flex items-center justify-center">
                       {imagePreview ? (
                         <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
                       ) : (
                         <span className="text-3xl text-[#f59e0b] font-bold">
                           {name?.charAt(0) || session?.user?.name?.charAt(0) || "U"}
                         </span>
                       )}
                     </div>
                     <button 
                       type="button"
                       onClick={() => fileInputRef.current?.click()}
                       className="absolute inset-0 bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity rounded-full flex flex-col items-center justify-center cursor-pointer"
                     >
                       <Camera className="w-6 h-6 text-white mb-1" />
                     </button>
                     <input 
                       type="file" 
                       ref={fileInputRef} 
                       onChange={handleImageChange}
                       accept="image/jpeg, image/png, image/webp"
                       className="hidden" 
                     />
                   </div>
                   
                   <div className="text-center sm:text-left flex-1">
                     <p className="text-sm text-slate-400 mb-4 max-w-sm">
                       Upload an avatar to personalize your account. Max file size is 2MB.
                     </p>
                     <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                       <button
                         type="button"
                         onClick={() => fileInputRef.current?.click()}
                         className="px-4 py-2 bg-[#2a2a2a] hover:bg-[#3e3e3e] border border-[#3e3e3e] rounded-xl text-sm font-medium text-white transition-colors"
                       >
                         Upload Picture
                       </button>
                       {imagePreview && imagePreview !== session?.user?.image && (
                         <button
                           type="button"
                           onClick={() => {
                             setImagePreview(session?.user?.image || "");
                             setImageFile(null);
                           }}
                           className="px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-xl text-sm font-medium transition-colors"
                         >
                           Reset
                         </button>
                       )}
                     </div>
                   </div>
                 </div>
               </div>

               <div className="pt-6 border-t border-white/10">
                  <h3 className="text-xl font-bold text-white mb-2">General</h3>
                  <p className="text-sm text-slate-400 mb-6">Manage your basic account details and security settings.</p>
                  
                  <div className="rounded-xl border border-[#3e3e3e] bg-transparent overflow-hidden">
                    
                    {/* Name Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border-b border-[#3e3e3e]">
                       <div className="flex items-center gap-3 w-full sm:w-1/3 mb-3 sm:mb-0">
                         <User className="w-5 h-5 text-slate-400 shrink-0" />
                         <span className="text-white font-semibold">Name</span>
                       </div>
                       <div className="flex-1 flex items-center justify-between">
                         <input 
                           type="text"
                           value={name}
                           onChange={(e) => setName(e.target.value)}
                           className="bg-transparent text-slate-300 w-full focus:outline-none"
                         />
                         <ChevronRight className="w-5 h-5 text-slate-500 cursor-pointer hover:text-white transition" />
                       </div>
                    </div>

                    {/* Email Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border-b border-[#3e3e3e]">
                       <div className="flex items-center gap-3 w-full sm:w-1/3 mb-3 sm:mb-0">
                         <Mail className="w-5 h-5 text-slate-400 shrink-0" />
                         <span className="text-white font-semibold">Email</span>
                       </div>
                       <div className="flex-1 flex items-center justify-between">
                         <input 
                           type="email"
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           className="bg-transparent text-slate-300 w-full focus:outline-none"
                         />
                         <ChevronRight className="w-5 h-5 text-slate-500 cursor-pointer hover:text-white transition" />
                       </div>
                    </div>

                    {/* Password Row */}
                    <div className="flex items-center justify-between p-5 opacity-50">
                       <div className="flex items-center gap-3 w-1/3">
                         <Key className="w-5 h-5 text-slate-400 shrink-0" />
                         <span className="text-white font-semibold">Password</span>
                       </div>
                       <div className="flex-1 flex items-center justify-between">
                         <span className="text-slate-400 tracking-widest">********</span>
                         <ChevronRight className="w-5 h-5 text-slate-500" />
                       </div>
                    </div>
                  </div>
               </div>

               <AnimatePresence mode="wait">
                 {error && (
                   <motion.div
                     initial={{ opacity: 0, height: 0 }}
                     animate={{ opacity: 1, height: "auto" }}
                     exit={{ opacity: 0, height: 0 }}
                     className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3"
                   >
                     <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                     <p className="text-red-300 text-sm">{error}</p>
                   </motion.div>
                 )}
               </AnimatePresence>

               <div className="pt-6 border-t border-white/10 flex justify-end">
                 <button
                   onClick={handleSave}
                   disabled={saving || (!imageFile && name === session?.user?.name && email === session?.user?.email)}
                   className="bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold py-2.5 px-6 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-w-[140px]"
                 >
                   {saving ? (
                     <Loader2 className="w-5 h-5 animate-spin" />
                   ) : saved ? (
                     <>
                       <CheckCircle2 className="w-5 h-5" /> Saved
                     </>
                   ) : (
                     "Save Changes"
                   )}
                 </button>
               </div>
            </div>
          )}

          {activeTab === "notifications" && (
             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div>
                   <h3 className="text-xl font-bold text-white mb-2">Site Notification</h3>
                   <p className="text-sm text-slate-400 mb-6">Receive Website / Browser Notifications</p>
                   
                   <div className="space-y-4">
                     {[
                       { label: "Ranking Updates", icon: Trophy, active: true },
                       { label: "Post Comments", icon: MessageSquare, active: true },
                       { label: "Awards Received", icon: Award, active: true }
                     ].map((item, i) => (
                       <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-[#2a2a2a] border border-[#3e3e3e]">
                          <div className="flex items-center gap-3">
                            <item.icon className="w-5 h-5 text-slate-400" />
                            <span className="text-white font-medium">{item.label}</span>
                          </div>
                          <div className={`w-12 h-6 rounded-full cursor-pointer transition-colors relative ${item.active ? 'bg-[#f59e0b]' : 'bg-slate-600'}`}>
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${item.active ? 'left-7' : 'left-1'}`} />
                          </div>
                       </div>
                     ))}
                   </div>
                </div>

                <div className="pt-6 border-t border-white/10">
                   <h3 className="text-xl font-bold text-white mb-2">Email</h3>
                   <p className="text-sm text-slate-400 mb-6">Receive notifications via your primary email.</p>
                   
                   <div className="space-y-4">
                     {[
                       { label: "Important Announcements", icon: Megaphone, active: true },
                       { label: "Weekly Newsletter", icon: MailSearch, active: false }
                     ].map((item, i) => (
                       <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-[#2a2a2a] border border-[#3e3e3e]">
                          <div className="flex items-center gap-3">
                            <item.icon className="w-5 h-5 text-slate-400" />
                            <span className="text-white font-medium">{item.label}</span>
                          </div>
                          <div className={`w-12 h-6 rounded-full cursor-pointer transition-colors relative ${item.active ? 'bg-[#f59e0b]' : 'bg-slate-600'}`}>
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${item.active ? 'left-7' : 'left-1'}`} />
                          </div>
                       </div>
                     ))}
                   </div>
                </div>
             </div>
          )}

          {activeTab === "privacy" && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
               <div>
                 <h3 className="text-xl font-bold text-white mb-6">Privacy Settings</h3>
                 <div className="p-6 rounded-xl bg-[#2a2a2a] border border-[#3e3e3e] flex items-start gap-4 mb-6">
                   <Lock className="w-6 h-6 text-slate-400 mt-1" />
                   <div>
                     <h4 className="text-white font-medium text-lg">Make Profile Public</h4>
                     <p className="text-slate-400 text-sm mt-1 mb-4">Allow other students on SkillForge to view your solved problems list and global rank score.</p>
                     <div className="flex items-center gap-3">
                        <div className="w-12 h-6 rounded-full cursor-pointer bg-[#f59e0b] relative">
                           <div className="absolute top-1 left-7 w-4 h-4 rounded-full bg-white transition-all" />
                        </div>
                        <span className="text-white text-sm font-medium">Enabled</span>
                     </div>
                   </div>
                 </div>
               </div>

               <div className="pt-6 border-t border-white/10">
                 <h3 className="text-xl font-bold text-white mb-2">Change Password</h3>
                 <p className="text-sm text-slate-400 mb-6">Update your account password. We recommend choosing a strong password.</p>
                 
                 <form onSubmit={handlePasswordChange} className="p-6 rounded-xl bg-[#2a2a2a] border border-[#3e3e3e] space-y-4">
                   <div>
                     <label className="block text-sm font-medium text-slate-300 mb-2">Current Password</label>
                     <input
                       type="password"
                       value={currentPassword}
                       onChange={(e) => setCurrentPassword(e.target.value)}
                       required
                       className="w-full bg-[#1e1e1e] border border-[#3e3e3e] rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#f59e0b] transition-colors"
                     />
                   </div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-sm font-medium text-slate-300 mb-2">New Password</label>
                       <input
                         type="password"
                         value={newPassword}
                         onChange={(e) => setNewPassword(e.target.value)}
                         required
                         className="w-full bg-[#1e1e1e] border border-[#3e3e3e] rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#f59e0b] transition-colors"
                       />
                     </div>
                     <div>
                       <label className="block text-sm font-medium text-slate-300 mb-2">Confirm New Password</label>
                       <input
                         type="password"
                         value={confirmPassword}
                         onChange={(e) => setConfirmPassword(e.target.value)}
                         required
                         className="w-full bg-[#1e1e1e] border border-[#3e3e3e] rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-[#f59e0b] transition-colors"
                       />
                     </div>
                   </div>

                   <AnimatePresence mode="wait">
                     {passwordError && (
                       <motion.div
                         initial={{ opacity: 0, height: 0 }}
                         animate={{ opacity: 1, height: "auto" }}
                         exit={{ opacity: 0, height: 0 }}
                         className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3 mt-4"
                       >
                         <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                         <p className="text-red-300 text-sm">{passwordError}</p>
                       </motion.div>
                     )}
                   </AnimatePresence>

                   <div className="pt-4 flex justify-end">
                     <button
                       type="submit"
                       disabled={passwordSaving || !currentPassword || !newPassword || !confirmPassword}
                       className="bg-[#3e3e3e] hover:bg-[#4e4e4e] text-white font-semibold flex items-center justify-center gap-2 py-2.5 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed min-w-[140px]"
                     >
                       {passwordSaving ? (
                         <Loader2 className="w-5 h-5 animate-spin" />
                       ) : passwordSaved ? (
                         <>
                           <CheckCircle2 className="w-5 h-5 text-green-400" /> <span className="text-green-400">Changed</span>
                         </>
                       ) : (
                         "Update Password"
                       )}
                     </button>
                   </div>
                 </form>
               </div>
             </div>
          )}
          
        </div>
      </div>
    </div>
  );
}

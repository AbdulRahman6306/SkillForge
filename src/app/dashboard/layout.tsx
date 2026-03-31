import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen bg-[#050810]">

      {/* ── Layered atmospheric background ── */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Primary orb – top-left, indigo */}
        <div className="absolute -left-[15%] -top-[20%] h-[65vh] w-[65vh] rounded-full bg-indigo-600/[0.07] blur-[140px]" />
        {/* Secondary orb – bottom-right, blue */}
        <div className="absolute -bottom-[25%] -right-[15%] h-[70vh] w-[70vh] rounded-full bg-blue-500/[0.06] blur-[160px]" />
        {/* Accent orb – centre, subtle violet */}
        <div className="absolute left-1/2 top-1/2 h-[40vh] w-[40vh] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/[0.04] blur-[120px]" />

        {/* Fine dot-grid texture */}
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(148,163,184,0.4) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Top-edge gradient fade (keeps dots from bleeding into header) */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#050810] to-transparent" />
        {/* Bottom-edge fade */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050810] to-transparent" />
      </div>

      {/* ── Sidebar ── */}
      <Sidebar />

      {/* ── Main content ── */}
      <main className="relative z-10 flex min-w-0 flex-1 flex-col transition-all duration-300 lg:pl-72">

        {/* Subtle top separator line */}
        <div className="pointer-events-none fixed left-0 right-0 top-0 z-40 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent lg:left-72" />

        {/* Page content wrapper */}
        <div className="flex flex-1 flex-col gap-6 p-4 pt-20 sm:p-6 sm:pt-24 lg:p-8 lg:pt-8">

          {/* Inner content card with glass surface */}
          <div className="flex-1 rounded-2xl border border-white/[0.06] bg-white/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-sm">
            <div className="h-full p-4 sm:p-6 lg:p-8">
              {children}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

"use client";

import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { motion, type Variants } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  FileText,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
  WandSparkles,
  Zap,
  Clock3,
  AlertCircle,
} from "lucide-react";

type ResumeCard = {
  id: string;
  name: string;
  score: number | null;
  status: {
    label: string;
    className: string;
  };
  updatedAt: Date;
  analysisStatus: string | null;
};

type ActivityItem = {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "completed" | "failed" | "processing";
};

type DashboardClientProps = {
  displayName: string;
  profileEmail: string;
  initials: string;
  resumesCount: number;
  analyzedResumeCount: number;
  completedAnalysisCount: number;
  highestScore: number | null;
  resumeCards: ResumeCard[];
  recentActivity: ActivityItem[];
};

const ease = [0.22, 1, 0.36, 1] as const;

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 22, filter: "blur(5px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.65, ease },
  },
};

const cardHover = {
  y: -5,
  transition: { duration: 0.25, ease: "easeOut" as const },
};

function GlassCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[26px] border border-white/80 bg-white/65 shadow-[0_12px_40px_rgba(38,59,51,0.055)] backdrop-blur-2xl ${className}`}
    >
      {children}
    </div>
  );
}

function SidebarItem({
  href,
  icon: Icon,
  children,
  active = false,
}: {
  href: string;
  icon: React.ElementType;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3 text-xs transition-all duration-300 cursor-pointer ${
        active
          ? "border border-[#DCE8DE] bg-[#EAF1EB] font-bold text-[#315E50] shadow-sm"
          : "border border-transparent font-semibold text-[#777D76] hover:border-white/80 hover:bg-white/75 hover:text-[#315E50]"
      }`}
    >
      {active && (
        <motion.span
          layoutId="dashboard-active-indicator"
          className="absolute bottom-2 left-0 top-2 w-[3px] rounded-full bg-[#527D68]"
        />
      )}
      <Icon
        className={`h-4 w-4 transition-colors ${
          active
            ? "text-[#315E50]"
            : "text-[#929990] group-hover:text-[#315E50]"
        }`}
      />
      {children}
      {active && (
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#719681]" />
      )}
    </Link>
  );
}

function MetricCard({
  label,
  value,
  suffix,
  description,
  icon: Icon,
  accent,
  progress,
}: {
  label: string;
  value: string | number;
  suffix?: string;
  description: string;
  icon: React.ElementType;
  accent: string;
  progress?: number | null;
}) {
  return (
    <motion.div variants={itemVariants} whileHover={cardHover}>
      <GlassCard className="h-full p-6 transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(49,94,80,0.11)]">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-20 blur-[65px]"
          style={{ background: accent }}
        />
        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#858A83]">
              {label}
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white bg-white/75 text-[#527D68] shadow-sm">
              <Icon className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-5 flex items-baseline gap-2">
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="font-mono text-4xl font-black tracking-tight text-[#263B33]"
            >
              {value}
            </motion.span>
            {suffix && (
              <span className="text-xs font-semibold text-[#A0A49C]">
                {suffix}
              </span>
            )}
          </div>

          {progress !== undefined && progress !== null ? (
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#EAEAE3]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
                transition={{ duration: 1.1, delay: 0.35, ease }}
                className="h-full rounded-full bg-gradient-to-r from-[#315E50] via-[#719681] to-[#B5CBB8]"
              />
            </div>
          ) : (
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#EAEAE3]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.8, delay: 0.35 }}
                className="h-full rounded-full bg-gradient-to-r from-[#315E50]/70 to-[#B5CBB8]"
              />
            </div>
          )}

          <p className="mt-3 text-[11px] leading-relaxed text-[#858A83]">
            {description}
          </p>
        </div>
      </GlassCard>
    </motion.div>
  );
}

function ResumePreview() {
  return (
    <div className="relative flex h-[190px] items-center justify-center overflow-hidden rounded-[19px] border border-white/80 bg-gradient-to-br from-[#EAF1EB] via-[#F6F6F0] to-[#E9E5D9]">
      <div className="absolute -left-10 top-5 h-28 w-28 rounded-full bg-[#719681]/20 blur-[45px]" />
      <div className="absolute -bottom-10 right-0 h-32 w-32 rounded-full bg-[#D9C5A2]/30 blur-[45px]" />

      <motion.div
        whileHover={{ y: -5, rotate: -1 }}
        transition={{ duration: 0.3 }}
        className="relative h-[158px] w-[120px] rounded-md border border-[#E7E5DC] bg-white p-3 shadow-[0_12px_28px_rgba(38,59,51,0.13)]"
      >
        <div className="border-b border-[#E7E5DC] pb-2">
          <div className="h-2 w-14 rounded bg-[#315E50]" />
          <div className="mt-1.5 h-1 w-20 rounded bg-[#D9DAD2]" />
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="h-1.5 w-9 rounded bg-[#719681]" />
          <div className="h-1 w-full rounded bg-[#E1E2DB]" />
          <div className="h-1 w-5/6 rounded bg-[#E1E2DB]" />
          <div className="h-1 w-4/6 rounded bg-[#E1E2DB]" />
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="h-1.5 w-11 rounded bg-[#B97862]" />
          <div className="h-1 w-full rounded bg-[#E1E2DB]" />
          <div className="h-1 w-4/5 rounded bg-[#E1E2DB]" />
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="h-1.5 w-8 rounded bg-[#719681]" />
          <div className="h-1 w-full rounded bg-[#E1E2DB]" />
          <div className="h-1 w-3/4 rounded bg-[#E1E2DB]" />
        </div>
      </motion.div>

      <div className="absolute right-3 top-3 rounded-lg border border-white/90 bg-white/75 px-2.5 py-1 font-mono text-[9px] font-bold tracking-wide text-[#527D68] shadow-sm backdrop-blur-xl">
        REVIO DOC
      </div>
    </div>
  );
}

export default function DashboardClient({
  displayName,
  profileEmail,
  initials,
  resumesCount,
  analyzedResumeCount,
  completedAnalysisCount,
  highestScore,
  resumeCards,
  recentActivity,
}: DashboardClientProps) {
  const firstName = displayName.split(" ")[0];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F7F5EF] text-[#263B33] selection:bg-[#315E50] selection:text-white">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{ x: [0, 25, 0], y: [0, 18, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-[280px] -top-[300px] h-[700px] w-[700px] rounded-full bg-[#719681]/15 blur-[140px]"
        />
        <motion.div
          animate={{ x: [0, -25, 0], y: [0, 25, 0] }}
          transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-[260px] top-[8%] h-[650px] w-[650px] rounded-full bg-[#D9C5A2]/25 blur-[140px]"
        />
        <div className="absolute left-1/2 top-[48%] h-[650px] w-[850px] -translate-x-1/2 rounded-full bg-[#B97862]/[0.06] blur-[160px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #315E50 1px, transparent 0)",
            backgroundSize: "36px 36px",
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1600px]">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[258px] shrink-0 border-r border-white/80 bg-white/50 px-5 py-6 backdrop-blur-2xl lg:flex lg:flex-col">
          <Link
            href="/dashboard"
            className="group flex items-center gap-3 px-2 text-lg font-black tracking-tight text-[#263B33] cursor-pointer"
          >
            <motion.span
              whileHover={{ rotate: 12, scale: 1.06 }}
              className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-tr from-[#315E50] to-[#719681] text-white shadow-[0_6px_18px_rgba(49,94,80,0.23)]"
            >
              <span className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-white/30 blur-sm" />
              <Sparkles className="relative z-10 h-4 w-4" />
            </motion.span>
            <span>
              Revio<span className="text-[#719681]">.</span>
            </span>
          </Link>

          <div className="mt-10 px-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A0A49C]">
              Workspace
            </p>
          </div>

          <nav className="mt-3 space-y-1">
            <SidebarItem href="/dashboard" icon={BarChart3} active>
              Dashboard
            </SidebarItem>
            <SidebarItem href="/resume" icon={FileText}>
              My Resumes
            </SidebarItem>
            <SidebarItem href="/analyzer" icon={Target}>
              Resume Analyzer
            </SidebarItem>
          </nav>

          <div className="mt-8 px-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A0A49C]">
              Intelligence Tools
            </p>
          </div>

          <nav className="mt-3 space-y-1">
            <SidebarItem href="/ai" icon={WandSparkles}>
              AI Career Coach
            </SidebarItem>
            <SidebarItem href="/settings" icon={Settings}>
              Settings
            </SidebarItem>
          </nav>

          <div className="mt-auto">
            <GlassCard className="p-4">
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#719681]/20 blur-[45px]" />
              <div className="relative">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE8DE] bg-[#EAF1EB] text-[#315E50]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <p className="mt-3 text-xs font-bold text-[#263B33]">
                  Resume Intelligence
                </p>
                <p className="mt-1 text-[10px] leading-relaxed text-[#858A83]">
                  Analyze, edit, design and manage your resumes in one
                  workspace.
                </p>
                <Link
                  href="/analyzer"
                  className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-bold text-[#315E50] transition hover:text-[#719681] cursor-pointer"
                >
                  Analyze a resume <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </GlassCard>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/80 bg-white/55 px-3 py-3 backdrop-blur-xl transition hover:bg-white/85">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DCE8DE] bg-[#EAF1EB] text-xs font-bold text-[#315E50]">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#263B33]">
                  {displayName}
                </p>
                <p className="truncate font-mono text-[10px] text-[#929990]">
                  {profileEmail}
                </p>
              </div>
              <UserButton />
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <section className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-10 xl:px-12">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {/* Header */}
            <motion.header
              variants={itemVariants}
              className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/50 px-4 py-3 shadow-[0_8px_25px_rgba(38,59,51,0.035)] backdrop-blur-2xl sm:px-5"
            >
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 text-lg font-black tracking-tight text-[#263B33] lg:hidden cursor-pointer"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-[#315E50] to-[#719681] text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
                Revio<span className="text-[#719681]">.</span>
              </Link>

              <div className="hidden lg:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#929990]">
                  Career Intelligence Platform
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#263B33]">
                  Your Resume Workspace
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-2 rounded-full border border-[#DCE8DE] bg-white/70 px-3.5 py-2 backdrop-blur-xl sm:flex">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#719681] opacity-50" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#527D68]" />
                  </span>
                  <Zap className="h-3.5 w-3.5 text-[#719681]" />
                  <span className="text-[11px] font-semibold text-[#858A83]">
                    Intelligence active
                  </span>
                </div>
                <UserButton />
              </div>
            </motion.header>

            {/* Welcome section */}
            <motion.section variants={itemVariants} className="relative mt-10">
              <div className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-[#719681]/10 blur-[55px]" />
              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE8DE] bg-white/65 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#527D68] shadow-sm backdrop-blur-xl">
                  <Sparkles className="h-3 w-3" />
                  Your career workspace
                </div>

                <p className="mt-5 text-sm font-semibold text-[#719681]">
                  Welcome back, {firstName}.
                </p>
                <h1 className="mt-2 max-w-3xl text-3xl font-black leading-tight tracking-tight text-[#263B33] sm:text-4xl lg:text-[42px]">
                  Build a resume that{" "}
                  <span className="bg-gradient-to-r from-[#315E50] via-[#527D68] to-[#9AB39B] bg-clip-text text-transparent">
                    works harder.
                  </span>
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#858A83]">
                  Create a new resume, analyze an existing one, or continue
                  working on your saved documents.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/resume/new"
                    className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#315E50] to-[#527D68] px-5 text-xs font-bold text-white shadow-[0_8px_22px_rgba(49,94,80,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(49,94,80,0.3)] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Create new resume
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    href="/analyzer"
                    className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/90 bg-white/65 px-5 text-xs font-semibold text-[#52645A] shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#BBD3C2] hover:bg-white/90 hover:text-[#315E50] cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#719681]" />
                    Analyze existing resume
                    <ArrowRight className="h-3.5 w-3.5 text-[#A0A49C] transition-transform group-hover:translate-x-1 group-hover:text-[#315E50]" />
                  </Link>
                </div>
              </div>
            </motion.section>

            {/* Metrics */}
            <motion.section
              variants={containerVariants}
              className="mt-9 grid gap-4 md:grid-cols-3"
            >
              <MetricCard
                label="Highest ATS Score"
                value={highestScore ?? "—"}
                suffix="/ 100"
                description={
                  highestScore !== null
                    ? "Your highest recorded resume analysis score."
                    : "Analyze a resume to see your ATS score here."
                }
                icon={TrendingUp}
                accent="#719681"
                progress={highestScore}
              />
              <MetricCard
                label="My Resumes"
                value={resumesCount}
                suffix="saved"
                description={`${analyzedResumeCount} ${
                  analyzedResumeCount === 1 ? "resume has" : "resumes have"
                } been analyzed.`}
                icon={FileText}
                accent="#D9C5A2"
              />
              <MetricCard
                label="Resume Analyses"
                value={completedAnalysisCount}
                suffix="completed"
                description="Completed analysis reports in your workspace."
                icon={Target}
                accent="#B97862"
              />
            </motion.section>

            {/* Resume library */}
            <motion.section variants={itemVariants} className="mt-12">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#929990]">
                    Managed documents
                  </p>
                  <h2 className="mt-1 text-xl font-bold tracking-tight text-[#263B33]">
                    My Resumes
                  </h2>
                  <p className="mt-1 text-xs text-[#929990]">
                    Your latest documents, all in one place.
                  </p>
                </div>
                <Link
                  href="/resume"
                  className="group flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#858A83] transition hover:text-[#315E50] cursor-pointer"
                >
                  View all{" "}
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>

              {resumeCards.length > 0 ? (
                <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {resumeCards.map((resume, index) => (
                    <motion.div
                      key={resume.id}
                      variants={itemVariants}
                      whileHover={cardHover}
                      custom={index}
                    >
                      <Link
                        href={`/resume/${resume.id}`}
                        className="group block rounded-[27px] border border-white/90 bg-white/60 p-3.5 shadow-[0_10px_30px_rgba(38,59,51,0.045)] backdrop-blur-2xl transition-all duration-300 hover:border-[#C9D9CC] hover:bg-white/80 hover:shadow-[0_20px_45px_rgba(38,59,51,0.10)] cursor-pointer"
                      >
                        <ResumePreview />

                        <div className="px-2 pb-2 pt-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-bold text-[#263B33]">
                                {resume.name}
                              </h3>
                              <p className="mt-1 text-[11px] text-[#858A83]">
                                {resume.analysisStatus === "COMPLETED"
                                  ? "Analysis available"
                                  : resume.analysisStatus === "PROCESSING"
                                    ? "Analysis processing"
                                    : "Ready to analyze"}
                              </p>
                            </div>
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E7E5DC] bg-white/80 text-[#858A83] transition-all group-hover:border-[#C9D9CC] group-hover:bg-[#EAF1EB] group-hover:text-[#315E50]">
                              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            <span
                              className={`rounded-md border px-2 py-1 font-mono text-[9px] ${resume.status.className}`}
                            >
                              {resume.status.label}
                            </span>
                            <span className="rounded-md border border-[#E7E5DC] bg-[#F1F0EA] px-2 py-1 font-mono text-[9px] text-[#858A83]">
                              {resume.score !== null
                                ? `${resume.score} ATS`
                                : "NOT ANALYZED"}
                            </span>
                          </div>

                          <p className="mt-3 border-t border-[#E7E5DC]/80 pt-3 font-mono text-[10px] text-[#A0A49C]">
                            Updated{" "}
                            {new Intl.DateTimeFormat("en", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            }).format(new Date(resume.updatedAt))}
                          </p>
                        </div>
                      </Link>
                    </motion.div>
                  ))}

                  <motion.div variants={itemVariants} whileHover={cardHover}>
                    <Link
                      href="/resume/new"
                      className="group flex min-h-[300px] h-full items-center justify-center rounded-[27px] border border-dashed border-[#C9D9CC] bg-white/35 p-6 text-center backdrop-blur-xl transition-all duration-300 hover:border-[#719681] hover:bg-white/65 hover:shadow-[0_15px_35px_rgba(38,59,51,0.07)] cursor-pointer"
                    >
                      <div>
                        <motion.div
                          whileHover={{ rotate: 90, scale: 1.08 }}
                          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DCE8DE] bg-[#EAF1EB] text-[#315E50] shadow-sm"
                        >
                          <Plus className="h-5 w-5" />
                        </motion.div>
                        <h3 className="mt-4 text-sm font-bold text-[#263B33]">
                          Create new resume
                        </h3>
                        <p className="mx-auto mt-1 max-w-[210px] text-xs leading-relaxed text-[#858A83]">
                          Start from scratch or upload your existing CV.
                        </p>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#315E50]">
                          Start building{" "}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                </div>
              ) : (
                <GlassCard className="mt-6 border-dashed p-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DCE8DE] bg-[#EAF1EB] text-[#315E50]">
                    <FileText className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#263B33]">
                    No resumes yet
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#858A83]">
                    Create your first resume or upload an existing CV to start
                    analyzing and improving it.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                      href="/resume/new"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#315E50] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#264C40] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Create resume
                    </Link>
                    <Link
                      href="/analyzer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#DCE8DE] bg-white/70 px-5 py-2.5 text-xs font-bold text-[#52645A] transition hover:border-[#BBD3C2] hover:text-[#315E50] cursor-pointer"
                    >
                      <Upload className="h-4 w-4" /> Analyze CV
                    </Link>
                  </div>
                </GlassCard>
              )}
            </motion.section>

            {/* Workspace insight and activity */}
            <motion.section
              variants={containerVariants}
              className="mt-12 grid gap-5 xl:grid-cols-[1.35fr_0.85fr]"
            >
              <motion.div variants={itemVariants} whileHover={{ y: -3 }}>
                <div className="relative h-full overflow-hidden rounded-[28px] border border-white/90 bg-gradient-to-br from-[#EAF1EB]/90 via-white/75 to-[#F5EFE4]/90 p-7 shadow-[0_12px_35px_rgba(38,59,51,0.06)] backdrop-blur-2xl sm:p-8">
                  <motion.div
                    animate={{
                      scale: [1, 1.15, 1],
                      opacity: [0.14, 0.25, 0.14],
                    }}
                    transition={{
                      duration: 7,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#719681] blur-[75px]"
                  />
                  <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-[#D9C5A2]/60 blur-[80px]" />

                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white bg-white/75 text-[#315E50] shadow-sm backdrop-blur-xl">
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#263B33]">
                          Your Resume Workspace
                        </p>
                        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#719681]">
                          Build · Analyze · Improve
                        </p>
                      </div>
                    </div>

                    <h3 className="mt-7 max-w-2xl text-2xl font-black leading-tight tracking-tight text-[#263B33] sm:text-[28px]">
                      {resumesCount === 0
                        ? "Your next opportunity starts with your first resume."
                        : highestScore === null
                          ? "Your resumes are ready for their first analysis."
                          : `Your highest current ATS score is ${highestScore}/100.`}
                    </h3>

                    <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#777D76] sm:text-sm">
                      {resumesCount === 0
                        ? "Create a resume from scratch or upload an existing CV. Then choose a template, edit it and analyze it."
                        : "Keep improving your saved resumes with targeted analysis and practical recommendations."}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        href="/resume/new"
                        className="group inline-flex items-center gap-2 rounded-xl bg-[#315E50] px-5 py-2.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(49,94,80,0.15)] transition-all hover:-translate-y-0.5 hover:bg-[#264C40] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Create resume
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                      <Link
                        href="/analyzer"
                        className="group inline-flex items-center gap-2 rounded-xl border border-white bg-white/65 px-5 py-2.5 text-xs font-bold text-[#52645A] transition-all hover:-translate-y-0.5 hover:bg-white cursor-pointer"
                      >
                        <Target className="h-3.5 w-3.5 text-[#719681]" />
                        Analyze resume
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Recent activity */}
              <motion.div variants={itemVariants}>
                <GlassCard className="h-full p-6 sm:p-7">
                  <div className="flex items-center justify-between border-b border-[#E7E5DC] pb-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#929990]">
                        Workspace
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#263B33]">
                        Recent Activity
                      </h3>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E7E5DC] bg-white/75 text-[#719681]">
                      <Activity className="h-4 w-4" />
                    </div>
                  </div>

                  {recentActivity.length > 0 ? (
                    <div className="mt-5 space-y-5">
                      {recentActivity.map((item, index) => {
                        const Icon =
                          item.type === "completed"
                            ? CheckCircle2
                            : item.type === "failed"
                              ? AlertCircle
                              : Clock3;

                        const iconColor =
                          item.type === "completed"
                            ? "text-[#527D68] bg-[#EAF1EB]"
                            : item.type === "failed"
                              ? "text-[#B97862] bg-[#F8ECE8]"
                              : "text-[#A47A42] bg-[#F8F1E5]";

                        return (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: 12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + index * 0.08 }}
                            className="flex items-start gap-3.5"
                          >
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white ${iconColor}`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-[#263B33]">
                                {item.title}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-[#858A83]">
                                {item.description}
                              </p>
                              <p className="mt-1 font-mono text-[10px] text-[#A0A49C]">
                                {item.time}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E5DC] bg-[#F1F0EA] text-[#929990]">
                        <BarChart3 className="h-4 w-4" />
                      </div>
                      <p className="mt-3 text-xs font-semibold text-[#52645A]">
                        No activity yet
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#929990]">
                        Your resume analysis activity will appear here.
                      </p>
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            </motion.section>

            {/* System status */}
            <motion.footer
              variants={itemVariants}
              className="mb-8 mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/90 bg-white/55 px-6 py-4 shadow-[0_8px_25px_rgba(38,59,51,0.035)] backdrop-blur-2xl sm:flex-row sm:px-8"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE8DE] bg-[#EAF1EB] text-[#315E50]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#263B33]">
                    Revio Workspace
                  </p>
                  <p className="text-[10px] text-[#929990]">
                    Your resumes and analysis data are connected to your
                    account.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-[#929990]">
                <span className="flex items-center gap-1.5 text-[#527D68]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#719681]" />
                  Data Sync
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="h-3 w-3 text-[#719681]" />
                  AI Ready
                </span>
              </div>
            </motion.footer>
          </motion.div>
        </section>
      </div>
    </main>
  );
}

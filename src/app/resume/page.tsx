"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Check,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  FileText,
  Filter,
  FolderOpen,
  LayoutTemplate,
  Loader2,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";

type ResumeAnalysis = {
  id: string;
  status?: string;
  atsScore?: number | null;
  overallScore?: number | null;
  score?: number | null;
  createdAt?: string;
  completedAt?: string | null;
};

type ResumeItem = {
  id: string;
  title?: string | null;
  type?: "BUILDER" | "ATS_UPLOAD" | string;
  template?: string | null;
  fileName?: string | null;
  fileUrl?: string | null;
  fileSize?: number | null;
  atsScore?: number | null;
  status?: string | null;
  createdAt?: string;
  updatedAt?: string;
  analyses?: ResumeAnalysis[];
};

type Tab = "ALL" | "BUILDER" | "ATS_UPLOAD";

const COLORS = {
  background: "#F7F5EF",
  surface: "#FFFFFF",
  surfaceSoft: "#F2F0E9",
  border: "#E7E5DC",
  text: "#263B33",
  primary: "#315E50",
  sage: "#719681",
  muted: "#858A83",
  subtle: "#A0A39C",
  danger: "#A45F4B",
};

const pageVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: "easeOut" as const },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" as const },
  },
};

function getAnalysisScore(analysis?: ResumeAnalysis | null) {
  if (!analysis) return null;

  return analysis.atsScore ?? analysis.overallScore ?? analysis.score ?? null;
}

function getStatusLabel(status?: string) {
  if (!status) return "Analysis";

  const normalized = status.toLowerCase();

  if (normalized === "completed") return "Completed";
  if (normalized === "pending") return "Pending";
  if (normalized === "processing") return "Processing";
  if (normalized === "failed") return "Failed";

  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

function formatDate(date?: string) {
  if (!date) return "Recently created";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Recently created";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getFileSize(size?: number | null) {
  if (!size) return null;

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(0)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getLatestAnalysis(resume: ResumeItem) {
  if (!resume.analyses?.length) return null;

  return [...resume.analyses].sort((a, b) => {
    return (
      new Date(b.createdAt ?? 0).getTime() -
      new Date(a.createdAt ?? 0).getTime()
    );
  })[0];
}

function IconContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${className}`}
    >
      {children}
    </div>
  );
}

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  index,
  reduceMotion,
}: {
  label: string;
  value: number;
  description: string;
  icon: React.ElementType;
  index: number;
  reduceMotion: boolean | null;
}) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -3,
              transition: { duration: 0.2 },
            }
      }
      className="group relative overflow-hidden rounded-2xl border bg-white p-5 shadow-[0_2px_12px_rgba(38,59,51,0.035)] transition-shadow duration-300 hover:shadow-[0_10px_28px_rgba(38,59,51,0.075)]"
      style={{ borderColor: COLORS.border }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium" style={{ color: COLORS.muted }}>
            {label}
          </p>

          <p
            className="mt-3 text-3xl font-semibold tracking-tight"
            style={{ color: COLORS.text }}
          >
            {value}
          </p>
        </div>

        <IconContainer className="bg-[#F2F0E9] text-[#315E50] transition-transform duration-300 group-hover:scale-105">
          <Icon size={19} strokeWidth={1.7} />
        </IconContainer>
      </div>

      <p className="mt-3 text-xs" style={{ color: COLORS.muted }}>
        {description}
      </p>

      <div
        className="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-300 group-hover:w-full"
        style={{ backgroundColor: COLORS.sage }}
      />
    </motion.div>
  );
}

export default function ResumePage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadResumes = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch("/api/resume", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to load resumes.");
      }

      setResumes(Array.isArray(result.resumes) ? result.resumes : []);
    } catch (err) {
      console.error("Resume loading error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading resumes.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadResumes();
  }, [loadResumes]);

  const builderResumes = useMemo(
    () => resumes.filter((resume) => resume.type === "BUILDER"),
    [resumes],
  );

  const uploadedResumes = useMemo(
    () => resumes.filter((resume) => resume.type === "ATS_UPLOAD"),
    [resumes],
  );

  const filteredResumes = useMemo(() => {
    let result = resumes;

    if (activeTab !== "ALL") {
      result = result.filter((resume) => resume.type === activeTab);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();

      result = result.filter((resume) => {
        return (
          resume.title?.toLowerCase().includes(query) ||
          resume.fileName?.toLowerCase().includes(query) ||
          resume.template?.toLowerCase().includes(query)
        );
      });
    }

    return result;
  }, [resumes, activeTab, searchQuery]);

  const manageResume = async (
    resume: ResumeItem,
    action: "duplicate" | "delete",
  ) => {
    if (action === "delete") {
      const confirmed = window.confirm(
        `Are you sure you want to delete "${resume.title || resume.fileName || "this resume"}"? This action cannot be undone.`,
      );

      if (!confirmed) return;
    }

    try {
      setActionId(resume.id);
      setOpenMenu(null);

      const response = await fetch("/api/resume/manage", {
        method: action === "duplicate" ? "POST" : "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeId: resume.id,
          action,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `Unable to ${action} resume.`);
      }

      await loadResumes(true);
    } catch (err) {
      console.error(`Resume ${action} error:`, err);
      window.alert(
        err instanceof Error
          ? err.message
          : `Something went wrong while trying to ${action} the resume.`,
      );
    } finally {
      setActionId(null);
    }
  };

  const tabs: { label: string; value: Tab; count: number }[] = [
    { label: "All resumes", value: "ALL", count: resumes.length },
    { label: "My resumes", value: "BUILDER", count: builderResumes.length },
    {
      label: "Uploaded",
      value: "ATS_UPLOAD",
      count: uploadedResumes.length,
    },
  ];

  const motionProps = reduceMotion
    ? {}
    : {
        initial: "hidden" as const,
        animate: "visible" as const,
        variants: pageVariants,
      };

  return (
    <main
      className="min-h-screen px-4 pb-16 pt-8 sm:px-7 lg:px-10"
      style={{ backgroundColor: COLORS.background, color: COLORS.text }}
    >
      <motion.div {...motionProps} className="mx-auto max-w-[1380px]">
        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div
              className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em]"
              style={{ color: COLORS.sage }}
            >
              <FolderOpen size={14} strokeWidth={1.8} />
              Your workspace
            </div>

            <h1
              className="text-3xl font-semibold tracking-tight sm:text-[38px]"
              style={{ color: COLORS.text }}
            >
              My Resumes
            </h1>

            <p
              className="mt-2 max-w-xl text-sm leading-6"
              style={{ color: COLORS.muted }}
            >
              Manage your resumes, track your progress and keep your career
              documents organised.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => loadResumes(true)}
              disabled={refreshing || loading}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border bg-white px-4 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                borderColor: COLORS.border,
                color: COLORS.text,
              }}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/resume/new"
              className="group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium text-white shadow-[0_4px_12px_rgba(49,94,80,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_18px_rgba(49,94,80,0.22)]"
              style={{ backgroundColor: COLORS.primary }}
            >
              <Plus size={17} />
              Create resume
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>

        {/* Stats */}
        <motion.div
          variants={staggerContainer}
          initial={reduceMotion ? false : "hidden"}
          animate={reduceMotion ? undefined : "visible"}
          className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <StatCard
            label="Total resumes"
            value={resumes.length}
            description="All your career documents"
            icon={FileText}
            index={0}
            reduceMotion={reduceMotion}
          />

          <StatCard
            label="Created with Revio"
            value={builderResumes.length}
            description="Resumes built in your workspace"
            icon={LayoutTemplate}
            index={1}
            reduceMotion={reduceMotion}
          />

          <StatCard
            label="Uploaded resumes"
            value={uploadedResumes.length}
            description="Documents analysed by Revio"
            icon={Upload}
            index={2}
            reduceMotion={reduceMotion}
          />
        </motion.div>

        {/* Main library */}
        <section
          className="overflow-hidden rounded-[22px] border bg-white shadow-[0_4px_24px_rgba(38,59,51,0.035)]"
          style={{ borderColor: COLORS.border }}
        >
          {/* Library heading */}
          <div className="flex flex-col justify-between gap-4 border-b px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <div>
              <h2
                className="text-lg font-semibold"
                style={{ color: COLORS.text }}
              >
                Resume library
              </h2>
              <p className="mt-1 text-xs" style={{ color: COLORS.muted }}>
                Your resumes in one place
              </p>
            </div>

            <div className="relative w-full sm:max-w-[270px]">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: COLORS.subtle }}
              />

              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search resumes..."
                className="h-10 w-full rounded-xl border bg-[#FAF9F6] pl-10 pr-4 text-sm outline-none transition-all duration-200 placeholder:text-[#A0A39C] focus:border-[#719681] focus:bg-white focus:ring-2 focus:ring-[#719681]/10"
                style={{
                  borderColor: COLORS.border,
                  color: COLORS.text,
                }}
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-1 border-b px-4 pt-3 sm:px-7">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.value;

              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className="relative flex cursor-pointer items-center gap-2 rounded-t-lg px-3 py-3 text-sm font-medium transition-colors duration-200"
                  style={{
                    color: isActive ? COLORS.primary : COLORS.muted,
                  }}
                >
                  {tab.label}

                  <span
                    className="rounded-md px-1.5 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: isActive
                        ? "#EAF0EB"
                        : COLORS.surfaceSoft,
                      color: isActive ? COLORS.primary : COLORS.muted,
                    }}
                  >
                    {tab.count}
                  </span>

                  {isActive && (
                    <motion.div
                      layoutId="resume-tab-indicator"
                      className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full"
                      style={{ backgroundColor: COLORS.primary }}
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="p-4 sm:p-7">
            {error && (
              <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#E7D5CE] bg-[#FBF4F1] px-4 py-3 text-sm text-[#A45F4B]">
                <span>{error}</span>
                <button
                  onClick={() => loadResumes()}
                  className="cursor-pointer font-medium underline underline-offset-2"
                >
                  Try again
                </button>
              </div>
            )}

            {loading ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center">
                <Loader2
                  size={25}
                  className="animate-spin"
                  style={{ color: COLORS.sage }}
                />
                <p className="mt-4 text-sm" style={{ color: COLORS.muted }}>
                  Loading your resumes...
                </p>
              </div>
            ) : filteredResumes.length === 0 ? (
              <div className="flex min-h-[330px] flex-col items-center justify-center px-5 text-center">
                <IconContainer className="mb-4 h-14 w-14 rounded-2xl bg-[#F2F0E9] text-[#315E50]">
                  {searchQuery ? (
                    <Search size={23} strokeWidth={1.6} />
                  ) : (
                    <FileText size={23} strokeWidth={1.6} />
                  )}
                </IconContainer>

                <h3
                  className="text-lg font-semibold"
                  style={{ color: COLORS.text }}
                >
                  {searchQuery
                    ? "No matching resumes"
                    : activeTab === "ALL"
                      ? "Your library is waiting"
                      : activeTab === "BUILDER"
                        ? "No created resumes yet"
                        : "No uploaded resumes yet"}
                </h3>

                <p
                  className="mt-2 max-w-sm text-sm leading-6"
                  style={{ color: COLORS.muted }}
                >
                  {searchQuery
                    ? "Try another title or keyword to find what you're looking for."
                    : "Create a new resume or upload an existing one to start building your career profile."}
                </p>

                {searchQuery ? (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="mt-5 cursor-pointer text-sm font-medium underline underline-offset-4"
                    style={{ color: COLORS.primary }}
                  >
                    Clear search
                  </button>
                ) : (
                  <Link
                    href="/resume/new"
                    className="mt-5 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl px-4 text-sm font-medium text-white transition-all hover:-translate-y-0.5"
                    style={{ backgroundColor: COLORS.primary }}
                  >
                    <Plus size={16} />
                    Create your first resume
                  </Link>
                )}
              </div>
            ) : (
              <motion.div
                variants={staggerContainer}
                initial={reduceMotion ? false : "hidden"}
                animate={reduceMotion ? undefined : "visible"}
                className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {filteredResumes.map((resume) => {
                    const isBuilder = resume.type === "BUILDER";
                    const latestAnalysis = getLatestAnalysis(resume);
                    const score =
                      getAnalysisScore(latestAnalysis) ?? resume.atsScore;
                    const isBusy = actionId === resume.id;

                    return (
                      <motion.article
                        key={resume.id}
                        layout={!reduceMotion}
                        variants={itemVariants}
                        initial={reduceMotion ? false : "hidden"}
                        animate="visible"
                        exit={
                          reduceMotion
                            ? undefined
                            : { opacity: 0, scale: 0.97, y: 8 }
                        }
                        whileHover={
                          reduceMotion
                            ? undefined
                            : {
                                y: -4,
                                transition: { duration: 0.2 },
                              }
                        }
                        className="group relative flex min-h-[280px] flex-col overflow-visible rounded-2xl border bg-white p-5 shadow-[0_2px_10px_rgba(38,59,51,0.025)] transition-shadow duration-300 hover:shadow-[0_12px_30px_rgba(38,59,51,0.075)]"
                        style={{ borderColor: COLORS.border }}
                      >
                        {/* Card top */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <IconContainer
                              className={
                                isBuilder
                                  ? "bg-[#EAF0EB] text-[#315E50]"
                                  : "bg-[#F2F0E9] text-[#66736B]"
                              }
                            >
                              {isBuilder ? (
                                <FileText size={19} strokeWidth={1.7} />
                              ) : (
                                <Upload size={19} strokeWidth={1.7} />
                              )}
                            </IconContainer>

                            <div className="min-w-0">
                              <span
                                className="block text-[10px] font-medium uppercase tracking-[0.13em]"
                                style={{ color: COLORS.muted }}
                              >
                                {isBuilder ? "Revio resume" : "Uploaded file"}
                              </span>

                              <span
                                className="mt-1 block text-xs"
                                style={{ color: COLORS.subtle }}
                              >
                                {formatDate(
                                  resume.updatedAt || resume.createdAt,
                                )}
                              </span>
                            </div>
                          </div>

                          <div className="relative">
                            <button
                              onClick={() =>
                                setOpenMenu(
                                  openMenu === resume.id ? null : resume.id,
                                )
                              }
                              disabled={isBusy}
                              aria-label="Resume actions"
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#858A83] transition-colors hover:bg-[#F2F0E9] hover:text-[#263B33] disabled:cursor-not-allowed"
                            >
                              {isBusy ? (
                                <Loader2 size={17} className="animate-spin" />
                              ) : (
                                <MoreHorizontal size={19} />
                              )}
                            </button>

                            <AnimatePresence>
                              {openMenu === resume.id && (
                                <motion.div
                                  initial={
                                    reduceMotion
                                      ? false
                                      : { opacity: 0, y: -5, scale: 0.98 }
                                  }
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: -5, scale: 0.98 }}
                                  transition={{ duration: 0.15 }}
                                  className="absolute right-0 top-10 z-30 w-44 overflow-hidden rounded-xl border bg-white p-1.5 shadow-[0_12px_30px_rgba(38,59,51,0.14)]"
                                  style={{ borderColor: COLORS.border }}
                                >
                                  {isBuilder && (
                                    <button
                                      onClick={() =>
                                        manageResume(resume, "duplicate")
                                      }
                                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors hover:bg-[#F2F0E9]"
                                      style={{ color: COLORS.text }}
                                    >
                                      <Copy size={14} />
                                      Duplicate
                                    </button>
                                  )}

                                  <button
                                    onClick={() =>
                                      manageResume(resume, "delete")
                                    }
                                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-[#A45F4B] transition-colors hover:bg-[#FBF4F1]"
                                  >
                                    <Trash2 size={14} />
                                    Delete
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {/* Title */}
                        <div className="mt-5">
                          <h3
                            className="truncate text-[16px] font-semibold tracking-tight"
                            style={{ color: COLORS.text }}
                            title={
                              resume.title ||
                              resume.fileName ||
                              "Untitled resume"
                            }
                          >
                            {resume.title ||
                              resume.fileName ||
                              "Untitled resume"}
                          </h3>

                          <p
                            className="mt-1.5 truncate text-xs"
                            style={{ color: COLORS.muted }}
                          >
                            {isBuilder
                              ? `Template: ${resume.template || "Default"}`
                              : [
                                  resume.fileName || "Uploaded document",
                                  getFileSize(resume.fileSize),
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                          </p>
                        </div>

                        {/* Score section */}
                        <div
                          className="mt-5 flex items-center justify-between rounded-xl border px-3.5 py-3"
                          style={{
                            backgroundColor: "#FAF9F6",
                            borderColor: COLORS.border,
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <BarChart3
                              size={16}
                              style={{ color: COLORS.sage }}
                            />
                            <span
                              className="text-xs font-medium"
                              style={{ color: COLORS.muted }}
                            >
                              ATS score
                            </span>
                          </div>

                          {score !== null && score !== undefined ? (
                            <span
                              className="text-sm font-semibold tabular-nums"
                              style={{ color: COLORS.primary }}
                            >
                              {score}
                              <span className="ml-0.5 text-[10px] font-medium">
                                /100
                              </span>
                            </span>
                          ) : (
                            <span
                              className="text-xs"
                              style={{ color: COLORS.subtle }}
                            >
                              Not analysed
                            </span>
                          )}
                        </div>

                        {/* Analysis status */}
                        {latestAnalysis && (
                          <div className="mt-3 flex items-center gap-2 text-[11px]">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                backgroundColor:
                                  latestAnalysis.status?.toLowerCase() ===
                                  "completed"
                                    ? COLORS.sage
                                    : COLORS.subtle,
                              }}
                            />
                            <span style={{ color: COLORS.muted }}>
                              Latest analysis:{" "}
                              {getStatusLabel(latestAnalysis.status)}
                            </span>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="mt-auto flex items-center gap-2 pt-5">
                          {isBuilder ? (
                            <Link
                              href={`/resume/${resume.id}`}
                              className="group/edit flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_5px_12px_rgba(49,94,80,0.18)]"
                              style={{ backgroundColor: COLORS.primary }}
                            >
                              Edit resume
                              <ArrowRight
                                size={14}
                                className="transition-transform duration-200 group-hover/edit:translate-x-0.5"
                              />
                            </Link>
                          ) : (
                            <a
                              href={resume.fileUrl || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(event) => {
                                if (!resume.fileUrl) event.preventDefault();
                              }}
                              className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F7F5EF]"
                              style={{
                                borderColor: COLORS.border,
                                color: COLORS.text,
                              }}
                            >
                              <Download size={14} />
                              View original
                            </a>
                          )}

                          {!isBuilder && (
                            <Link
                              href={`/resume/${resume.id}`}
                              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F2F0E9]"
                              style={{
                                borderColor: COLORS.border,
                                color: COLORS.primary,
                              }}
                              title="View analysis"
                            >
                              <BarChart3 size={16} />
                            </Link>
                          )}
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </div>

          {/* Footer */}
          {!loading && filteredResumes.length > 0 && (
            <div
              className="flex flex-col gap-2 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7"
              style={{
                borderColor: COLORS.border,
                backgroundColor: "#FCFBF8",
              }}
            >
              <p className="text-xs" style={{ color: COLORS.muted }}>
                Showing {filteredResumes.length} of {resumes.length} resumes
              </p>

              <p
                className="flex items-center gap-1.5 text-xs"
                style={{ color: COLORS.muted }}
              >
                <Check size={13} style={{ color: COLORS.sage }} />
                Your workspace is up to date
              </p>
            </div>
          )}
        </section>

        {/* Bottom note */}
        <div
          className="mt-6 flex flex-col gap-3 rounded-2xl border bg-white/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: COLORS.border }}
        >
          <div className="flex items-center gap-3">
            <IconContainer className="h-9 w-9 rounded-xl bg-[#EAF0EB] text-[#315E50]">
              <Sparkles size={17} />
            </IconContainer>

            <div>
              <p className="text-sm font-medium" style={{ color: COLORS.text }}>
                Keep improving your resume
              </p>
              <p className="mt-0.5 text-xs" style={{ color: COLORS.muted }}>
                Small improvements can make a meaningful difference.
              </p>
            </div>
          </div>

          <Link
            href="/resume/new"
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium transition-colors hover:opacity-70"
            style={{ color: COLORS.primary }}
          >
            Create another resume
            <ArrowDownRight size={14} />
          </Link>
        </div>
      </motion.div>

      {/* Close open menus when clicking outside */}
      {openMenu && (
        <button
          aria-label="Close resume menu"
          onClick={() => setOpenMenu(null)}
          className="fixed inset-0 z-10 cursor-default"
        />
      )}
    </main>
  );
}

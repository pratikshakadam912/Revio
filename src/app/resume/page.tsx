"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  FileText,
  FileUp,
  Plus,
  Search,
  RefreshCw,
  MoreVertical,
  Pencil,
  Copy,
  Trash2,
  ExternalLink,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Save,
  FileSearch,
  Loader2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const COLORS = {
  background: "#F7F5EF",
  surface: "#FFFFFF",
  primary: "#315E50",
  sage: "#719681",
  border: "#E7E5DC",
  muted: "#77796F",
  subtle: "#A3A397",
  text: "#252821",
};

const ITEMS_PER_PAGE = 6;

type Analysis = {
  id?: string;
  score?: number | null;
  atsScore?: number | null;
  overallScore?: number | null;
  status?: string;
  createdAt?: string;
};

type Resume = {
  id: string;
  title: string;
  type: "BUILDER" | "ATS_UPLOAD" | string;
  template?: string | null;
  status?: string | null;
  atsScore?: number | null;
  fileName?: string | null;
  fileUrl?: string | null;
  fileSize?: number | null;
  fileType?: string | null;
  createdAt: string;
  updatedAt: string;
  analyses?: Analysis[];
};

type Tab = "all" | "builder" | "uploaded";
type SortOrder = "newest" | "oldest" | "alphabetical";

function getAnalysisScore(resume: Resume): number | null {
  const latestAnalysis = resume.analyses?.[0];

  const score =
    latestAnalysis?.score ??
    latestAnalysis?.atsScore ??
    latestAnalysis?.overallScore ??
    resume.atsScore;

  return typeof score === "number" && Number.isFinite(score)
    ? Math.min(100, Math.max(0, score))
    : null;
}

function getScoreLabel(score: number) {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Needs improvement";
  return "Low";
}

function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatFileSize(bytes?: number | null) {
  if (!bytes || bytes <= 0) return "File size unavailable";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getPaginationItems(
  totalPages: number,
  currentPage: number,
): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "ellipsis",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis",
    totalPages,
  ];
}

export default function ResumeManagementPage() {
  const reduceMotion = useReducedMotion() ?? false;

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [editingResumeId, setEditingResumeId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<Resume | null>(null);

  const loadResumes = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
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
        throw new Error(result?.error || "Unable to load your resumes.");
      }

      const resumeList = Array.isArray(result)
        ? result
        : (result.resumes ?? result.data ?? []);

      setResumes(
        [...resumeList].sort(
          (a: Resume, b: Resume) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        ),
      );
    } catch (err) {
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

  const builderCount = resumes.filter(
    (resume) => resume.type === "BUILDER",
  ).length;

  const uploadedCount = resumes.filter(
    (resume) => resume.type === "ATS_UPLOAD",
  ).length;

  const filteredResumes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return resumes.filter((resume) => {
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "builder" && resume.type === "BUILDER") ||
        (activeTab === "uploaded" && resume.type === "ATS_UPLOAD");

      const matchesSearch =
        !query ||
        (resume.title || "").toLowerCase().includes(query) ||
        (resume.fileName || "").toLowerCase().includes(query) ||
        (resume.template || "").toLowerCase().includes(query);

      return matchesTab && matchesSearch;
    });
  }, [resumes, activeTab, searchQuery]);

  const sortedResumes = useMemo(() => {
    return [...filteredResumes].sort((a, b) => {
      switch (sortOrder) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );

        case "alphabetical":
          return (a.title || a.fileName || "").localeCompare(
            b.title || b.fileName || "",
            undefined,
            { sensitivity: "base" },
          );

        case "newest":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [filteredResumes, sortOrder]);

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(sortedResumes.length / ITEMS_PER_PAGE),
  );

  // Keep the displayed page valid if resumes are deleted or filtered.
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedResumes = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;

    return sortedResumes.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedResumes, safeCurrentPage]);

  const paginationItems = useMemo(
    () => getPaginationItems(totalPages, safeCurrentPage),
    [totalPages, safeCurrentPage],
  );

  const firstVisibleResume =
    sortedResumes.length === 0 ? 0 : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;

  const lastVisibleResume = Math.min(
    safeCurrentPage * ITEMS_PER_PAGE,
    sortedResumes.length,
  );

  function changeTab(tab: Tab) {
    setActiveTab(tab);
    setCurrentPage(1);
    setOpenMenu(null);
  }

  function changeSearch(value: string) {
    setSearchQuery(value);
    setCurrentPage(1);
  }

  function changeSort(value: SortOrder) {
    setSortOrder(value);
    setCurrentPage(1);
  }

  async function manageResume(resume: Resume, action: "duplicate" | "delete") {
    try {
      setActionId(resume.id);
      setOpenMenu(null);
      setError("");

      const response = await fetch("/api/resume/manage", {
        method: action === "duplicate" ? "POST" : "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeId: resume.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.error ||
            `Unable to ${action === "duplicate" ? "duplicate" : "delete"} resume.`,
        );
      }

      if (action === "delete") {
        setDeleteTarget(null);
      }

      await loadResumes(true);
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setActionId(null);
    }
  }

  function startRename(resume: Resume) {
    setEditingResumeId(resume.id);
    setEditTitle(resume.title || resume.fileName || "");
    setOpenMenu(null);
  }

  function cancelRename() {
    setEditingResumeId(null);
    setEditTitle("");
  }

  async function renameResume(resume: Resume) {
    const title = editTitle.trim();

    if (!title) {
      window.alert("Please enter a resume title.");
      return;
    }

    if (title.length > 120) {
      window.alert("Resume title cannot exceed 120 characters.");
      return;
    }

    try {
      setActionId(resume.id);
      setError("");

      const response = await fetch("/api/resume/manage", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeId: resume.id,
          title,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error || "Unable to rename resume.");
      }

      setResumes((current) =>
        current.map((item) =>
          item.id === resume.id
            ? {
                ...item,
                title: result.resume?.title ?? title,
                updatedAt: result.resume?.updatedAt ?? item.updatedAt,
              }
            : item,
        ),
      );

      cancelRename();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Unable to rename resume.",
      );
    } finally {
      setActionId(null);
    }
  }

  const stats = [
    { label: "Total resumes", value: resumes.length, icon: FileText },
    { label: "My resumes", value: builderCount, icon: Pencil },
    { label: "Uploaded resumes", value: uploadedCount, icon: FileUp },
  ];

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "all", label: "All resumes", count: resumes.length },
    { id: "builder", label: "My resumes", count: builderCount },
    { id: "uploaded", label: "Uploaded", count: uploadedCount },
  ];

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: COLORS.background,
        color: COLORS.text,
      }}
    >
      <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-8 lg:px-10">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p
              className="mb-2 text-xs font-semibold uppercase tracking-[0.18em]"
              style={{ color: COLORS.sage }}
            >
              Your workspace
            </p>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              My Resumes
            </h1>

            <p
              className="mt-2 max-w-xl text-sm"
              style={{ color: COLORS.muted }}
            >
              Manage, organize, and improve all your resumes in one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => loadResumes(true)}
              disabled={refreshing || loading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
              style={{
                borderColor: COLORS.border,
                color: COLORS.primary,
                backgroundColor: COLORS.surface,
              }}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/resume/builder"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: COLORS.primary }}
            >
              <Plus size={17} />
              Create resume
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border p-5"
                style={{
                  backgroundColor: COLORS.surface,
                  borderColor: COLORS.border,
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: COLORS.muted }}>
                      {stat.label}
                    </p>

                    <p className="mt-2 text-3xl font-semibold tabular-nums">
                      {stat.value}
                    </p>
                  </div>

                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "#EDF2EC" }}
                  >
                    <Icon size={20} style={{ color: COLORS.primary }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Resume list */}
        <section
          className="rounded-2xl border p-5 sm:p-7"
          style={{
            backgroundColor: COLORS.surface,
            borderColor: COLORS.border,
          }}
        >
          {/* Tabs */}
          <div
            className="mb-6 flex flex-wrap items-center gap-2 border-b pb-5"
            style={{ borderColor: COLORS.border }}
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => changeTab(tab.id)}
                  aria-pressed={active}
                  className="cursor-pointer rounded-xl px-4 py-2.5 text-sm font-medium transition"
                  style={{
                    backgroundColor: active ? "#EAF0E9" : "transparent",
                    color: active ? COLORS.primary : COLORS.muted,
                  }}
                >
                  {tab.label}
                  <span className="ml-2 text-xs opacity-70">{tab.count}</span>
                </button>
              );
            })}
          </div>

          {/* Search and sorting */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row">
            <div
              className="flex flex-1 items-center gap-3 rounded-xl border px-4"
              style={{
                backgroundColor: "#FFFFFF",
                borderColor: COLORS.border,
              }}
            >
              <Search size={17} style={{ color: COLORS.subtle }} />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => changeSearch(event.target.value)}
                placeholder="Search by resume title, file, or template..."
                className="h-12 w-full cursor-text bg-transparent text-sm outline-none"
                style={{ color: COLORS.text }}
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => changeSearch("")}
                  aria-label="Clear search"
                  className="cursor-pointer"
                >
                  <X size={16} style={{ color: COLORS.muted }} />
                </button>
              )}
            </div>

            <select
              value={sortOrder}
              onChange={(event) => changeSort(event.target.value as SortOrder)}
              className="cursor-pointer rounded-xl border px-4 py-3 text-sm outline-none"
              style={{
                backgroundColor: "#FFFFFF",
                borderColor: COLORS.border,
                color: COLORS.primary,
              }}
              aria-label="Sort resumes"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="alphabetical">Alphabetical</option>
            </select>
          </div>

          {/* Error state */}
          {error && resumes.length === 0 && !loading && (
            <div
              className="mb-5 flex items-start gap-3 rounded-xl border p-4"
              style={{
                backgroundColor: "#FFF8F5",
                borderColor: "#F0D8CE",
              }}
            >
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0"
                style={{ color: "#B45D43" }}
              />

              <div className="flex-1">
                <p className="text-sm font-semibold">
                  Could not load your resumes
                </p>
                <p className="mt-1 text-sm" style={{ color: COLORS.muted }}>
                  {error}
                </p>
              </div>

              <button
                type="button"
                onClick={() => loadResumes()}
                className="cursor-pointer text-sm font-semibold"
                style={{ color: COLORS.primary }}
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex min-h-[250px] flex-col items-center justify-center">
              <Loader2
                size={30}
                className="animate-spin"
                style={{ color: COLORS.sage }}
              />
              <p className="mt-4 text-sm" style={{ color: COLORS.muted }}>
                Loading your resumes...
              </p>
            </div>
          )}

          {/* Empty state */}
          {!loading && !error && resumes.length === 0 && (
            <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
              <div
                className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{ backgroundColor: "#EDF2EC" }}
              >
                <FileText size={29} style={{ color: COLORS.primary }} />
              </div>

              <h2 className="text-lg font-semibold">No resumes yet</h2>

              <p
                className="mt-2 max-w-sm text-sm"
                style={{ color: COLORS.muted }}
              >
                Create your first professional resume or upload an existing one
                to get started.
              </p>

              <Link
                href="/resume/builder"
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white"
                style={{ backgroundColor: COLORS.primary }}
              >
                <Plus size={17} />
                Create your first resume
              </Link>
            </div>
          )}

          {/* No search results */}
          {!loading && resumes.length > 0 && sortedResumes.length === 0 && (
            <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
              <Search size={28} style={{ color: COLORS.subtle }} />

              <h2 className="mt-4 text-base font-semibold">
                No matching resumes
              </h2>

              <p className="mt-2 text-sm" style={{ color: COLORS.muted }}>
                Try another search term or select a different category.
              </p>

              <button
                type="button"
                onClick={() => {
                  changeSearch("");
                  changeTab("all");
                }}
                className="mt-4 cursor-pointer text-sm font-semibold"
                style={{ color: COLORS.primary }}
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Resume cards */}
          {!loading && paginatedResumes.length > 0 && (
            <>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {paginatedResumes.map((resume, index) => {
                  const score = getAnalysisScore(resume);
                  const isUploaded = resume.type === "ATS_UPLOAD";
                  const isBusy = actionId === resume.id;
                  const isEditing = editingResumeId === resume.id;

                  return (
                    <motion.article
                      key={resume.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.3,
                        delay: reduceMotion ? 0 : index * 0.04,
                      }}
                      className="relative rounded-2xl border p-5 transition hover:shadow-md"
                      style={{
                        backgroundColor: "#FFFFFF",
                        borderColor: COLORS.border,
                      }}
                    >
                      {/* Card header */}
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                          style={{ backgroundColor: "#EDF2EC" }}
                        >
                          {isUploaded ? (
                            <FileUp
                              size={21}
                              style={{ color: COLORS.primary }}
                            />
                          ) : (
                            <FileText
                              size={21}
                              style={{ color: COLORS.primary }}
                            />
                          )}
                        </div>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenu(
                                openMenu === resume.id ? null : resume.id,
                              )
                            }
                            disabled={isBusy || isEditing}
                            className="cursor-pointer rounded-lg p-2 transition hover:bg-[#F4F3EE] disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Resume actions"
                          >
                            <MoreVertical
                              size={19}
                              style={{ color: COLORS.muted }}
                            />
                          </button>

                          {openMenu === resume.id && (
                            <>
                              <button
                                type="button"
                                aria-label="Close menu"
                                className="fixed inset-0 z-10 cursor-pointer"
                                onClick={() => setOpenMenu(null)}
                              />

                              <div
                                className="absolute right-0 top-10 z-20 w-44 overflow-hidden rounded-xl border py-1 shadow-lg"
                                style={{
                                  backgroundColor: "#FFFFFF",
                                  borderColor: COLORS.border,
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => startRename(resume)}
                                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-[#F7F5EF]"
                                >
                                  <Pencil size={15} />
                                  Rename
                                </button>

                                {!isUploaded && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      manageResume(resume, "duplicate")
                                    }
                                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-[#F7F5EF]"
                                  >
                                    <Copy size={15} />
                                    Duplicate
                                  </button>
                                )}

                                <div
                                  className="my-1 border-t"
                                  style={{ borderColor: COLORS.border }}
                                />

                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenu(null);
                                    setDeleteTarget(resume);
                                  }}
                                  className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50"
                                >
                                  <Trash2 size={15} />
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Resume title / rename editor */}
                      <div className="mt-4 min-h-[68px]">
                        {isEditing ? (
                          <div>
                            <input
                              autoFocus
                              type="text"
                              maxLength={120}
                              value={editTitle}
                              onChange={(event) =>
                                setEditTitle(event.target.value)
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  renameResume(resume);
                                }

                                if (event.key === "Escape") {
                                  cancelRename();
                                }
                              }}
                              placeholder="Enter resume title"
                              className="w-full cursor-text rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#719681]/30"
                              style={{
                                borderColor: COLORS.sage,
                                color: COLORS.text,
                              }}
                            />

                            <div className="mt-2 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => renameResume(resume)}
                                disabled={isBusy || !editTitle.trim()}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                style={{ backgroundColor: COLORS.primary }}
                              >
                                {isBusy ? (
                                  <Loader2 size={13} className="animate-spin" />
                                ) : (
                                  <Save size={13} />
                                )}
                                Save
                              </button>

                              <button
                                type="button"
                                onClick={cancelRename}
                                disabled={isBusy}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50"
                                style={{
                                  borderColor: COLORS.border,
                                  color: COLORS.muted,
                                }}
                              >
                                <X size={13} />
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <h2
                              className="truncate text-base font-semibold"
                              title={
                                resume.title ||
                                resume.fileName ||
                                "Untitled resume"
                              }
                            >
                              {resume.title ||
                                resume.fileName ||
                                "Untitled resume"}
                            </h2>

                            <div
                              className="mt-2 flex flex-wrap items-center gap-2 text-xs"
                              style={{ color: COLORS.muted }}
                            >
                              <span
                                className="rounded-md px-2 py-1 font-medium"
                                style={{
                                  backgroundColor: isUploaded
                                    ? "#F0EEE7"
                                    : "#EDF2EC",
                                  color: COLORS.primary,
                                }}
                              >
                                {isUploaded ? "Uploaded" : "Builder"}
                              </span>

                              {resume.template && (
                                <span className="truncate">
                                  {resume.template} template
                                </span>
                              )}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Uploaded file details */}
                      {isUploaded && (
                        <div
                          className="mt-4 rounded-xl border p-3"
                          style={{
                            backgroundColor: "#FAF9F6",
                            borderColor: COLORS.border,
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <FileSearch
                              size={16}
                              style={{ color: COLORS.sage }}
                            />

                            <span
                              className="truncate text-xs font-medium"
                              style={{ color: COLORS.text }}
                            >
                              {resume.fileName || "Uploaded resume"}
                            </span>
                          </div>

                          <p
                            className="mt-2 text-[11px]"
                            style={{ color: COLORS.muted }}
                          >
                            {formatFileSize(resume.fileSize)}
                          </p>
                        </div>
                      )}

                      {/* ATS Score */}
                      <div
                        className="mt-5 rounded-xl border px-3.5 py-3.5"
                        style={{
                          backgroundColor: "#FAF9F6",
                          borderColor: COLORS.border,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <BarChart3
                              size={16}
                              style={{ color: COLORS.sage }}
                            />

                            <span
                              className="text-xs font-medium"
                              style={{ color: COLORS.muted }}
                            >
                              ATS compatibility
                            </span>
                          </div>

                          {score !== null ? (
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

                        {score !== null && (
                          <>
                            <div
                              className="mt-3 h-2 overflow-hidden rounded-full"
                              style={{ backgroundColor: "#E7E5DC" }}
                            >
                              <motion.div
                                initial={reduceMotion ? false : { width: 0 }}
                                animate={{ width: `${score}%` }}
                                transition={{
                                  duration: 0.7,
                                  ease: "easeOut",
                                }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: COLORS.sage }}
                              />
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                              <span
                                className="text-[10px]"
                                style={{ color: COLORS.muted }}
                              >
                                Resume compatibility
                              </span>

                              <span
                                className="text-[10px] font-semibold"
                                style={{ color: COLORS.primary }}
                              >
                                {getScoreLabel(score)}
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Updated date */}
                      <div
                        className="mt-4 flex items-center gap-2 text-xs"
                        style={{ color: COLORS.muted }}
                      >
                        <Clock size={14} />
                        Updated {formatDate(resume.updatedAt)}
                      </div>

                      {/* Actions */}
                      <div
                        className="mt-5 flex flex-wrap gap-2 border-t pt-4"
                        style={{ borderColor: COLORS.border }}
                      >
                        {!isUploaded ? (
                          <Link
                            href={`/resume/builder/${resume.id}`}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                            style={{ backgroundColor: COLORS.primary }}
                          >
                            <Pencil size={14} />
                            Edit resume
                          </Link>
                        ) : (
                          resume.fileUrl && (
                            <a
                              href={resume.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition hover:bg-[#F7F5EF]"
                              style={{
                                borderColor: COLORS.border,
                                color: COLORS.primary,
                              }}
                            >
                              <ExternalLink size={14} />
                              View original
                            </a>
                          )
                        )}

                        <Link
                          href={`/resume/${resume.id}/analysis`}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition hover:bg-[#F7F5EF]"
                          style={{
                            borderColor: COLORS.border,
                            color: COLORS.primary,
                          }}
                        >
                          <BarChart3 size={14} />
                          Analysis
                        </Link>
                      </div>

                      {/* Action loading overlay */}
                      {isBusy && (
                        <div
                          className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl"
                          style={{ backgroundColor: "rgba(255,255,255,0.72)" }}
                        >
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <Loader2
                              size={18}
                              className="animate-spin"
                              style={{ color: COLORS.primary }}
                            />
                            <span style={{ color: COLORS.primary }}>
                              Processing...
                            </span>
                          </div>
                        </div>
                      )}
                    </motion.article>
                  );
                })}
              </div>

              {/* Pagination */}
              {sortedResumes.length > 0 && (
                <div
                  className="mt-8 flex flex-col items-center justify-between gap-4 border-t pt-6 sm:flex-row"
                  style={{ borderColor: COLORS.border }}
                >
                  <p
                    className="text-xs sm:text-sm"
                    style={{ color: COLORS.muted }}
                  >
                    Showing{" "}
                    <span
                      className="font-semibold"
                      style={{ color: COLORS.text }}
                    >
                      {firstVisibleResume}–{lastVisibleResume}
                    </span>{" "}
                    of{" "}
                    <span
                      className="font-semibold"
                      style={{ color: COLORS.text }}
                    >
                      {sortedResumes.length}
                    </span>{" "}
                    resumes
                  </p>

                  {totalPages > 1 && (
                    <nav
                      aria-label="Resume pagination"
                      className="flex flex-wrap items-center justify-center gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((page) => Math.max(1, page - 1))
                        }
                        disabled={safeCurrentPage === 1}
                        className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border px-3 text-xs font-medium transition hover:bg-[#EDF2EC] disabled:cursor-not-allowed disabled:opacity-40"
                        style={{
                          borderColor: COLORS.border,
                          color: COLORS.primary,
                        }}
                        aria-label="Previous page"
                      >
                        <ChevronLeft size={15} />
                        <span className="hidden sm:inline">Previous</span>
                      </button>

                      {paginationItems.map((item, index) =>
                        item === "ellipsis" ? (
                          <span
                            key={`ellipsis-${index}`}
                            className="flex h-9 min-w-8 items-center justify-center text-sm"
                            style={{ color: COLORS.subtle }}
                          >
                            ...
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setCurrentPage(item)}
                            aria-label={`Go to page ${item}`}
                            aria-current={
                              safeCurrentPage === item ? "page" : undefined
                            }
                            className="h-9 min-w-9 cursor-pointer rounded-lg border px-3 text-xs font-semibold transition hover:bg-[#EDF2EC] disabled:cursor-not-allowed"
                            style={{
                              borderColor:
                                safeCurrentPage === item
                                  ? COLORS.primary
                                  : COLORS.border,
                              backgroundColor:
                                safeCurrentPage === item
                                  ? COLORS.primary
                                  : "#FFFFFF",
                              color:
                                safeCurrentPage === item
                                  ? "#FFFFFF"
                                  : COLORS.primary,
                            }}
                          >
                            {item}
                          </button>
                        ),
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((page) =>
                            Math.min(totalPages, page + 1),
                          )
                        }
                        disabled={safeCurrentPage === totalPages}
                        className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border px-3 text-xs font-medium transition hover:bg-[#EDF2EC] disabled:cursor-not-allowed disabled:opacity-40"
                        style={{
                          borderColor: COLORS.border,
                          color: COLORS.primary,
                        }}
                        aria-label="Next page"
                      >
                        <span className="hidden sm:inline">Next</span>
                        <ChevronRight size={15} />
                      </button>
                    </nav>
                  )}
                </div>
              )}
            </>
          )}

          {/* Refresh error */}
          {!loading && error && resumes.length > 0 && (
            <div
              className="mt-5 flex items-center justify-between gap-3 rounded-xl border p-3"
              style={{
                backgroundColor: "#FFF8F5",
                borderColor: "#F0D8CE",
              }}
            >
              <p className="text-xs" style={{ color: "#9B4D38" }}>
                {error}
              </p>

              <button
                type="button"
                onClick={() => loadResumes(true)}
                className="shrink-0 cursor-pointer text-xs font-semibold"
                style={{ color: COLORS.primary }}
              >
                Try again
              </button>
            </div>
          )}
        </section>

        {/* Footer note */}
        <div
          className="mt-6 flex items-center justify-center gap-2 text-xs"
          style={{ color: COLORS.subtle }}
        >
          <CheckCircle2 size={14} />
          Your resumes are securely saved in your workspace.
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-[3px]"
          role="presentation"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-resume-title"
            aria-describedby="delete-resume-description"
            className="w-full max-w-md overflow-hidden rounded-2xl border bg-white shadow-2xl"
            style={{ borderColor: COLORS.border }}
          >
            <div className="p-6 sm:p-7">
              <div className="flex items-start justify-between">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: "#FFF0EC" }}
                >
                  <AlertTriangle size={23} color="#B45D43" />
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={actionId === deleteTarget.id}
                  aria-label="Close confirmation"
                  className="cursor-pointer rounded-lg p-2 transition hover:bg-[#F7F5EF] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <X size={19} style={{ color: COLORS.muted }} />
                </button>
              </div>

              <h2
                id="delete-resume-title"
                className="mt-5 text-xl font-semibold"
                style={{ color: COLORS.text }}
              >
                Delete this resume?
              </h2>

              <p
                id="delete-resume-description"
                className="mt-2 text-sm leading-6"
                style={{ color: COLORS.muted }}
              >
                Are you sure you want to delete{" "}
                <span className="font-semibold" style={{ color: COLORS.text }}>
                  &quot;
                  {deleteTarget.title ||
                    deleteTarget.fileName ||
                    "Untitled resume"}
                  &quot;
                </span>
                ? This action cannot be undone.
              </p>

              <div
                className="mt-6 flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end"
                style={{ borderColor: COLORS.border }}
              >
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={actionId === deleteTarget.id}
                  className="cursor-pointer rounded-xl border px-5 py-3 text-sm font-semibold transition hover:bg-[#F7F5EF] disabled:cursor-not-allowed disabled:opacity-50"
                  style={{
                    borderColor: COLORS.border,
                    color: COLORS.primary,
                  }}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => manageResume(deleteTarget, "delete")}
                  disabled={actionId === deleteTarget.id}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ backgroundColor: "#B84F42" }}
                >
                  {actionId === deleteTarget.id ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Delete resume
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </main>
  );
}

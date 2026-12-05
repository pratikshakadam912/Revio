"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Copy,
  FileText,
  LoaderCircle,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";

type ResumeAnalysis = {
  id: string;
  status: string;
  overallScore: number | null;
  atsScore: number | null;
  contentScore: number | null;
  skillsScore: number | null;
  experienceScore: number | null;
  createdAt: string;
};

type ResumeItem = {
  id: string;
  title: string;
  type: "BUILDER" | "ATS_UPLOAD";
  template: string;
  status: string;
  atsScore: number | null;
  fileName: string | null;
  fileUrl: string | null;
  fileSize: number | null;
  fileType: string | null;
  createdAt: string;
  updatedAt: string;
  analyses: ResumeAnalysis[];
};

type Tab = "ALL" | "ATS_UPLOAD" | "BUILDER";

const tabs: { id: Tab; label: string }[] = [
  { id: "ALL", label: "All Resumes" },
  { id: "ATS_UPLOAD", label: "ATS Uploaded" },
  { id: "BUILDER", label: "Building Resumes" },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatFileSize(bytes: number | null) {
  if (!bytes) return "PDF document";

  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getLatestScore(resume: ResumeItem) {
  const latestAnalysis = resume.analyses[0];

  return (
    resume.atsScore ??
    latestAnalysis?.overallScore ??
    latestAnalysis?.atsScore ??
    null
  );
}

function getAnalysisScore(analysis: ResumeAnalysis) {
  return analysis.overallScore ?? analysis.atsScore;
}

function getStatusLabel(status: string) {
  switch (status) {
    case "COMPLETED":
      return "Completed";
    case "PROCESSING":
      return "Processing";
    case "PENDING":
      return "Pending";
    case "FAILED":
      return "Failed";
    default:
      return status;
  }
}

export default function MyResumesPage() {
  const router = useRouter();

  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const loadResumes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/resume", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unable to load your resumes.");
      }

      setResumes(result.resumes ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your resumes.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadResumes();
  }, [loadResumes]);

  const filteredResumes = useMemo(() => {
    if (activeTab === "ALL") return resumes;

    return resumes.filter((resume) => resume.type === activeTab);
  }, [resumes, activeTab]);

  const builderCount = resumes.filter(
    (resume) => resume.type === "BUILDER",
  ).length;

  const uploadCount = resumes.filter(
    (resume) => resume.type === "ATS_UPLOAD",
  ).length;

  async function manageResume(
    resumeId: string,
    action: "duplicate" | "delete",
  ) {
    if (
      action === "delete" &&
      !window.confirm("Are you sure you want to delete this resume?")
    ) {
      return;
    }

    setActionId(resumeId);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/resume/manage", {
        method: action === "duplicate" ? "POST" : "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ resumeId }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "The action could not be completed.");
      }

      setNotice(
        action === "duplicate"
          ? "Resume duplicated successfully."
          : "Resume deleted successfully.",
      );

      await loadResumes();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-4 py-8 text-[#263B33] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1400px]">
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/dashboard"
              className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-[#858A83] transition hover:text-[#315E50]"
            >
              <ArrowUpRight className="h-3.5 w-3.5 rotate-[-135deg]" />
              Back to Dashboard
            </Link>

            <p className="mb-2 flex items-center gap-2 text-[10px] font-extrabold tracking-[0.22em] text-[#719681]">
              <Sparkles className="h-3.5 w-3.5" />
              YOUR CAREER WORKSPACE
            </p>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              My Resumes
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#858A83]">
              Manage your uploaded resumes, track ATS analysis, and continue
              building professional resumes.
            </p>
          </div>

          <Link
            href="/resume/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#315E50] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#264B40]"
          >
            <Plus className="h-4 w-4" />
            Create Resume
          </Link>
        </header>

        <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/80 bg-white/75 p-5 shadow-[0_8px_30px_rgba(38,59,51,0.035)]">
            <p className="text-xs font-bold text-[#858A83]">Total Resumes</p>
            <p className="mt-2 text-3xl font-black">{resumes.length}</p>
            <p className="mt-1 text-xs text-[#A0A39C]">All your documents</p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/75 p-5 shadow-[0_8px_30px_rgba(38,59,51,0.035)]">
            <p className="text-xs font-bold text-[#858A83]">ATS Uploaded</p>
            <p className="mt-2 text-3xl font-black">{uploadCount}</p>
            <p className="mt-1 text-xs text-[#A0A39C]">
              Original uploaded files
            </p>
          </div>

          <div className="rounded-2xl border border-white/80 bg-white/75 p-5 shadow-[0_8px_30px_rgba(38,59,51,0.035)]">
            <p className="text-xs font-bold text-[#858A83]">Building Resumes</p>
            <p className="mt-2 text-3xl font-black">{builderCount}</p>
            <p className="mt-1 text-xs text-[#A0A39C]">Created with Revio</p>
          </div>
        </section>

        <section className="rounded-3xl border border-white/80 bg-white/55 p-4 shadow-[0_12px_40px_rgba(38,59,51,0.035)] sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold">Your Library</h2>
              <p className="mt-1 text-xs text-[#858A83]">
                Your resumes are saved to your account.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadResumes()}
              disabled={loading}
              className="rounded-lg border border-[#E7E5DC] bg-white px-3 py-2 text-xs font-bold text-[#52665B] transition hover:border-[#719681] disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          <div className="mb-6 flex gap-2 overflow-x-auto border-b border-[#E7E5DC]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 border-b-2 px-4 py-3 text-xs font-extrabold transition ${
                  activeTab === tab.id
                    ? "border-[#315E50] text-[#315E50]"
                    : "border-transparent text-[#92978F] hover:text-[#52665B]"
                }`}
              >
                {tab.label}
                <span className="ml-2 rounded-full bg-[#F0F0E9] px-2 py-0.5 text-[10px]">
                  {tab.id === "ALL"
                    ? resumes.length
                    : tab.id === "BUILDER"
                      ? builderCount
                      : uploadCount}
                </span>
              </button>
            ))}
          </div>

          {notice && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#719681]/20 bg-[#719681]/10 p-3 text-xs font-semibold text-[#315E50]">
              <CheckCircle2 className="h-4 w-4" />
              {notice}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-2 rounded-xl border border-[#B97862]/20 bg-[#B97862]/10 p-3 text-xs text-[#A45F4B]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center text-[#858A83]">
              <LoaderCircle className="mb-3 h-7 w-7 animate-spin text-[#719681]" />
              <p className="text-sm font-semibold">Loading your resumes...</p>
            </div>
          ) : filteredResumes.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCDDD2] bg-white/40 px-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#719681]/10 text-[#315E50]">
                <FileText className="h-6 w-6" />
              </div>

              <h3 className="mt-5 text-base font-extrabold">
                {activeTab === "ATS_UPLOAD"
                  ? "No uploaded resumes yet"
                  : activeTab === "BUILDER"
                    ? "No resumes in progress"
                    : "Your resume library is empty"}
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-6 text-[#858A83]">
                {activeTab === "ATS_UPLOAD"
                  ? "Your uploaded PDF resumes and their ATS analysis history will appear here."
                  : "Create a resume with Revio and it will be saved here automatically."}
              </p>

              {activeTab !== "ATS_UPLOAD" && (
                <Link
                  href="/resume/new"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#315E50] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#264B40]"
                >
                  <Plus className="h-4 w-4" />
                  Create Your First Resume
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredResumes.map((resume) => {
                const isBuilder = resume.type === "BUILDER";
                const latestScore = getLatestScore(resume);

                return (
                  <article
                    key={resume.id}
                    className="min-w-0 rounded-2xl border border-[#EAE9E1] bg-white/85 p-5 shadow-[0_6px_24px_rgba(38,59,51,0.025)] transition hover:border-[#B7C9BA] hover:shadow-[0_12px_30px_rgba(38,59,51,0.06)]"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#719681]/10 text-[#315E50]">
                        <FileText className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="max-w-full truncate text-sm font-extrabold text-[#263B33]">
                            {isBuilder
                              ? resume.title
                              : resume.fileName || resume.title}
                          </h3>

                          <span className="rounded-full bg-[#F0F0E9] px-2.5 py-1 text-[9px] font-extrabold tracking-wide text-[#647568]">
                            {isBuilder ? "BUILDER" : "ATS UPLOAD"}
                          </span>
                        </div>

                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-[#92978F]">
                          <span className="flex items-center gap-1">
                            <Clock3 className="h-3 w-3" />
                            Updated {formatDate(resume.updatedAt)}
                          </span>

                          {isBuilder ? (
                            <span className="capitalize">
                              {resume.template} template
                            </span>
                          ) : (
                            <span>{formatFileSize(resume.fileSize)}</span>
                          )}
                        </p>
                      </div>

                      {latestScore !== null && (
                        <div className="shrink-0 text-right">
                          <p className="text-[9px] font-bold uppercase tracking-wide text-[#92978F]">
                            ATS Score
                          </p>
                          <p className="mt-1 text-2xl font-black text-[#315E50]">
                            {latestScore}
                            <span className="text-xs text-[#92978F]">/100</span>
                          </p>
                        </div>
                      )}
                    </div>

                    {isBuilder ? (
                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#F0EFE8] pt-4">
                        <button
                          type="button"
                          onClick={() => router.push(`/resume/${resume.id}`)}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#315E50] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#264B40]"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Edit Resume
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void manageResume(resume.id, "duplicate")
                          }
                          disabled={actionId === resume.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#E7E5DC] px-3 py-2.5 text-xs font-bold text-[#647568] transition hover:border-[#719681] disabled:opacity-50"
                        >
                          {actionId === resume.id ? (
                            <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          Duplicate
                        </button>

                        <button
                          type="button"
                          onClick={() => void manageResume(resume.id, "delete")}
                          disabled={actionId === resume.id}
                          className="ml-auto inline-flex items-center gap-2 rounded-lg border border-[#E8D8D1] px-3 py-2.5 text-xs font-bold text-[#A45F4B] transition hover:bg-[#B97862]/5 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#F0EFE8] pt-4">
                          {resume.fileUrl && (
                            <a
                              href={resume.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-lg bg-[#315E50] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#264B40]"
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                              View Original PDF
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              void manageResume(resume.id, "delete")
                            }
                            disabled={actionId === resume.id}
                            className="ml-auto inline-flex items-center gap-2 rounded-lg border border-[#E8D8D1] px-3 py-2.5 text-xs font-bold text-[#A45F4B] transition hover:bg-[#B97862]/5 disabled:opacity-50"
                          >
                            {actionId === resume.id ? (
                              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                            Delete
                          </button>
                        </div>

                        <div className="mt-5 rounded-xl bg-[#F7F7F1] p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <h4 className="text-xs font-extrabold text-[#52665B]">
                              ATS Analysis History
                            </h4>
                            <span className="text-[10px] font-semibold text-[#92978F]">
                              {resume.analyses.length}{" "}
                              {resume.analyses.length === 1
                                ? "analysis"
                                : "analyses"}
                            </span>
                          </div>

                          {resume.analyses.length === 0 ? (
                            <p className="text-xs text-[#92978F]">
                              No analysis history available.
                            </p>
                          ) : (
                            <div className="space-y-2">
                              {resume.analyses.map((analysis) => {
                                const score = getAnalysisScore(analysis);

                                return (
                                  <div
                                    key={analysis.id}
                                    className="flex items-center justify-between gap-3 rounded-lg border border-[#EAE9E1] bg-white px-3 py-2.5"
                                  >
                                    <div>
                                      <p className="text-[11px] font-bold text-[#52665B]">
                                        {formatDate(analysis.createdAt)}
                                      </p>
                                      <p className="mt-1 text-[10px] text-[#92978F]">
                                        {getStatusLabel(analysis.status)}
                                      </p>
                                    </div>

                                    <p className="text-sm font-black text-[#315E50]">
                                      {score !== null ? `${score}/100` : "—"}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

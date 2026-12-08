"use client";

import Link from "next/link";
import {
  ArrowUp,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Code2,
  FileText,
  GraduationCap,
  MessageSquare,
  Plus,
  Search,
  Send,
  Settings2,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: string;
};

const quickPrompts = [
  {
    icon: Target,
    title: "Build my career roadmap",
    description: "Create a personalised plan to reach my career goal.",
    prompt:
      "Help me create a realistic career roadmap. Ask me about my current skills, experience and career goal.",
  },
  {
    icon: BookOpen,
    title: "Create a study plan",
    description: "Build a structured learning schedule.",
    prompt:
      "Help me create a structured study plan based on my current knowledge and career goal.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Prepare for interviews",
    description: "Practise technical and HR interview questions.",
    prompt:
      "Help me prepare for job interviews. Start by understanding the role I am targeting.",
  },
  {
    icon: FileText,
    title: "Review my career profile",
    description: "Understand my strengths and improvement areas.",
    prompt:
      "Help me evaluate my career profile and identify my strengths and areas I should improve.",
  },
];

const initialMessages: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "I'm your Revio AI Career Coach. I can help you plan your career, build practical skills, prepare for interviews, explore opportunities and make informed career decisions.\n\nTell me what you're working towards. If I need more information, I'll ask questions before creating a plan.",
    time: "Just now",
  },
];

export default function AICareerCoachPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = async (value?: string) => {
    const text = (value ?? input).trim();

    if (!text || sending) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      time: "Just now",
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setError("");
    setSending(true);

    try {
      const response = await fetch("/api/ai/career-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to get a response.");
      }

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply,
          time: "Just now",
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  const startNewChat = () => {
    setMessages(initialMessages);
    setInput("");
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-[#172033]">
      <div className="flex min-h-screen">
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-[#101828]/30 lg:hidden"
          />
        )}

        {/* SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-[#E5E9F1] bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-[72px] items-center justify-between border-b border-[#EDF0F5] px-5">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#263DCE] text-white shadow-md shadow-[#263DCE]/20">
                <Sparkles size={19} />
              </div>
              <div>
                <div className="text-lg font-bold tracking-tight">Revio</div>
                <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#8490A5]">
                  Career Intelligence
                </div>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-2 text-[#7B879B] hover:bg-[#F1F4F9] lg:hidden"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-4">
            <button
              type="button"
              onClick={startNewChat}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#263DCE] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-[#263DCE]/15 transition hover:bg-[#1E32B5]"
            >
              <Plus size={17} />
              New conversation
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3">
            <p className="px-3 pb-2 pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#98A2B3]">
              Workspace
            </p>

            <SidebarLink
              href="/dashboard"
              icon={<BarChart3 size={17} />}
              label="Dashboard"
            />
            <SidebarLink
              href="/resumes"
              icon={<FileText size={17} />}
              label="My Resumes"
            />
            <SidebarLink
              href="/analyzer"
              icon={<Search size={17} />}
              label="Resume Analyzer"
            />

            <div className="my-4 border-t border-[#EDF0F5]" />

            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#98A2B3]">
              Career intelligence
            </p>

            <div className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#EEF1FF] px-3 py-3 text-sm font-semibold text-[#263DCE]">
              <Sparkles size={17} />
              AI Career Coach
              <span className="ml-auto h-2 w-2 rounded-full bg-[#263DCE]" />
            </div>

            <SidebarLink
              href="/settings"
              icon={<Settings2 size={17} />}
              label="Settings"
            />
          </nav>

          <div className="border-t border-[#EDF0F5] p-4">
            <div className="rounded-xl border border-[#E8ECF4] bg-[#F8FAFD] p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9EDFF] text-[#3449CF]">
                  <Zap size={15} />
                </div>
                <div>
                  <p className="text-xs font-semibold">Your career workspace</p>
                  <p className="text-[10px] text-[#8792A5]">
                    One place to move forward
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <main className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#E5E9F1] bg-white/95 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-[#E5E9F1] p-2 text-[#66738A] hover:bg-[#F5F7FB] lg:hidden"
              >
                <MessageSquare size={18} />
              </button>
              <div>
                <h1 className="text-sm font-bold text-[#172033]">
                  AI Career Coach
                </h1>
                <p className="mt-0.5 text-[11px] text-[#8994A7]">
                  Your personal career intelligence workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <div className="hidden items-center gap-2 rounded-full border border-[#DDE5F0] bg-[#F8FAFD] px-3 py-1.5 sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A]" />
                <span className="text-[10px] font-semibold text-[#526178]">
                  Career assistant
                </span>
              </div>
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E9F1] bg-[#F5F7FB] text-[#64718A] hover:bg-[#EAF0FF]"
              >
                <UserRound size={17} />
              </button>
            </div>
          </header>

          <div className="mx-auto grid w-full max-w-[1500px] flex-1 grid-cols-1 gap-6 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:p-8">
            {/* CHAT AREA */}
            <section className="flex min-h-[calc(100vh-120px)] min-w-0 flex-col">
              <div className="mb-6">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded-md border border-[#DCE3FF] bg-[#EEF1FF] px-2 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#3449CF]">
                    Intelligence workspace
                  </span>
                  <span className="text-[10px] text-[#98A2B3]">
                    Powered by Revio AI
                  </span>
                </div>

                <h2 className="text-2xl font-bold tracking-tight text-[#172033] sm:text-[30px]">
                  Make your next career move
                  <span className="text-[#3449CF]"> with clarity.</span>
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#758197]">
                  Think through your goals, build practical skills, prepare for
                  opportunities and turn your ambitions into an actionable plan.
                </p>
              </div>

              {/* QUICK START */}
              {messages.length === 1 && (
                <div className="mb-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#344056]">
                      What would you like to work on?
                    </h3>
                    <span className="text-[10px] text-[#98A2B3]">
                      Quick start
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {quickPrompts.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => sendMessage(item.prompt)}
                          className="group cursor-pointer rounded-xl border border-[#E3E8F1] bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[#B8C5FF] hover:shadow-[0_8px_25px_rgba(36,58,130,0.07)]"
                        >
                          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF1FF] text-[#3449CF] transition group-hover:bg-[#3449CF] group-hover:text-white">
                            <Icon size={17} />
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#253149]">
                              {item.title}
                            </span>
                            <ChevronRight
                              size={15}
                              className="text-[#A0AABE] transition group-hover:translate-x-1 group-hover:text-[#3449CF]"
                            />
                          </div>
                          <p className="mt-1 text-[11px] leading-5 text-[#8994A7]">
                            {item.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* CONVERSATION */}
              <div className="flex-1 rounded-2xl border border-[#E3E8F1] bg-white shadow-[0_5px_25px_rgba(27,42,77,0.035)]">
                <div className="flex items-center justify-between border-b border-[#EDF0F5] px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#263DCE] text-white">
                      <Sparkles size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#263149]">
                        Career conversation
                      </p>
                      <p className="text-[10px] text-[#98A2B3]">
                        Ask. Explore. Build your next step.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={startNewChat}
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-[10px] font-semibold text-[#77849A] hover:bg-[#F2F4FA] hover:text-[#3449CF]"
                  >
                    <Plus size={13} className="mr-1 inline" />
                    New chat
                  </button>
                </div>

                <div className="max-h-[520px] min-h-[300px] space-y-5 overflow-y-auto p-4 sm:p-6">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.role === "user"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      {message.role === "assistant" && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#263DCE] text-white">
                          <Sparkles size={15} />
                        </div>
                      )}

                      <div
                        className={`max-w-[88%] ${
                          message.role === "user" ? "order-first" : ""
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-3 text-[13px] leading-7 ${
                            message.role === "user"
                              ? "rounded-tr-sm bg-[#263DCE] text-white"
                              : "rounded-tl-sm border border-[#E9EDF4] bg-[#F8FAFD] text-[#344056]"
                          }`}
                        >
                          {message.content}
                        </div>
                        <p
                          className={`mt-1.5 text-[9px] text-[#A0AABE] ${
                            message.role === "user" ? "text-right" : ""
                          }`}
                        >
                          {message.time}
                        </p>
                      </div>

                      {message.role === "user" && (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E9EDFF] text-[#3449CF]">
                          <UserRound size={15} />
                        </div>
                      )}
                    </div>
                  ))}

                  {sending && (
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#263DCE] text-white">
                        <Sparkles size={15} />
                      </div>
                      <div className="rounded-xl border border-[#E9EDF4] bg-[#F8FAFD] px-4 py-3 text-xs text-[#7D899E]">
                        Thinking through your question...
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="rounded-xl border border-[#F2D5D5] bg-[#FFF7F7] p-3 text-xs leading-5 text-[#B54747]">
                      {error}
                    </div>
                  )}
                </div>

                {/* MESSAGE INPUT */}
                <div className="border-t border-[#EDF0F5] p-4 sm:p-5">
                  <div className="rounded-xl border border-[#DCE3EF] bg-[#FAFBFD] p-2 transition focus-within:border-[#9BAAFB] focus-within:ring-4 focus-within:ring-[#3449CF]/[0.06]">
                    <textarea
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" &&
                          !event.shiftKey &&
                          !event.nativeEvent.isComposing
                        ) {
                          event.preventDefault();
                          void sendMessage();
                        }
                      }}
                      rows={2}
                      disabled={sending}
                      placeholder="Ask anything about your career, learning or next opportunity..."
                      className="w-full resize-none bg-transparent px-3 py-2 text-sm leading-6 text-[#263149] outline-none placeholder:text-[#A0AABE] disabled:cursor-not-allowed"
                    />

                    <div className="flex items-center justify-between px-2 pb-1">
                      <div className="flex items-center gap-2 text-[10px] text-[#98A2B3]">
                        <Sparkles size={12} className="text-[#3449CF]" />
                        Revio Career Intelligence
                      </div>

                      <button
                        type="button"
                        onClick={() => void sendMessage()}
                        disabled={!input.trim() || sending}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#263DCE] text-white transition hover:bg-[#1E32B5] disabled:cursor-not-allowed disabled:opacity-40"
                        aria-label="Send message"
                      >
                        {sending ? (
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        ) : (
                          <ArrowUp size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-center text-[9px] text-[#A0AABE]">
                    AI can make mistakes. Review important career decisions
                    before acting.
                  </p>
                </div>
              </div>
            </section>

            {/* RIGHT INTELLIGENCE PANEL */}
            <aside className="hidden space-y-4 xl:block">
              <div className="rounded-2xl border border-[#E3E8F1] bg-white p-5 shadow-[0_5px_25px_rgba(27,42,77,0.035)]">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#263149]">
                    Career workspace
                  </h3>
                  <span className="rounded-md bg-[#EEF1FF] px-2 py-1 text-[9px] font-bold text-[#3449CF]">
                    OVERVIEW
                  </span>
                </div>

                <div className="space-y-4">
                  <WorkspaceItem
                    icon={<Target size={16} />}
                    title="Career goals"
                    description="Define where you want to go"
                  />
                  <WorkspaceItem
                    icon={<GraduationCap size={16} />}
                    title="Learning roadmap"
                    description="Turn skills into milestones"
                  />
                  <WorkspaceItem
                    icon={<BriefcaseBusiness size={16} />}
                    title="Job readiness"
                    description="Prepare for opportunities"
                  />
                  <WorkspaceItem
                    icon={<TrendingUp size={16} />}
                    title="Progress tracking"
                    description="Measure your next steps"
                  />
                </div>
                <p className="mt-4 rounded-lg bg-[#F7F8FC] p-3 text-[10px] leading-5 text-[#8994A7]">
                  Your goals and plans will appear here as you build them with
                  your Career Coach.
                </p>
              </div>

              <div className="rounded-2xl border border-[#DDE4FF] bg-gradient-to-br from-[#F0F3FF] to-white p-5">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#263DCE] text-white">
                  <Code2 size={17} />
                </div>
                <h3 className="text-sm font-bold text-[#24346F]">
                  Start with a clear goal.
                </h3>
                <p className="mt-2 text-[11px] leading-5 text-[#6F7CA6]">
                  Share your target role, current skills and timeline. Your
                  coach can use that information to build a realistic action
                  plan.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      "I want to reach my career goal in the next 3 months. Help me figure out a realistic plan. Ask me what you need to know.",
                    )
                  }
                  className="mt-4 flex cursor-pointer items-center gap-2 text-[11px] font-bold text-[#3449CF] hover:text-[#1E32B5]"
                >
                  Define my goal <ChevronRight size={14} />
                </button>
              </div>

              <div className="rounded-2xl border border-[#E3E8F1] bg-white p-4">
                <div className="flex items-center gap-2">
                  <CircleHelp size={15} className="text-[#8793A8]" />
                  <p className="text-xs font-semibold text-[#344056]">
                    What can I ask?
                  </p>
                </div>
                <div className="mt-3 space-y-2 text-[11px] leading-5 text-[#7E8AA0]">
                  <p>• How do I become a full-stack developer?</p>
                  <p>• What should I learn before applying for internships?</p>
                  <p>• Can you conduct a mock interview?</p>
                  <p>• Help me choose between two career paths.</p>
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#758197] transition hover:bg-[#F3F5FA] hover:text-[#263DCE]"
    >
      {icon}
      {label}
    </Link>
  );
}

function WorkspaceItem({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F0F3FF] text-[#3449CF]">
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold text-[#344056]">{title}</p>
        <p className="mt-0.5 text-[10px] text-[#929DB0]">{description}</p>
      </div>
    </div>
  );
}

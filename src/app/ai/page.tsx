"use client";

import Link from "next/link";
import {
  ArrowUp,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Code2,
  FileText,
  GraduationCap,
  MessageSquare,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Target,
  TrendingUp,
  UserRound,
  X,
  Zap,
  Command,
  Activity,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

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
    description: "Turn your ambition into a practical, achievable plan.",
    prompt:
      "Help me create a realistic career roadmap. Ask me about my current skills, experience and career goal.",
    tag: "CAREER STRATEGY",
  },
  {
    icon: BookOpen,
    title: "Create a study plan",
    description: "Know what to learn, when to learn it and why.",
    prompt:
      "Help me create a structured study plan based on my current knowledge and career goal.",
    tag: "LEARNING",
  },
  {
    icon: BriefcaseBusiness,
    title: "Prepare for interviews",
    description: "Build confidence with focused interview practice.",
    prompt:
      "Help me prepare for job interviews. Start by understanding the role I am targeting.",
    tag: "INTERVIEW PREP",
  },
  {
    icon: FileText,
    title: "Review my career profile",
    description: "Identify strengths, gaps and your next opportunities.",
    prompt:
      "Help me evaluate my career profile and identify my strengths and areas I should improve.",
    tag: "PROFILE REVIEW",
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

const ease = [0.22, 1, 0.36, 1] as const;

export default function AICareerCoachPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");
  const [activePrompt, setActivePrompt] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowIntro(false), 1700);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (carouselPaused || messages.length !== 1) return;

    const interval = window.setInterval(() => {
      setActivePrompt((current) => (current + 1) % quickPrompts.length);
    }, 2200);

    return () => window.clearInterval(interval);
  }, [carouselPaused, messages.length]);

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
    setActivePrompt(0);
  };

  const visiblePrompts = [
    quickPrompts[activePrompt],
    quickPrompts[(activePrompt + 1) % quickPrompts.length],
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-[#F4F7F4] text-[#172D25]">
      {/* INTRO SCREEN */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.035, filter: "blur(12px)" }}
            transition={{ duration: 0.55 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#F4F7F4]"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(89,145,112,0.16),transparent_48%)]" />
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.38, 0.2] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute h-[360px] w-[360px] rounded-full bg-[#6DA782]/30 blur-[100px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease }}
              className="relative flex flex-col items-center"
            >
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 25px rgba(49,94,80,0.12)",
                    "0 0 65px rgba(49,94,80,0.28)",
                    "0 0 25px rgba(49,94,80,0.12)",
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="mb-6 flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-[#244E3D] to-[#78A989] text-white"
              >
                <Sparkles size={35} />
              </motion.div>
              <h1 className="text-4xl font-black tracking-[-0.06em] text-[#18392B]">
                Revio <span className="text-[#6C9D7A]">Coach</span>
              </h1>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.32em] text-[#789082]">
                Career intelligence, activated
              </p>
              <div className="mt-8 h-[3px] w-36 overflow-hidden rounded-full bg-[#DCE8DF]">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  className="h-full rounded-full bg-[#477D5D]"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-h-screen">
        {/* MOBILE OVERLAY */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.button
              type="button"
              aria-label="Close sidebar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 cursor-pointer bg-[#10291F]/55 backdrop-blur-sm lg:hidden"
            />
          )}
        </AnimatePresence>

        {/* SIDEBAR */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-white/10 bg-[#142C22] text-white shadow-2xl shadow-[#142C22]/15 transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="relative overflow-hidden border-b border-white/10 px-6 py-6">
            <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-[#79A989]/20 blur-3xl" />
            <div className="relative flex items-center justify-between">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6FAD83] to-[#315E45] shadow-lg shadow-black/20">
                  <Sparkles size={20} />
                </div>
                <div>
                  <p className="text-xl font-black tracking-tight">Revio</p>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.23em] text-[#9AB9A3]">
                    Career intelligence
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="cursor-pointer rounded-lg p-2 text-white/60 hover:bg-white/10 lg:hidden"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="p-5">
            <button
              type="button"
              onClick={startNewChat}
              className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#A7D1B0]/25 bg-gradient-to-r from-[#477C59] to-[#315E45] px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:brightness-110"
            >
              <Plus size={17} />
              New conversation
              <span className="ml-auto rounded-md bg-white/10 px-1.5 py-1 text-[9px] text-white/70">
                ↵
              </span>
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3">
            <p className="px-3 pb-3 pt-3 text-[9px] font-bold uppercase tracking-[0.22em] text-[#789887]">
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

            <div className="my-5 border-t border-white/10" />

            <p className="px-3 pb-3 text-[9px] font-bold uppercase tracking-[0.22em] text-[#789887]">
              Intelligence
            </p>

            <div className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-[#8EC49A]/25 bg-[#315B43]/55 px-3 py-3.5 text-sm font-semibold text-[#D8F0DD] shadow-[inset_0_0_25px_rgba(120,190,137,0.06)]">
              <div className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#8BC99A]" />
              <Sparkles size={17} className="text-[#9BD4A8]" />
              AI Career Coach
              <span className="ml-auto h-2 w-2 rounded-full bg-[#8BD49A] shadow-[0_0_0_4px_rgba(139,212,154,0.12)]" />
            </div>

            <SidebarLink
              href="/settings"
              icon={<Settings2 size={17} />}
              label="Settings"
            />
          </nav>

          <div className="border-t border-white/10 p-4">
            <div className="rounded-xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-xl">
              <div className="mb-3 flex items-center gap-2">
                <Activity size={14} className="text-[#8FC69C]" />
                <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#9AB9A3]">
                  System status
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white/85">
                  Coach intelligence
                </span>
                <span className="text-[10px] font-semibold text-[#9BD4A8]">
                  Ready
                </span>
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-[#4F9566] to-[#9BD4A8]" />
              </div>
              <p className="mt-2 text-[9px] text-white/40">
                Ready for your next question
              </p>
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <main className="relative flex min-w-0 flex-1 flex-col">
          <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#9BC9A7]/20 blur-[110px]" />
          <div className="pointer-events-none absolute left-[25%] top-[45%] h-[360px] w-[360px] rounded-full bg-[#D5E8D8]/40 blur-[100px]" />

          {/* TOP BAR */}
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#DCE7DE]/80 bg-[#F4F7F4]/80 px-4 backdrop-blur-2xl sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="cursor-pointer rounded-lg border border-[#DCE7DE] bg-white/70 p-2 text-[#315E45] hover:bg-[#E7F0E8] lg:hidden"
              >
                <MessageSquare size={18} />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#19382A]">
                    AI Career Coach
                  </span>
                  <span className="rounded-md bg-[#E3F0E5] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#39704B]">
                    Beta
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-[#829187]">
                  Your personal career intelligence system
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-[#D8E6DA] bg-white/65 px-3 py-2 sm:flex">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6DA77B] opacity-40" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4E8D60]" />
                </span>
                <span className="text-[10px] font-semibold text-[#587160]">
                  Intelligence online
                </span>
              </div>
              <button
                type="button"
                aria-label="Profile"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DCE7DE] bg-white/80 text-[#42644E] shadow-sm transition hover:border-[#8DB99A]"
              >
                <UserRound size={17} />
              </button>
            </div>
          </header>

          <div className="relative z-10 mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-6 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_290px] xl:gap-7 xl:p-8">
            {/* LEFT COLUMN */}
            <section className="flex min-h-[calc(100vh-125px)] min-w-0 flex-col">
              {/* HERO */}
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease }}
                className="relative mb-6 overflow-hidden rounded-[26px] border border-[#D9E8DC] bg-gradient-to-br from-[#173B2B] via-[#244F38] to-[#386B4A] p-6 text-white shadow-[0_18px_55px_rgba(35,83,53,0.16)] sm:p-8"
              >
                <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-white/[0.08]" />
                <div className="pointer-events-none absolute -right-4 -top-16 h-60 w-60 rounded-full border border-white/[0.10]" />
                <div className="pointer-events-none absolute -bottom-32 left-[35%] h-64 w-64 rounded-full bg-[#91C99D]/20 blur-[75px]" />
                <div className="pointer-events-none absolute right-[18%] top-[20%] h-24 w-24 rounded-full bg-[#A4D7AE]/10 blur-2xl" />

                <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_220px]">
                  <div>
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.09] px-3 py-1.5 backdrop-blur-xl">
                      <Sparkles size={12} className="text-[#A9DDB2]" />
                      <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D0E9D4]">
                        Revio intelligence engine
                      </span>
                    </div>
                    <h1 className="max-w-2xl text-[32px] font-black leading-[1.12] tracking-[-0.045em] sm:text-[42px]">
                      Your next move
                      <br />
                      <span className="bg-gradient-to-r from-[#B5E3BC] to-[#E6F4E7] bg-clip-text text-transparent">
                        starts with intelligence.
                      </span>
                    </h1>
                    <p className="mt-4 max-w-xl text-[12px] leading-6 text-[#D1E2D4]/80 sm:text-sm">
                      Think strategically about your career. Build skills with
                      purpose, prepare for opportunities and turn uncertainty
                      into a clear plan.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.09] px-3 py-2 backdrop-blur-xl">
                        <Zap size={13} className="text-[#B8E6BE]" />
                        <span className="text-[10px] font-semibold text-white/90">
                          Personalised guidance
                        </span>
                      </div>
                      <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.09] px-3 py-2 backdrop-blur-xl">
                        <Target size={13} className="text-[#B8E6BE]" />
                        <span className="text-[10px] font-semibold text-white/90">
                          Action-oriented plans
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* DECORATIVE AI ORBIT */}
                  <div className="relative mx-auto hidden h-[190px] w-[190px] items-center justify-center lg:flex">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 28,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute inset-0 rounded-full border border-dashed border-white/25"
                    />
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{
                        duration: 19,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute inset-[19px] rounded-full border border-white/15"
                    />
                    <div className="absolute right-5 top-7 h-3 w-3 rounded-full bg-[#B3E4B9] shadow-[0_0_18px_5px_rgba(179,228,185,0.35)]" />
                    <div className="absolute bottom-7 left-5 h-2 w-2 rounded-full bg-[#D8EEDB] shadow-[0_0_15px_4px_rgba(216,238,219,0.35)]" />
                    <motion.div
                      animate={{ scale: [1, 1.07, 1] }}
                      transition={{ duration: 3, repeat: Infinity }}
                      className="relative flex h-24 w-24 items-center justify-center rounded-[30px] border border-white/25 bg-white/[0.12] text-[#D9F2DE] shadow-[0_0_55px_rgba(155,213,166,0.18)] backdrop-blur-xl"
                    >
                      <Sparkles size={39} />
                    </motion.div>
                    <span className="absolute -bottom-1 rounded-full border border-white/15 bg-[#183D2B]/80 px-3 py-1 text-[8px] font-bold uppercase tracking-[0.2em] text-[#C6E5CB]">
                      Think forward
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* QUICK START */}
              {messages.length === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12, duration: 0.5, ease }}
                  className="mb-6"
                  onMouseEnter={() => setCarouselPaused(true)}
                  onMouseLeave={() => setCarouselPaused(false)}
                  onFocus={() => setCarouselPaused(true)}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      setCarouselPaused(false);
                    }
                  }}
                >
                  <div className="mb-3 flex items-end justify-between">
                    <div>
                      <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#6B9476]">
                        Choose your direction
                      </p>
                      <h2 className="text-base font-extrabold tracking-tight text-[#1D382A]">
                        What are we solving today?
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="mr-2 hidden text-[9px] font-medium text-[#91A095] sm:inline">
                        Auto explore
                      </span>
                      <button
                        type="button"
                        aria-label="Previous suggestions"
                        onClick={() =>
                          setActivePrompt(
                            (current) =>
                              (current - 1 + quickPrompts.length) %
                              quickPrompts.length,
                          )
                        }
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE7DE] bg-white/75 text-[#55745E] transition hover:border-[#8DB99A] hover:bg-white"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <button
                        type="button"
                        aria-label="Next suggestions"
                        onClick={() =>
                          setActivePrompt(
                            (current) => (current + 1) % quickPrompts.length,
                          )
                        }
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#DCE7DE] bg-white/75 text-[#55745E] transition hover:border-[#8DB99A] hover:bg-white"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="grid min-h-[150px] grid-cols-1 gap-3 sm:grid-cols-2">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {visiblePrompts.map((item, index) => {
                        const Icon = item.icon;
                        return (
                          <motion.button
                            key={item.title}
                            type="button"
                            onClick={() => void sendMessage(item.prompt)}
                            initial={{ opacity: 0, x: 35, filter: "blur(5px)" }}
                            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                            exit={{ opacity: 0, x: -25, filter: "blur(4px)" }}
                            transition={{
                              duration: 0.4,
                              ease,
                              delay: index * 0.07,
                            }}
                            whileHover={{ y: -4, scale: 1.01 }}
                            whileTap={{ scale: 0.985 }}
                            className="group relative cursor-pointer overflow-hidden rounded-2xl border border-white/90 bg-white/65 p-4 text-left shadow-[0_8px_25px_rgba(36,78,49,0.045)] backdrop-blur-xl transition hover:border-[#A9CDB0] hover:shadow-[0_15px_35px_rgba(49,94,80,0.12)]"
                          >
                            <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#A7D3AE]/20 blur-2xl transition group-hover:bg-[#8FC99A]/35" />
                            <div className="relative flex items-start justify-between">
                              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#E1F0E3] to-[#CDE3D1] text-[#326044] shadow-sm transition group-hover:from-[#477C59] group-hover:to-[#315E45] group-hover:text-white">
                                <Icon size={18} />
                              </div>
                              <span className="rounded-md border border-[#E0EAE1] bg-white/70 px-2 py-1 text-[8px] font-bold tracking-[0.13em] text-[#789180]">
                                {item.tag}
                              </span>
                            </div>
                            <div className="relative mt-4 flex items-center justify-between gap-2">
                              <span className="text-[13px] font-extrabold text-[#294333]">
                                {item.title}
                              </span>
                              <ChevronRight
                                size={15}
                                className="shrink-0 text-[#83A18A] transition group-hover:translate-x-1 group-hover:text-[#315E45]"
                              />
                            </div>
                            <p className="relative mt-1 text-[10px] leading-5 text-[#829187]">
                              {item.description}
                            </p>
                          </motion.button>
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  <div className="mt-3 flex items-center justify-center gap-1.5">
                    {quickPrompts.map((item, index) => (
                      <button
                        key={item.title}
                        type="button"
                        aria-label={`Show suggestion ${index + 1}`}
                        onClick={() => setActivePrompt(index)}
                        className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                          activePrompt === index
                            ? "w-7 bg-[#477C59]"
                            : "w-1.5 bg-[#C8D8CA] hover:bg-[#8DB99A]"
                        }`}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* CHAT PANEL */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.55, ease }}
                className="relative flex flex-1 flex-col overflow-hidden rounded-[24px] border border-white/90 bg-white/65 shadow-[0_15px_50px_rgba(36,78,49,0.07)] backdrop-blur-2xl"
              >
                <div className="flex items-center justify-between border-b border-[#E2EBE3]/80 bg-white/35 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#315E45] to-[#6DA77B] text-white shadow-lg shadow-[#315E45]/20">
                      <Sparkles size={17} />
                      <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-[#8CC99A]" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-[#294333]">
                        Revio Coach
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#8A9B8E]">
                        Your career conversation
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden items-center gap-1.5 rounded-full bg-[#E8F2E9] px-2.5 py-1.5 text-[9px] font-semibold text-[#4D7958] sm:flex">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#6DA77B]" />
                      Ready to help
                    </span>
                    <button
                      type="button"
                      onClick={startNewChat}
                      className="cursor-pointer rounded-lg border border-[#DFE9E0] bg-white/70 px-3 py-2 text-[10px] font-bold text-[#66816C] transition hover:border-[#A7C7AC] hover:text-[#315E45]"
                    >
                      <Plus size={13} className="mr-1 inline" />
                      New chat
                    </button>
                  </div>
                </div>

                <div className="max-h-[560px] min-h-[320px] flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">
                  <AnimatePresence initial={false}>
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 14, scale: 0.99 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.35, ease }}
                        className={`flex gap-3 ${
                          message.role === "user"
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >
                        {message.role === "assistant" && (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E5F0E6] text-[#3B704B]">
                            <Sparkles size={15} />
                          </div>
                        )}

                        <div
                          className={`max-w-[88%] ${message.role === "user" ? "order-first" : ""}`}
                        >
                          <div
                            className={`whitespace-pre-wrap rounded-2xl px-4 py-3.5 text-[12px] leading-7 sm:text-[13px] ${
                              message.role === "user"
                                ? "rounded-tr-sm bg-gradient-to-br from-[#315E45] to-[#477C59] text-white shadow-lg shadow-[#315E45]/10"
                                : "rounded-tl-sm border border-[#E5ECE5] bg-white/85 text-[#43584A] shadow-[0_5px_18px_rgba(36,78,49,0.035)]"
                            }`}
                          >
                            {message.content}
                          </div>
                          <p
                            className={`mt-1.5 text-[9px] text-[#9BA99E] ${message.role === "user" ? "text-right" : ""}`}
                          >
                            {message.time}
                          </p>
                        </div>

                        {message.role === "user" && (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D7E6D9] bg-[#E8F1E9] text-[#477454]">
                            <UserRound size={15} />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <AnimatePresence>
                    {sending && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-3"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E5F0E6] text-[#3B704B]">
                          <Sparkles size={15} />
                        </div>
                        <div className="flex items-center gap-2 rounded-xl border border-[#E1EAE2] bg-white/80 px-4 py-3 text-[11px] text-[#718477]">
                          <span className="flex gap-1">
                            {[0, 1, 2].map((dot) => (
                              <motion.span
                                key={dot}
                                animate={{ y: [0, -4, 0] }}
                                transition={{
                                  repeat: Infinity,
                                  duration: 0.8,
                                  delay: dot * 0.15,
                                }}
                                className="h-1.5 w-1.5 rounded-full bg-[#6DA77B]"
                              />
                            ))}
                          </span>
                          Thinking through your question...
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="rounded-xl border border-[#EBD8D1] bg-[#FBF4F0] p-3 text-xs leading-5 text-[#A35D4D]"
                      >
                        {error}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* INPUT */}
                <div className="border-t border-[#E2EBE3]/80 bg-white/35 p-4 sm:p-5">
                  <div className="rounded-2xl border border-[#DCE8DE] bg-white/85 p-2 shadow-[0_8px_25px_rgba(36,78,49,0.055)] backdrop-blur-xl transition focus-within:border-[#8DB99A] focus-within:ring-4 focus-within:ring-[#477C59]/[0.08]">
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
                      placeholder="Ask Revio about your career, skills, studies or next opportunity..."
                      className="w-full cursor-text resize-none bg-transparent px-3 py-2 text-sm leading-6 text-[#294333] outline-none placeholder:text-[#A0AEA3] disabled:cursor-not-allowed"
                    />
                    <div className="flex items-center justify-between px-2 pb-1">
                      <div className="flex items-center gap-2 text-[9px] font-medium text-[#91A094]">
                        <Sparkles size={12} className="text-[#6DA77B]" />
                        Revio intelligence
                        <span className="hidden text-[#C0CCC2] sm:inline">
                          ·
                        </span>
                        <span className="hidden sm:inline">
                          Shift + Enter for a new line
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void sendMessage()}
                        disabled={!input.trim() || sending}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-br from-[#315E45] to-[#568C64] text-white shadow-md shadow-[#315E45]/20 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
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
                  <p className="mt-2 text-center text-[9px] text-[#A1ADA3]">
                    AI can make mistakes. Review important career decisions
                    before acting.
                  </p>
                </div>
              </motion.div>
            </section>

            {/* RIGHT INTELLIGENCE PANEL */}
            <aside className="hidden space-y-4 xl:block">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.22, duration: 0.6, ease }}
                className="relative overflow-hidden rounded-[22px] border border-white/90 bg-white/65 p-5 shadow-[0_12px_35px_rgba(36,78,49,0.06)] backdrop-blur-2xl"
              >
                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#A9D5B0]/20 blur-3xl" />
                <div className="relative">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#7D9C83]">
                        Your workspace
                      </p>
                      <h3 className="mt-1 text-sm font-extrabold text-[#294333]">
                        Career intelligence
                      </h3>
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F0E7] text-[#477454]">
                      <Command size={15} />
                    </div>
                  </div>

                  <div className="space-y-2">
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

                  <div className="mt-5 rounded-xl border border-[#E1EBE2] bg-gradient-to-br from-[#F1F7F1] to-white p-3">
                    <div className="flex items-center gap-2">
                      <Activity size={13} className="text-[#5D946A]" />
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#66846D]">
                        Workspace activity
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-5 text-[#839286]">
                      Your goals and plans will appear here as you build them
                      with your coach.
                    </p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.32, duration: 0.6, ease }}
                className="relative overflow-hidden rounded-[22px] border border-[#CFE2D2] bg-gradient-to-br from-[#E8F3E9] via-[#F4F8F3] to-white p-5 shadow-[0_12px_30px_rgba(36,78,49,0.045)]"
              >
                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border border-[#76A984]/20" />
                <div className="pointer-events-none absolute -right-1 -top-1 h-20 w-20 rounded-full border border-[#76A984]/20" />
                <div className="relative">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#315E45] to-[#6DA77B] text-white shadow-lg shadow-[#315E45]/15">
                    <Code2 size={18} />
                  </div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#6E9A78]">
                    Strategic planning
                  </p>
                  <h3 className="mt-1 text-base font-extrabold leading-6 text-[#254331]">
                    Start with a clear goal.
                  </h3>
                  <p className="mt-2 text-[11px] leading-5 text-[#7B8E7E]">
                    Share your target role, current skills and timeline. Your
                    coach can help you create a realistic action plan.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setInput(
                        "I want to reach my career goal in the next 3 months. Help me figure out a realistic plan. Ask me what you need to know.",
                      )
                    }
                    className="mt-4 flex cursor-pointer items-center gap-2 text-[11px] font-extrabold text-[#376B48] transition hover:gap-3"
                  >
                    Define my goal <ChevronRight size={14} />
                  </button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.42, duration: 0.6, ease }}
                className="rounded-[22px] border border-white/90 bg-white/65 p-5 shadow-[0_10px_30px_rgba(36,78,49,0.045)] backdrop-blur-2xl"
              >
                <div className="flex items-center gap-2">
                  <CircleHelp size={15} className="text-[#639371]" />
                  <p className="text-xs font-extrabold text-[#294333]">
                    Ask your coach
                  </p>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    "How do I become a full-stack developer?",
                    "What should I learn before applying for internships?",
                    "Can you conduct a mock interview?",
                    "Help me choose between two career paths.",
                  ].map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => setInput(question)}
                      className="group flex w-full cursor-pointer items-start gap-2 text-left text-[10px] leading-5 text-[#77887B] transition hover:text-[#315E45]"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8DB99A] transition group-hover:scale-125" />
                      {question}
                    </button>
                  ))}
                </div>
              </motion.div>

              <div className="flex items-center justify-center gap-2 pt-1 text-[9px] font-bold tracking-[0.16em] text-[#9AAA9C]">
                <Zap size={11} className="text-[#6DA77B]" />
                BUILT FOR YOUR NEXT MOVE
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
      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#B2C5B7] transition hover:bg-white/[0.07] hover:text-white"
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
    <div className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-[#F0F6F0]">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E0EAE1] bg-gradient-to-br from-[#F1F7F1] to-[#E5F0E6] text-[#4D805A] transition group-hover:border-[#BBD7BF] group-hover:from-[#E2F0E4] group-hover:to-[#D6E9D9]">
        {icon}
      </div>
      <div>
        <p className="text-[11px] font-bold text-[#3A5542]">{title}</p>
        <p className="mt-0.5 text-[9px] text-[#91A094]">{description}</p>
      </div>
      <ChevronRight
        size={13}
        className="ml-auto text-[#B4C3B6] opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
      />
    </div>
  );
}

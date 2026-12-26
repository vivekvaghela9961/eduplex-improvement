"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Sparkles, BookOpen, Brain, Rocket, Compass, Play, ChevronDown,
  CheckCircle2, Zap, Users, Globe, Star, ArrowRight, GraduationCap,
  Wand2, BarChart3, MessageSquare, Shield, Bot, HelpCircle, Award,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ─── Data ───────────────────────────────────────────────────── */
const features = [
  { icon: Brain,       title: "AI Course Generator",     desc: "Describe any topic and Gemini 2.5 Flash builds a full course with Cloudinary banners, chunked generation, and one-click resume." },
  { icon: Bot,         title: "Ask AI Chapter Tutor",    desc: "Chat with a context-aware tutor grounded in the exact chapter you're studying, with quick prompts and clean Markdown replies." },
  { icon: HelpCircle,  title: "Auto-Generated Quizzes",  desc: "Test your understanding with cached 5-question multiple-choice quizzes, instant explanations, and saved score history." },
  { icon: Wand2,       title: "PDF/DOCX & Flashcards",   desc: "Upload PDFs, Word docs, or notes to generate summaries, interactive 3D flip flashcards, and Web Speech voice audio." },
  { icon: Award,       title: "Completion Certificates", desc: "Finish all chapters to unlock a printable landscape PDF certificate with Eduplex branding and a unique Certificate ID." },
  { icon: BarChart3,   title: "Analytics Dashboard",     desc: "Track enrolled courses, completed chapters, overall progress, quiz averages, and jump back in with Continue Learning." },
  { icon: Play,        title: "Embedded Video Lessons",  desc: "Pair structured HTML lessons with curated YouTube tutorials embedded right inside every chapter player." },
  { icon: Compass,     title: "Explore & Share Previews",desc: "Search, filter by category and difficulty, and share SEO-ready public syllabus preview links before learners sign up." },
  { icon: Shield,      title: "Secure & Reliable",       desc: "Protected by Clerk auth, Zod v4 validation, ownership checks, and Neon PostgreSQL with Drizzle ORM constraints." },
];

const stats = [
  { value: "10K+", label: "Courses Created" },
  { value: "50K+", label: "Learners Enrolled" },
  { value: "98%",  label: "Satisfaction Rate" },
  { value: "< 30s",label: "Course Blueprint" },
];

const steps = [
  { n: "01", title: "Describe Your Topic",     desc: "Enter your subject, chapter count, difficulty, and category — or upload a PDF/DOCX into AI Tools." },
  { n: "02", title: "AI Builds Every Chapter", desc: "Gemini 2.5 Flash generates your syllabus, Cloudinary banner, lessons, and videos with live progress and resume." },
  { n: "03", title: "Study, Quiz & Certify",   desc: "Learn with the AI Tutor, pass chapter quizzes, track analytics, and download your completion certificate." },
];

const testimonials = [
  { name: "Priya Mehta",   role: "Product Designer",  text: "I built a complete UX design course in under 2 minutes. The AI nailed every chapter structure.", avatar: "PM" },
  { name: "James Carter",  role: "Software Engineer",  text: "Eduplex replaced 3 different tools for me. Course creation, learning and summarization all in one.", avatar: "JC" },
  { name: "Sofia Rahman",  role: "Student",            text: "The progress tracking keeps me accountable. I've finished 8 courses I would've quit otherwise.", avatar: "SR" },
];

const seeded = (seed) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const STARS = Array.from({ length: 60 }, (_, i) => ({
  left: `${(seeded(i * 5 + 1) * 100).toFixed(4)}%`,
  top: `${(seeded(i * 5 + 2) * 100).toFixed(4)}%`,
  opacity: Number((seeded(i * 5 + 3) * 0.7 + 0.1).toFixed(4)),
  size: `${(seeded(i * 5 + 4) * 2 + 1).toFixed(4)}px`,
}));

/* ─── Sub-components ─────────────────────────────────────────── */
function Navbar() {
  return (
    <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 md:px-12 h-16
      border-b border-white/10 bg-[#05050a]/70 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg
          bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 shadow-lg shadow-purple-500/30">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400
          bg-clip-text text-transparent">Eduplex</span>
      </div>
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/60">
        {["Features","How it Works","Testimonials"].map(t => (
          <a key={t} href={`#${t.toLowerCase().replace(/ /g,"-")}`}
            className="hover:text-white transition-colors duration-200">{t}</a>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Link href="/sign-in"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15
            px-4 py-1.5 text-sm font-medium text-white/80 hover:border-white/30 hover:text-white
            transition-all duration-200">
          Sign In
        </Link>
        <Link href="/workspace"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold text-white
            bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500
            shadow-md shadow-purple-500/25 hover:shadow-purple-500/50 hover:scale-105 transition-all duration-200">
          <Sparkles className="h-3.5 w-3.5" /> Get Started
        </Link>
      </div>
    </nav>
  );
}

function FloatingOrb({ className }) {
  return (
    <div className={`pointer-events-none absolute rounded-full blur-[100px] opacity-25 ${className}`} />
  );
}

function FeatureCard({ icon: Icon, title, desc, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.1, 0.25, 1] }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="group relative rounded-2xl border border-white/8 bg-white/4 p-6
        hover:border-purple-500/30 hover:bg-white/6 transition-all duration-300
        backdrop-blur-sm overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100
        transition-opacity duration-500"
        style={{ background: "radial-gradient(200px circle at 50% 0%, rgba(168,85,247,0.12), transparent)" }} />
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl
        bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-indigo-500/20
        border border-purple-500/20 group-hover:shadow-lg group-hover:shadow-purple-500/20 transition-all duration-300">
        <Icon className="h-6 w-6 text-purple-300" />
      </div>
      <h3 className="mb-2 text-base font-bold text-white">{title}</h3>
      <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

/* ─── Main Component ─────────────────────────────────────────── */
export default function LandingPage() {
  const heroRef  = useRef(null);
  const starsRef = useRef(null);
  const { scrollY } = useScroll();
  const heroY    = useTransform(scrollY, [0, 600], [0, -80]);
  const heroO    = useTransform(scrollY, [0, 400], [1, 0]);

  /* GSAP floating particles */
  useEffect(() => {
    const ctx = gsap.context(() => {
      const stars = starsRef.current;
      if (!stars) return;
      const dots = stars.querySelectorAll(".star-dot");
      dots.forEach((d, i) => {
        gsap.to(d, {
          y: gsap.utils.random(-20, 20),
          x: gsap.utils.random(-10, 10),
          opacity: gsap.utils.random(0.3, 1),
          duration: gsap.utils.random(2, 4),
          repeat: -1,
          yoyo: true,
          delay: i * 0.07,
          ease: "sine.inOut",
        });
      });

      /* Section reveals */
      gsap.utils.toArray(".gsap-reveal").forEach((el) => {
        gsap.fromTo(el,
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true } }
        );
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#05050a] text-white"
      style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ─ Navbar ─ */}
      <Navbar />

      {/* ─── HERO ─── */}
      <section ref={heroRef} className="relative flex min-h-screen flex-col items-center justify-center
        px-6 pt-16 text-center overflow-hidden">

        {/* Background orbs */}
        <FloatingOrb className="h-[600px] w-[600px] -top-40 left-1/2 -translate-x-1/2
          bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-600" />
        <FloatingOrb className="h-80 w-80 bottom-20 left-10 bg-indigo-600" />
        <FloatingOrb className="h-60 w-60 top-40 right-10 bg-pink-600" />

        {/* Star field */}
        <div ref={starsRef} className="pointer-events-none absolute inset-0">
          {STARS.map((star, i) => (
            <div key={i} className="star-dot absolute h-1 w-1 rounded-full bg-white"
              style={{
                left: star.left,
                top: star.top,
                opacity: star.opacity,
                width: star.size,
                height: star.size,
              }} />
          ))}
        </div>

        {/* Grid overlay */}
        <div className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }} />

        <motion.div style={{ y: heroY, opacity: heroO }} className="relative z-10 max-w-4xl">
          {/* v2 Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-500/30
              bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-200 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-pink-300" />
            Eduplex v2 · Powered by Gemini 2.5 Flash
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.25, 0.1, 0.25, 1] }}
            className="text-5xl md:text-7xl font-black leading-[1.05] tracking-tight">
            <span className="text-white">Learn Anything.</span>
            <br />
            <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Created by AI.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-white/55 leading-relaxed">
            Generate structured courses with AI banners, videos, an interactive AI Chapter Tutor,
            auto-graded quizzes, PDF/DOCX flashcards, and printable completion certificates.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/workspace"
              className="group inline-flex items-center gap-2 rounded-full
                bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500
                px-8 py-4 text-sm font-bold text-white
                shadow-xl shadow-purple-500/30 hover:shadow-purple-500/60
                hover:scale-105 transition-all duration-300">
              <Rocket className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
              Start Learning Free
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
            <a href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-white/15
                px-8 py-4 text-sm font-medium text-white/70
                hover:border-white/30 hover:text-white transition-all duration-200">
              <Play className="h-4 w-4" /> See How It Works
            </a>
          </motion.div>

          {/* Social proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            className="mt-10 flex items-center justify-center gap-6 text-xs text-white/40">
            {["No credit card", "Instant setup", "10K+ courses created"].map((t, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> {t}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
          <span className="text-[10px] font-medium uppercase tracking-widest text-white/30">Scroll</span>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
            <ChevronDown className="h-4 w-4 text-white/30" />
          </motion.div>
        </motion.div>
      </section>

      {/* ─── STATS ─── */}
      <section className="relative z-10 py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="rounded-3xl border border-white/8 bg-white/4 backdrop-blur-sm
            grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-white/8 overflow-hidden">
            {stats.map(({ value, label }, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col items-center justify-center py-8 gap-1">
                <span className="text-3xl md:text-4xl font-black bg-gradient-to-br from-pink-400 to-indigo-400
                  bg-clip-text text-transparent">{value}</span>
                <span className="text-xs text-white/40 font-medium">{label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section id="features" className="relative z-10 py-24 px-6">
        <FloatingOrb className="h-96 w-96 left-0 top-1/2 -translate-y-1/2 bg-purple-700" />
        <div className="mx-auto max-w-6xl">
          <div className="gsap-reveal mb-16 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-purple-500/30
              bg-purple-500/10 px-4 py-1.5 text-xs font-semibold text-purple-300">
              <Zap className="h-3.5 w-3.5" /> Everything You Need
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white">
              One Platform.<br />
              <span className="bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent">
                Infinite Courses.
              </span>
            </h2>
            <p className="mt-4 text-white/50 max-w-xl mx-auto">
              Eduplex v2 combines AI course creation, a grounded tutor, quizzes, PDF/DOCX flashcards,
              learning analytics, certificates, and shareable syllabus previews.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} delay={i * 0.08} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="relative z-10 py-24 px-6 overflow-hidden">
        <FloatingOrb className="h-96 w-96 right-0 top-1/2 -translate-y-1/2 bg-indigo-700" />
        <div className="mx-auto max-w-5xl">
          <div className="gsap-reveal mb-16 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/30
              bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300">
              <GraduationCap className="h-3.5 w-3.5" /> How It Works
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white">
              From idea to course<br />
              <span className="bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent">
                in 3 simple steps.
              </span>
            </h2>
          </div>

          <div className="relative grid md:grid-cols-3 gap-8">
            {/* Connector line */}
            <div className="pointer-events-none hidden md:block absolute top-16 left-[16.5%] right-[16.5%] h-px
              bg-gradient-to-r from-pink-500/40 via-purple-500/40 to-indigo-500/40" />

            {steps.map(({ n, title, desc }, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                className="relative flex flex-col items-center text-center">
                <div className="relative mb-6 flex h-14 w-14 items-center justify-center rounded-2xl
                  bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500
                  shadow-xl shadow-purple-500/30 text-white font-black text-lg">
                  {n}
                </div>
                <h3 className="mb-2 text-lg font-bold text-white">{title}</h3>
                <p className="text-sm text-white/45 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-16 text-center">
            <Link href="/workspace"
              className="group inline-flex items-center gap-2 rounded-full
                bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500
                px-8 py-4 text-sm font-bold text-white
                shadow-xl shadow-purple-500/30 hover:shadow-purple-500/60
                hover:scale-105 transition-all duration-300">
              <Sparkles className="h-4 w-4" /> Try It Now — It's Free
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section id="testimonials" className="relative z-10 py-24 px-6">
        <FloatingOrb className="h-80 w-80 left-1/2 -translate-x-1/2 top-0 bg-pink-600" />
        <div className="mx-auto max-w-5xl">
          <div className="gsap-reveal mb-16 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-pink-500/30
              bg-pink-500/10 px-4 py-1.5 text-xs font-semibold text-pink-300">
              <MessageSquare className="h-3.5 w-3.5" /> Testimonials
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white">
              Loved by learners<br />
              <span className="bg-gradient-to-r from-pink-400 to-indigo-400 bg-clip-text text-transparent">
                around the world.
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {testimonials.map(({ name, role, text, avatar }, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.12 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-white/8 bg-white/4 p-6 backdrop-blur-sm">
                <div className="mb-4 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-white/60 leading-relaxed mb-6">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full
                    bg-gradient-to-br from-pink-500 to-indigo-500 text-xs font-bold text-white">
                    {avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{name}</p>
                    <p className="text-xs text-white/40">{role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA SECTION ─── */}
      <section className="relative z-10 py-32 px-6">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative overflow-hidden rounded-3xl
              bg-gradient-to-br from-pink-600 via-purple-600 to-indigo-600
              p-1 shadow-2xl shadow-purple-500/30">
            <div className="relative rounded-[22px] bg-[#05050a]/80 backdrop-blur-xl px-8 py-16 text-center">
              <div className="pointer-events-none absolute inset-0 rounded-[22px]"
                style={{ background: "radial-gradient(600px circle at 50% 50%, rgba(168,85,247,0.15), transparent)" }} />
              <div className="relative">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-400/30
                  bg-purple-500/15 px-4 py-1.5 text-xs font-semibold text-purple-300">
                  <Globe className="h-3.5 w-3.5" /> Join 50,000+ Learners
                </div>
                <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
                  Ready to learn<br />
                  <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400
                    bg-clip-text text-transparent">anything?</span>
                </h2>
                <p className="text-white/50 max-w-md mx-auto mb-10">
                  Sign up free and create your first AI-generated course in under 60 seconds.
                  No credit card required.
                </p>
                <Link href="/workspace"
                  className="group inline-flex items-center gap-2 rounded-full
                    bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500
                    px-10 py-5 text-base font-bold text-white
                    shadow-2xl shadow-purple-500/40 hover:shadow-purple-500/70
                    hover:scale-105 transition-all duration-300">
                  <Rocket className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                  Get Started — It's Free
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="relative z-10 border-t border-white/8 px-6 py-10">
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg
              bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-bold text-sm bg-gradient-to-r from-pink-400 to-indigo-400
              bg-clip-text text-transparent">Eduplex</span>
          </div>
          <p className="text-xs text-white/25">
            © {new Date().getFullYear()} Eduplex. Built with Next.js 15 · Powered by Gemini 2.5 Flash.
          </p>
          <div className="flex gap-5 text-xs text-white/30">
            <Link href="/workspace/explore" className="hover:text-white/60 transition-colors">Explore</Link>
            <Link href="/sign-in" className="hover:text-white/60 transition-colors">Sign In</Link>
            <Link href="/workspace" className="hover:text-white/60 transition-colors">App</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

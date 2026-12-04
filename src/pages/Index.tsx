import { Logo } from "@/components/Logo";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ArrowRight, ArrowUpRight, Check, Menu, Play, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { ProductTourModal } from "@/components/ProductTourModal";
import { trackCta } from "@/lib/trackCta";

function Counter({ end, suffix = "", label }: { end: number; suffix?: string; label: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || started.current) return;
          started.current = true;

          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setVal(end);
            return;
          }

          const duration = 1400;
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setVal(Math.floor(eased * end));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.3 },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [end]);

  return (
    <div ref={ref} className="py-5 text-center lg:text-left">
      <div className="font-display text-3xl font-semibold tracking-[-0.04em] text-foreground md:text-4xl">
        {val.toLocaleString()}
        {suffix}
      </div>
      <div className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{label}</div>
    </div>
  );
}

const modules = [
  {
    title: "Student Result Management",
    desc: "Compute results, PIN-based checker, broadsheets, cumulative reports, automated report cards & positioning.",
  },
  {
    title: "CBT Examination",
    desc: "Timed exams, question banks, auto-marking, practice tests and detailed performance analytics.",
  },
  {
    title: "Fees & Finance",
    desc: "Online payments, invoicing, tracking, outstanding balances and a real-time revenue dashboard.",
  },
  {
    title: "Assignments",
    desc: "Create, submit, grade and analyse assignments in one streamlined teacher-student workflow.",
  },
  {
    title: "AI Lesson Planner",
    desc: "Upload curriculum and auto-generate editable lesson plans and lesson notes in seconds.",
  },
  {
    title: "Attendance",
    desc: "Student & teacher attendance, daily reports, analytics and instant parent notifications.",
  },
  {
    title: "Parent Engagement",
    desc: "Parent portal for progress, fees, announcements and secure messaging with teachers.",
  },
  {
    title: "CareerAid Clinic",
    desc: "Personality test, career recommendations, JAMB combinations, mock interviews & video counselling.",
  },
  {
    title: "AI Academic Analytics",
    desc: "Predict outcomes, detect at-risk students, spot trends and get actionable AI recommendations.",
  },
];

const traditional = [
  "Fragmented software for each task",
  "Manual, paper-based reporting",
  "No AI or predictive insight",
  "Limited analytics",
  "Weak parent engagement",
  "Hard to scale across campuses",
];

const gportal = [
  "One unified platform",
  "AI-powered decision support",
  "Bank-grade security",
  "Automated end-to-end workflows",
  "Mobile & PWA ready",
  "Multi-campus, enterprise-scalable",
];

const benefits = [
  { title: "Save admin time", desc: "Automate results, fees, attendance and reports." },
  { title: "Improve outcomes", desc: "AI flags at-risk learners early." },
  { title: "Grow revenue", desc: "Online fees & clear collection tracking." },
  { title: "Cut paperwork", desc: "Digital records, archives and audit trails." },
  { title: "Engage parents", desc: "Real-time progress & school updates." },
  { title: "Decide with data", desc: "Dashboards for every stakeholder." },
];

const audience = [
  "Nursery Schools",
  "Primary Schools",
  "Secondary Schools",
  "Colleges",
  "Educational Groups",
  "Multi-Campus Schools",
];

const platformFeatures = [
  "Cloud-based",
  "Secure",
  "Multi-user",
  "Mobile responsive",
  "Progressive Web App",
  "AI-powered",
  "Multi-campus",
  "White-label ready",
  "Enterprise security",
];

const testimonials = [
  {
    quote:
      "GPortal Suite replaced three separate tools we were juggling. Results, fees and parent messaging now live in one place.",
    name: "Mrs. A. Okonkwo",
    role: "Principal, Bright Future Academy",
  },
  {
    quote:
      "The AI analytics flagged struggling students before their mid-term. That single feature justified the whole platform.",
    name: "Mr. K. Balogun",
    role: "Head Teacher, Crestfield College",
  },
  {
    quote:
      "As a parent, I finally see my child's results, attendance and fee status without calling the school office.",
    name: "Dr. E. Adeyemi",
    role: "Parent",
  },
];

const faqs = [
  {
    q: "Can we use only selected modules?",
    a: "Yes. Modules are enabled per school. Start with what you need and switch on more as you grow.",
  },
  {
    q: "Is training provided for staff?",
    a: "Every onboarded school receives structured training for admins, teachers and support staff, plus ongoing documentation.",
  },
  {
    q: "Can parents access results securely?",
    a: "Yes. Parents use secure logins or PIN-based result checkers with full audit trails.",
  },
  {
    q: "Can schools customise branding?",
    a: "Absolutely. Logos, colours, letterheads, signatures and report card templates are all configurable.",
  },
  {
    q: "Is the platform cloud-based?",
    a: "Yes. Fully cloud-hosted, PWA-enabled, and accessible on any device with a browser.",
  },
  {
    q: "Can multiple campuses share one account?",
    a: "Yes. Multi-tenant architecture supports groups of schools with per-campus isolation and central oversight.",
  },
];

const aiCapabilities = [
  "Identify struggling learners early",
  "Predict academic outcomes",
  "Generate lesson notes instantly",
  "Analyse school-wide performance",
  "Recommend career paths for students",
  "Support data-driven educational decisions",
];

export default function Index() {
  const navigate = useNavigate();
  const [tourOpen, setTourOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const goContact = (source: string) => {
    trackCta(source);
    navigate(`/contact?source=${encodeURIComponent(source)}`);
  };

  const goTo = (to: string) => {
    setMenuOpen(false);
    navigate(to);
  };

  return (
    <div className="min-h-screen bg-background font-display">
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="container mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
          <a href="#" aria-label="GPortal Suite home" className="shrink-0">
            <Logo size="sm" />
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 text-sm font-medium text-muted-foreground xl:flex">
            <a href="#modules" className="transition-colors hover:text-foreground">Modules</a>
            <a href="#why" className="transition-colors hover:text-foreground">Why GPortal</a>
            <a href="#ai" className="transition-colors hover:text-foreground">AI</a>
            <a href="#faq" className="transition-colors hover:text-foreground">FAQ</a>
          </nav>

          <div className="hidden items-center gap-1 xl:flex">
            <Button variant="ghost" size="sm" onClick={() => navigate("/check-result")}>Check Result</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate("/careeraid")}>CareerAid Clinic</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate("/counselor/auth")}>Become a Counselor</Button>
            <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>Sign In</Button>
            <Button size="sm" className="ml-2 rounded-full px-5" onClick={() => goContact("header_request_demo")}>
              Request Demo
            </Button>
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={() => navigate("/auth")}>
              Sign In
            </Button>
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Open menu" className="rounded-full">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[88vw] max-w-sm overflow-y-auto p-0">
                <SheetHeader className="border-b border-border px-6 py-5">
                  <SheetTitle className="text-left font-display">Explore GPortal</SheetTitle>
                </SheetHeader>
                <div className="flex min-h-[calc(100%-81px)] flex-col px-3 py-6">
                  <nav aria-label="Mobile navigation" className="space-y-1">
                    {[
                      ["#modules", "Modules"],
                      ["#why", "Why GPortal"],
                      ["#ai", "AI Advantage"],
                      ["#faq", "Frequently Asked Questions"],
                    ].map(([href, label]) => (
                      <a
                        key={href}
                        href={href}
                        onClick={() => setMenuOpen(false)}
                        className="block rounded-lg px-4 py-3 text-base font-medium transition-colors hover:bg-secondary"
                      >
                        {label}
                      </a>
                    ))}
                  </nav>
                  <div className="my-5 h-px bg-border" />
                  <div className="space-y-1">
                    <p className="px-4 pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Portals</p>
                    {[
                      ["/check-result", "Check Result"],
                      ["/careeraid", "CareerAid Clinic"],
                      ["/counselor/auth", "Become a Counselor"],
                      ["/auth", "Sign In / Sign Up"],
                    ].map(([to, label]) => (
                      <button
                        key={to}
                        type="button"
                        onClick={() => goTo(to)}
                        className="block w-full rounded-lg px-4 py-3 text-left text-base font-medium transition-colors hover:bg-secondary"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="mt-auto px-3 pt-8">
                    <Button className="h-12 w-full rounded-full" onClick={() => goContact("header_request_demo")}>
                      Request Demo <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main>
        <section className="home-hero relative overflow-hidden border-b border-border/70">
          <div className="home-grid pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="container relative mx-auto max-w-[1320px] px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
            <div className="grid items-center gap-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 xl:gap-20">
              <div className="max-w-2xl">
                <div className="mb-7 flex items-center gap-3 animate-fade-in">
                  <span className="h-px w-8 bg-primary" aria-hidden="true" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-primary sm:text-xs">
                    AI-Powered School Digital Operating System
                  </p>
                </div>
                <h1 className="max-w-[720px] text-[clamp(2.9rem,6.2vw,5.15rem)] font-semibold leading-[0.98] tracking-[-0.06em] text-foreground animate-slide-up">
                  Run Your Entire School on One{" "}
                  <span className="font-editorial font-normal italic tracking-[-0.035em] text-primary lg:block">
                    Intelligent Platform
                  </span>
                </h1>
                <p className="mt-7 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg animate-slide-up" style={{ animationDelay: "100ms" }}>
                  GPortal Suite empowers schools to manage academics, examinations, finance, assignments,
                  communication, attendance, career guidance and AI-powered analytics — all from one secure cloud platform.
                </p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row animate-slide-up" style={{ animationDelay: "180ms" }}>
                  <Button size="lg" className="h-12 rounded-full px-7" onClick={() => goContact("hero_request_demo")}>
                    Request Demo <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button size="lg" variant="outline" className="h-12 rounded-full bg-card/60 px-7" onClick={() => setTourOpen(true)}>
                    <Play className="h-4 w-4" /> Watch Product Tour
                  </Button>
                </div>
                <div className="mt-9 flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="h-8 w-px bg-primary/40" aria-hidden="true" />
                  <p className="font-editorial text-lg italic">“Where Smart Schools Go Digital.”</p>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[640px] animate-scale-in lg:mx-0">
                <div className="absolute -inset-8 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
                <div className="relative overflow-hidden rounded-[24px] border border-border/60 bg-card shadow-glow">
                  <div className="flex h-12 items-center justify-between border-b border-border/70 px-5">
                    <div className="flex gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-destructive/50" />
                      <span className="h-2 w-2 rounded-full bg-warning/50" />
                      <span className="h-2 w-2 rounded-full bg-success/50" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">GPortal Suite</span>
                    <span className="h-2 w-2 rounded-full bg-success" aria-label="System online" />
                  </div>

                  <div className="gradient-hero p-5 text-primary-foreground sm:p-7">
                    <div className="mb-7 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-primary-foreground/60">School overview</p>
                        <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">Everything in one view.</p>
                      </div>
                      <p className="hidden text-xs text-primary-foreground/60 sm:block">Live academic session</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 sm:gap-3">
                      {[
                        { label: "Students", value: "1,284" },
                        { label: "Results", value: "98%" },
                        { label: "Revenue", value: "₦4.2M" },
                      ].map((stat) => (
                        <div key={stat.label} className="rounded-xl border border-primary-foreground/10 bg-primary-foreground/[0.07] p-3 sm:p-4">
                          <p className="text-[10px] uppercase tracking-wider text-primary-foreground/60">{stat.label}</p>
                          <p className="mt-2 text-lg font-semibold tracking-tight sm:text-2xl">{stat.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 rounded-xl border border-primary-foreground/10 bg-primary-foreground/[0.05] p-4 sm:p-5">
                      <div className="mb-5 flex items-center justify-between text-xs">
                        <span className="font-medium">Performance overview</span>
                        <span className="text-primary-foreground/50">Last 7 days</span>
                      </div>
                      <div className="flex h-36 items-end gap-2 border-b border-primary-foreground/15 sm:gap-3">
                        {[40, 65, 50, 80, 60, 90, 75].map((height, index) => (
                          <div key={index} className="flex h-full flex-1 items-end">
                            <div
                              className="w-full rounded-t-sm gradient-primary"
                              style={{ height: `${height}%`, opacity: 0.55 + index * 0.06 }}
                            />
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 flex justify-between text-[9px] uppercase tracking-wider text-primary-foreground/40">
                        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px] text-primary-foreground/70 sm:text-xs">
                      {["Attendance", "New result", "Fee due"].map((item) => (
                        <div key={item} className="rounded-lg border border-primary-foreground/10 px-2 py-3">{item}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border/70 bg-card/50">
          <div className="container mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:py-14">
            <div className="mb-6 flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Trusted by schools for</p>
              <p className="text-sm text-muted-foreground lg:text-right">
                Academic Excellence · Digital Transformation · Operational Efficiency · Secure Data Management
              </p>
            </div>
            <div className="grid grid-cols-2 divide-x divide-y divide-border/70 border-y border-border/70 md:grid-cols-5 md:divide-y-0">
              <Counter end={120} suffix="+" label="Schools Onboarded" />
              <Counter end={3400} suffix="+" label="Teachers" />
              <Counter end={58000} suffix="+" label="Students" />
              <Counter end={215000} suffix="+" label="Results Processed" />
              <Counter end={12400} suffix="+" label="CBT Exams" />
            </div>
          </div>
        </section>

        <section id="modules" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
          <div className="container mx-auto max-w-[1320px] px-5 sm:px-8">
            <div className="mb-12 grid gap-5 lg:grid-cols-2 lg:items-end">
              <div>
                <p className="section-kicker">01 / Complete Product Ecosystem</p>
                <h2 className="section-title mt-4">One platform.<br />Every school workflow.</h2>
              </div>
              <p className="max-w-md text-base leading-7 text-muted-foreground lg:ml-auto">
                Nine deeply-integrated modules replace the patchwork of tools schools use today.
              </p>
            </div>

            <div className="grid border-l border-t border-border/80 md:grid-cols-2 lg:grid-cols-3">
              {modules.map((module, index) => (
                <article
                  key={module.title}
                  className="group flex min-h-[290px] flex-col border-b border-r border-border/80 bg-card/30 p-7 transition-colors duration-300 hover:bg-card sm:p-8"
                >
                  <div className="mb-10 flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.16em] text-primary">{String(index + 1).padStart(2, "0")}</span>
                    <span className="h-px w-10 bg-border transition-all duration-300 group-hover:w-16 group-hover:bg-primary" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-semibold tracking-[-0.025em]">{module.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{module.desc}</p>
                  <Button
                    variant="link"
                    size="sm"
                    className="mt-auto h-auto justify-start px-0 pt-6 text-primary no-underline"
                    onClick={() => goContact(`module_${module.title}`)}
                  >
                    Learn more <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="why" className="scroll-mt-24 border-y border-border/70 bg-secondary/40 py-20 sm:py-24 lg:py-28">
          <div className="container mx-auto max-w-[1180px] px-5 sm:px-8">
            <div className="mb-12 max-w-2xl">
              <p className="section-kicker">02 / The GPortal Difference</p>
              <h2 className="section-title mt-4">Why GPortal Suite?</h2>
              <p className="mt-4 text-muted-foreground">See how we compare to traditional school systems.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-border/80 bg-card p-7 sm:p-9">
                <p className="mb-8 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Traditional School Systems</p>
                <ul className="space-y-5">
                  {traditional.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" strokeWidth={1.7} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-primary/30 bg-card p-7 shadow-lg sm:p-9">
                <p className="mb-8 text-xs font-semibold uppercase tracking-[0.16em] text-primary">GPortal Suite</p>
                <ul className="space-y-5">
                  {gportal.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm font-medium text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-20">
              <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h3 className="text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Platform Benefits</h3>
                <p className="max-w-md text-sm text-muted-foreground">Real outcomes for administrators, teachers, students and parents.</p>
              </div>
              <div className="grid border-t border-border/80 sm:grid-cols-2 lg:grid-cols-3">
                {benefits.map((benefit, index) => (
                  <div key={benefit.title} className="border-b border-border/80 py-7 sm:odd:pr-8 sm:even:pl-8 lg:pr-8 lg:even:pl-0">
                    <span className="text-xs font-semibold text-primary">{String(index + 1).padStart(2, "0")}</span>
                    <h4 className="mt-3 text-lg font-semibold">{benefit.title}</h4>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{benefit.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="ai" className="home-dark-surface relative scroll-mt-24 overflow-hidden py-20 text-primary-foreground sm:py-24 lg:py-32">
          <div className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full border border-primary-foreground/10" aria-hidden="true" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-[24rem] w-[24rem] rounded-full border border-primary-foreground/10" aria-hidden="true" />
          <div className="container relative mx-auto max-w-[1240px] px-5 sm:px-8">
            <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
              <div>
                <div className="mb-6 flex items-center gap-3">
                  <span className="h-px w-8 bg-primary-glow" aria-hidden="true" />
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/70">03 / AI Advantage</p>
                </div>
                <h2 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
                  Meet Your School's <span className="font-editorial font-normal italic">AI Assistant</span>
                </h2>
                <p className="mt-6 max-w-xl text-base leading-8 text-primary-foreground/70 sm:text-lg">
                  GPortal Suite uses Artificial Intelligence to give schools superpowers — from teaching support to
                  strategic decision-making.
                </p>
                <ul className="mt-9 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {aiCapabilities.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm text-primary-foreground/85">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary-glow" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[24px] border border-primary-foreground/15 bg-primary-foreground/[0.06] p-5 backdrop-blur-sm sm:p-8">
                <div className="mb-8 flex items-center justify-between border-b border-primary-foreground/10 pb-6">
                  <div>
                    <p className="text-lg font-semibold">GPortal AI</p>
                    <p className="mt-1 text-xs text-primary-foreground/55">Analysing school data…</p>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-foreground/60">
                    <span className="h-2 w-2 rounded-full bg-success" /> Live
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    { label: "5 students at academic risk in JSS2", type: "Insight", number: "01" },
                    { label: "Suggest tutoring group for Mathematics", type: "Action", number: "02" },
                    { label: "Fee collection trending +18% this term", type: "Trend", number: "03" },
                  ].map((insight) => (
                    <div key={insight.label} className="grid grid-cols-[auto_1fr] gap-4 rounded-xl border border-primary-foreground/10 bg-primary-foreground/[0.04] p-4 sm:p-5">
                      <span className="text-xs font-semibold text-primary-foreground/35">{insight.number}</span>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-glow">{insight.type}</p>
                        <p className="mt-2 text-sm leading-6 text-primary-foreground/90">{insight.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-24 lg:py-28">
          <div className="container mx-auto max-w-[1240px] px-5 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
              <div>
                <p className="section-kicker">04 / Who We Serve</p>
                <h2 className="section-title mt-4">Who We Serve</h2>
                <p className="mt-5 max-w-sm leading-7 text-muted-foreground">Purpose-built for every stage of Nigerian and African education.</p>
              </div>
              <div className="grid grid-cols-1 border-t border-border/80 sm:grid-cols-2">
                {audience.map((item, index) => (
                  <div key={item} className="flex items-center gap-5 border-b border-border/80 py-6 sm:odd:pr-6 sm:even:pl-6">
                    <span className="text-xs font-semibold text-primary">{String(index + 1).padStart(2, "0")}</span>
                    <h3 className="text-lg font-semibold tracking-[-0.02em]">{item}</h3>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-24">
              <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="section-kicker">05 / Platform Features</p>
                  <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Platform Features</h2>
                </div>
                <p className="text-sm text-muted-foreground">Built to enterprise standards from day one.</p>
              </div>
              <div className="grid grid-cols-2 border-l border-t border-border/80 sm:grid-cols-3 lg:grid-cols-9">
                {platformFeatures.map((feature) => (
                  <div key={feature} className="flex min-h-28 items-end border-b border-r border-border/80 p-4 text-sm font-medium leading-5 text-muted-foreground">
                    {feature}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-border/70 bg-secondary/40 py-20 sm:py-24 lg:py-28">
          <div className="container mx-auto max-w-[1240px] px-5 sm:px-8">
            <div className="mb-12 max-w-2xl">
              <p className="section-kicker">06 / School Stories</p>
              <h2 className="section-title mt-4">Loved by Schools & Families</h2>
              <p className="mt-4 text-muted-foreground">Real feedback from principals, teachers and parents.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {testimonials.map((testimonial) => (
                <figure key={testimonial.name} className="flex min-h-[310px] flex-col rounded-2xl border border-border/80 bg-card p-7 sm:p-8">
                  <div className="font-editorial text-6xl leading-none text-primary/35" aria-hidden="true">“</div>
                  <blockquote className="mt-3 font-editorial text-[1.45rem] leading-[1.45] text-foreground">{testimonial.quote}</blockquote>
                  <figcaption className="mt-auto border-t border-border/70 pt-6">
                    <div className="text-sm font-semibold">{testimonial.name}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{testimonial.role}</div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
          <div className="container mx-auto grid max-w-[1180px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
            <div>
              <p className="section-kicker">07 / FAQ</p>
              <h2 className="section-title mt-4">Frequently Asked Questions</h2>
              <p className="mt-5 max-w-sm leading-7 text-muted-foreground">Everything you need to know before onboarding.</p>
            </div>
            <Accordion type="single" collapsible className="border-t border-border/80">
              {faqs.map((faq, index) => (
                <AccordionItem key={faq.q} value={`item-${index}`} className="border-b border-border/80">
                  <AccordionTrigger className="py-6 text-left text-base font-semibold hover:no-underline">
                    <span className="flex items-start gap-4">
                      <span className="mt-1 text-[10px] font-semibold text-primary">{String(index + 1).padStart(2, "0")}</span>
                      {faq.q}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6 pl-9 pr-8 leading-7 text-muted-foreground">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="pb-20 pt-4 sm:pb-24">
          <div className="container mx-auto max-w-[1320px] px-5 sm:px-8">
            <div className="home-dark-surface relative overflow-hidden rounded-[28px] px-6 py-12 text-primary-foreground shadow-glow sm:px-10 sm:py-16 lg:px-16 lg:py-20">
              <div className="pointer-events-none absolute -bottom-48 -right-24 h-96 w-96 rounded-full border border-primary-foreground/10" aria-hidden="true" />
              <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/60">Your next chapter starts here</p>
                  <h2 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.05em] sm:text-5xl">Ready to Transform Your School?</h2>
                  <p className="mt-5 max-w-xl leading-7 text-primary-foreground/70">
                    Join the schools already going digital with GPortal Suite. Book a live demo or talk to our sales team today.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                  <Button size="lg" variant="secondary" className="rounded-full px-6" onClick={() => goContact("cta_book_live_demo")}>
                    Book a Live Demo <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-full border-primary-foreground/25 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    onClick={() => goContact("cta_contact_sales")}
                  >
                    Contact Sales
                  </Button>
                  <Button
                    size="lg"
                    variant="ghost"
                    className="rounded-full px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                    onClick={() => goContact("cta_free_consultation")}
                  >
                    Start Free Consultation
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-sidebar pb-8 pt-16 text-sidebar-foreground sm:pt-20">
        <div className="container mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-12 border-b border-sidebar-border pb-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <div>
              <Logo variant="light" />
              <p className="mt-5 max-w-xs text-sm leading-7 text-sidebar-foreground/65">
                Where Smart Schools Go Digital. The complete AI-powered School Digital Operating System.
              </p>
              <div className="mt-6 flex flex-col gap-2 text-sm text-sidebar-foreground/75">
                <a href="tel:07039485184" className="transition-colors hover:text-sidebar-foreground">07039485184</a>
                <a href="tel:07084336702" className="transition-colors hover:text-sidebar-foreground">07084336702</a>
              </div>
            </div>
            <div>
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/50">Product Modules</h3>
              <ul className="space-y-3 text-sm text-sidebar-foreground/75">
                {[
                  "Result Management",
                  "CBT Examinations",
                  "Fees & Finance",
                  "Assignments",
                  "AI Lesson Planner",
                  "CareerAid Clinic",
                ].map((module) => (
                  <li key={module}>
                    <button type="button" onClick={() => goContact(`footer_module_${module}`)} className="text-left transition-colors hover:text-sidebar-foreground">
                      {module}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/50">Quick Links</h3>
              <ul className="space-y-3 text-sm text-sidebar-foreground/75">
                <li><a href="#modules" className="transition-colors hover:text-sidebar-foreground">Modules</a></li>
                <li><a href="#why" className="transition-colors hover:text-sidebar-foreground">Why GPortal</a></li>
                <li><a href="#ai" className="transition-colors hover:text-sidebar-foreground">AI Advantage</a></li>
                <li><a href="#faq" className="transition-colors hover:text-sidebar-foreground">FAQ</a></li>
                <li><a href="/contact" className="transition-colors hover:text-sidebar-foreground">Contact Sales</a></li>
                <li><a href="/counselor/auth" className="transition-colors hover:text-sidebar-foreground">Become a Counselor</a></li>
                <li><a href="/auth" className="transition-colors hover:text-sidebar-foreground">Sign In</a></li>
              </ul>
            </div>
            <div>
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/50">Company</h3>
              <ul className="space-y-3 text-sm text-sidebar-foreground/75">
                <li>Geekie I-Solutions Limited</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
                <li>Support</li>
                <li>Social Media</li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-7 text-xs text-sidebar-foreground/50 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} Geekie I-Solutions Limited. All rights reserved.</p>
            <p>GPortal Suite — Where Smart Schools Go Digital.</p>
          </div>
        </div>
      </footer>
      <ProductTourModal open={tourOpen} onOpenChange={setTourOpen} source="homepage_hero" />
    </div>
  );
}

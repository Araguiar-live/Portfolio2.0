import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion, useAnimationControls, useInView, useReducedMotion } from "framer-motion";
import { lazy, useCallback, useEffect, useRef, useState } from "react";
import girlPleaseLogo from "@/assets/girl-please.svg";
import designToggleKnob from "@/assets/portfolio/design-toggle-knob.svg";
import { AerialSdkCanvas } from "@/components/portfolio/AerialSdkCanvas";
import { GooeyStudy } from "@/components/portfolio/GooeyStudy";
import { LiquidPickerStudy } from "@/components/portfolio/LiquidPickerStudy";
import { MadeByHumanKeycap } from "@/components/portfolio/MadeByHumanKeycap";
import { MountWhenVisible, PrototypeErrorBoundary } from "@/components/portfolio/PrototypeBoundary";
import { ProjectBentoStack, type Project } from "@/components/portfolio/ProjectAccordion";
import { Dock } from "@/components/portfolio/Dock";
import { ProjectDock } from "@/components/portfolio/ProjectDock";
import { Marquee } from "@/components/portfolio/Marquee";
import { Footer } from "@/components/portfolio/Footer";
import { Sidebar, SIDEBAR_PANEL_ID } from "@/components/portfolio/Sidebar";
import { WireframeStage } from "@/components/portfolio/SiteWireframe";

const CrcleSignalHome = lazy(() =>
  import("@/components/portfolio/CrcleSignalHome").then((m) => ({ default: m.CrcleSignalHome })),
);
const CrcleRadar = lazy(() =>
  import("@/components/portfolio/CrcleRadar").then((m) => ({ default: m.CrcleRadar })),
);
const CrcleMessaging = lazy(() =>
  import("@/components/portfolio/CrcleMessaging").then((m) => ({ default: m.CrcleMessaging })),
);
const CrcleProfile = lazy(() =>
  import("@/components/portfolio/CrcleProfile").then((m) => ({ default: m.CrcleProfile })),
);
const FirstDesignInspector = lazy(() =>
  import("@/components/portfolio/firstDesign/FirstDesignInspector").then((m) => ({
    default: m.FirstDesignInspector,
  })),
);
const OdicciWorkspacePicker = lazy(() =>
  import("@/components/portfolio/OdicciWorkspacePicker").then((m) => ({
    default: m.OdicciWorkspacePicker,
  })),
);
const OdicciColourPalette = lazy(() =>
  import("@/components/portfolio/OdicciColourPalette").then((m) => ({
    default: m.OdicciColourPalette,
  })),
);
const OdicciSignUp = lazy(() =>
  import("@/components/portfolio/OdicciSignUp").then((m) => ({ default: m.OdicciSignUp })),
);
const OdicciTemplateLibrary = lazy(() =>
  import("@/components/portfolio/OdicciTemplateLibrary").then((m) => ({
    default: m.OdicciTemplateLibrary,
  })),
);
import { InteractiveHero } from "@/components/portfolio/InteractiveHero";
import { AiPlaygroundFolder } from "@/components/portfolio/AiPlaygroundFolder";
import { MiniPlaygroundFolder } from "@/components/portfolio/MiniPlaygroundFolder";
import {
  MobileProjectFolderOverlay,
  type MobileFolderOrigin,
} from "@/components/portfolio/MobileProjectFolderOverlay";
import { CalculatorCard, PeekMouse } from "@/components/portfolio/WorkDecorations";
import { useWorkCommit } from "@/hooks/useWorkCommit";
import { resetCrclePhoneDarkForWorkEntry } from "@/lib/crcle-phone-theme";
import { spatialChromeVisible } from "@/lib/spatialStyles";
import { useIsMobile } from "@/hooks/use-mobile";
import { isPhoneViewport } from "@/lib/viewport";
import crcleHoverStill from "@/assets/portfolio/hover/crcle-in-the-area.jpg";
import crcleHoverVideo from "@/assets/portfolio/hover/crcle-world-hover.mp4";
import crcleHoverPoster from "@/assets/portfolio/hover/crcle-world-poster.jpg";
import bendingSpoonsHoverStill from "@/assets/portfolio/hover/bending-spoons-desk.jpg";
import odicciHoverStill from "@/assets/portfolio/hover/odicci-laptop.jpg";

export const Route = createFileRoute("/")({
  component: Index,
});

/** Warm the case-study chunks during idle time so opening a project does not pop in empty. */
function usePrefetchCaseStudies() {
  useEffect(() => {
    const load = () => {
      void import("@/components/portfolio/CrcleSignalHome");
      void import("@/components/portfolio/CrcleRadar");
      void import("@/components/portfolio/CrcleMessaging");
      void import("@/components/portfolio/CrcleProfile");
      void import("@/components/portfolio/firstDesign/FirstDesignInspector");
      void import("@/components/portfolio/OdicciWorkspacePicker");
      void import("@/components/portfolio/OdicciColourPalette");
      void import("@/components/portfolio/OdicciSignUp");
      void import("@/components/portfolio/OdicciTemplateLibrary");
    };
    // Typed as optional: Safari lacks requestIdleCallback, and the lib typings don't say so.
    const idle: typeof window.requestIdleCallback | undefined =
      "requestIdleCallback" in window ? window.requestIdleCallback : undefined;
    const id = idle ? idle(load, { timeout: 1500 }) : window.setTimeout(load, 300);
    return () => {
      if (idle) window.cancelIdleCallback(id as number);
      else window.clearTimeout(id as number);
    };
  }, []);
}

// Master project registry. Drop real content into `content` per tab later.
export const PROJECTS: Project[] = [
  {
    id: "01",
    slug: "crcle",
    title: "CRCLE",
    url: "https://www.crcle.world",
    role: "Lead Product Designer/Owner",
    year: "2025-26",
    hoverPreview: {
      src: crcleHoverStill,
      alt: "CRCLE In The Area on iPhone",
      width: 1400,
      height: 1050,
    },
    linkHoverPreview: {
      type: "video",
      src: crcleHoverVideo,
      poster: crcleHoverPoster,
      alt: "CRCLE website — intent-based connection",
      width: 1280,
      height: 720,
      playbackRate: 1.5,
    },
    content: {
      "Create Workspace\u00a0": {
        tabLabel: "Signal Home",
        label: "CRCLE — Signal Home",
        subtitle: "Drop a signal and set the night’s mood",
        overview:
          "Signal Home is CRCLE’s control room at the end of the corridor — presence, photo drop, and the pulse that starts every night.",
        challenge:
          "Make the home feel alive and exclusive without burying the core action under chrome.",
        approach:
          "Lead with portrait atmosphere, quiet glass controls, and a clear path into Radar and messaging.",
        outcome:
          "A living Signal Home wireframe judges (and clients) can feel before they read a paragraph.",
        customBody: ({ goToTab }) => (
          <CrcleSignalHome
            onGoToMessages={() => goToTab("Sign Up")}
            onGoToProfile={() => goToTab("Template Library")}
            onGoToRadar={() => goToTab("Brand Personality")}
          />
        ),
      },
      "Brand Personality": {
        tabLabel: "Radar",
        label: "CRCLE — Radar",
        subtitle: "Discover with intent before you message",
        overview:
          "Radar is the discovery loop — swipe Purpose, Love, or Soul cards, then push an intent signal from the first tap.",
        challenge:
          "Cold outreach feels noisy. People need a clear reason and expectation before a thread opens.",
        approach:
          "Category swipe filters the deck; the + FAB opens an intent matrix so romantic, professional, social, or balanced signals land first.",
        outcome:
          "An interactive Radar flow: swipe categories → set intent → Signal Sent → jump toward messages.",
        customBody: ({ onNextTab, goToTab }) => (
          <CrcleRadar
            onGoToMessages={onNextTab}
            onGoToSignalHome={() => goToTab("Create Workspace\u00a0")}
            onGoToProfile={() => goToTab("Template Library")}
          />
        ),
      },
      "Sign Up": {
        tabLabel: "Messaging Hub",
        label: "CRCLE — Messaging",
        subtitle: "Conversation as the product core",
        overview:
          "The messaging hub is the daily loop — notifications, threads, and presence without noisy social chrome.",
        challenge: "Build intimacy at small scale without borrowing patterns from mass messengers.",
        approach:
          "Prioritize readable threads, soft glass controls, and a dock that feels like a private tool.",
        outcome: "An interactive hub that demonstrates the product’s rhythm end-to-end.",
        customBody: ({ goToTab }) => (
          <CrcleMessaging
            onGoToProfile={() => goToTab("Template Library")}
            onGoToSignalHome={() => goToTab("Create Workspace\u00a0")}
            onGoToRadar={() => goToTab("Brand Personality")}
          />
        ),
      },
      "Template Library": {
        tabLabel: "Profile",
        label: "CRCLE — Profile",
        subtitle: "Identity, broadcast mood, and editable life widgets",
        overview:
          "The profile is the member’s living card — stats, intent, and the details they choose to share. This is the end of the prototype journey.",
        challenge:
          "Pack education, work, dating, and location into one glance without feeling like a form dump.",
        approach:
          "Lead with portrait + strength, then a 2×2 bento. Mood Switch and edit sheets keep depth off the main surface.",
        outcome:
          "An interactive profile flow: Signal Live → Mood Switch, bento taps → edit sheets, social chips → links.",
        customBody: ({ goToTab }) => (
          <CrcleProfile
            onGoToSignalHome={() => goToTab("Create Workspace\u00a0")}
            onGoToMessages={() => goToTab("Sign Up")}
            onGoToRadar={() => goToTab("Brand Personality")}
          />
        ),
      },
    },
  },
  {
    id: "02",
    slug: "first-design",
    title: "Bending Spoons",
    role: "First Design Hackathon",
    year: "2026",
    tabs: ["Template Library"],
    hoverPreview: {
      src: bendingSpoonsHoverStill,
      alt: "Productive on iPhone, on a wooden desk in sunlight",
      width: 1400,
      height: 1050,
    },
    content: {
      "Template Library": {
        tabLabel: "Productive",
        label: "First Design — Productive",
        subtitle: "Expanding Productive's value proposition",
        overview:
          "During a 24-hour First Design sprint with Bending Spoons mentors, I explored how Productive could evolve beyond a standalone focus timer into a stickier daily habit and self-growth companion—drawing inspiration from how Flo pairs daily logging with content and community.",
        challenge:
          "Productive functioned as a single-purpose timer with limited emotional hooks or reasons to return between focus sessions.",
        approach:
          "Value-proposition concepts: Flo-style mood logging, curated self-help articles, accountability partners, and anonymous secret chats.",
        outcome:
          "Delivered a multi-feature product direction showing how emotional check-ins, content, and peer support drive daily retention.",
        customBody: <FirstDesignInspector />,
      },
    },
  },
  {
    id: "03",
    slug: "odicci",
    title: "Odicci",
    role: "Product Team / Core UX",
    year: "2025-26",
    hoverPreview: {
      src: odicciHoverStill,
      alt: "Odicci on a laptop",
      width: 1600,
      height: 1066,
    },
    content: {
      "Create Workspace\u00a0": {
        label: "Odicci — Workspace",
        subtitle: "Enterprise needs a home before the product opens",
        overview:
          "In multi-tenant enterprise, every company is its own operating context — identity, members, and the stack it already runs. Create Workspace is where that context is named and connected before anyone lands in the product.",
        challenge:
          "Enterprise teams juggle several orgs and dozens of tools. Without a deliberate create step, people enter the wrong workspace, bring no stack with them, and waste the first session wiring APIs by hand.",
        approach:
          "A dedicated create flow captures company identity, then surfaces Add Integration so Shopify, Klaviyo, Magento, Omnisend, and the rest can attach at setup — accommodating each company’s API footprint before Brand Personality or templates.",
        outcome:
          "Workspace creation becomes the enterprise on-ramp: the right org, the right APIs, then a product that already speaks to that company’s stack.",
        customBody: ({ onNextTab }) => <OdicciWorkspacePicker onNext={onNextTab} />,
      },
      "Brand Personality": {
        label: "Odicci — Brand system",
        subtitle: "Colour and tone as a live control",
        overview:
          "Brand personality starts with usage context — industry, niche, then tone and aesthetic — so the palette and Template library open already tuned to the company.",
        challenge:
          "Colour alone doesn’t personalize the home. Without business and vibe signals, templates stay generic even when the brand looks right.",
        approach:
          "Capture business profile first (Figma 713:199885), then brand vibe (727:200380), then live colour controls so every experience and suggested template feels on-brand.",
        outcome:
          "A three-beat Brand Personality flow: describe the business, set the vibe, dial the palette — feeding a tailored Template library next.",
        customBody: ({ onPrevTab }) => <OdicciColourPalette onBackToWorkspace={onPrevTab} />,
      },
      "Sign Up": {
        label: "Odicci — Sign up",
        subtitle: "Credentials with atmosphere",
        overview:
          "Account creation should feel like entering the product world — peach light, soft glass, zero generic form fatigue.",
        challenge:
          "Sign-up is high drop-off. Visual polish has to support clarity, not distract from it.",
        approach:
          "Keep fields minimal, hierarchy loud, and the environment distinctive enough to remember.",
        outcome: "An onboarding beat that sells the brand while collecting only what’s needed.",
        customBody: <OdicciSignUp />,
      },
      "Template Library": {
        label: "Odicci — Template library",
        subtitle: "Browse, filter, and preview experiences",
        overview:
          "The template library is where brand personality meets ready-made play — sticky filters keep discovery fast while a live preview stays pinned.",
        challenge:
          "Catalogs get noisy fast. Without sticky context, people lose their place and second-guess the pick.",
        approach:
          "Pin search and industry filters; keep a sticky phone preview with QR and Use Template so selection never leaves the frame.",
        outcome:
          "A scannable library that feels like shopping a catalog and testing on device at the same time.",
        customBody: <OdicciTemplateLibrary />,
      },
    },
  },
];

// Dock buttons map 1:1 to the project rows, numbered in that order.
export const DOCK_ITEMS = [
  { label: "01", slug: "crcle" },
  { label: "02", slug: "first-design" },
  { label: "03", slug: "odicci" },
];

/** Design-lab cards keep their footprint while the study is unmounted (1512:982 on desktop, 460px on mobile). */
const designLabCardHeight = (width: number) => (width < 768 ? 460 : (width * 982) / 1512);

const HEADLINE_LINES = [
  {
    words: ["Hi.."],
    className:
      "block max-md:relative max-md:left-[42px] max-sm:relative max-sm:left-[42px]",
  },
  {
    words: ["I", "do", "Design."],
    className: "block max-md:mt-0.5 max-md:text-[32px] max-md:leading-[38px] max-sm:mt-0.5",
  },
] as const;

const LAB_HEADLINE_LINES = [
  {
    words: ["This", "is"],
    className:
      "block max-md:relative max-md:left-[42px] max-sm:relative max-sm:left-[42px]",
  },
  {
    words: ["my", "Lab."],
    className: "block max-md:mt-0.5 max-md:text-[32px] max-md:leading-[38px] max-sm:mt-0.5",
  },
] as const;

/** Words land one after another with a spring, then replay the next time the headline appears. */
function BouncyHeadline({ lab = false }: { lab?: boolean }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { amount: 0.6 });
  const lines = lab ? LAB_HEADLINE_LINES : HEADLINE_LINES;
  let order = 0;

  return (
    <h1
      ref={ref}
      aria-label={lab ? "This is my Lab." : "Hi.. I do Design."}
      className="text-center text-[40px] font-medium leading-[48px] tracking-[-1.5px] text-[#111] max-md:text-[34px] max-md:leading-[41px] sm:text-[48px] sm:leading-[56px]"
    >
      {lines.map((line) => (
        <span key={line.words[0]} className={line.className}>
          {line.words.map((word, index) => {
            const delay = order * 0.32;
            order += 1;
            return (
              <motion.span
                key={word}
                className={
                  index === line.words.length - 1
                    ? "inline-block origin-bottom"
                    : "mr-[0.28em] inline-block origin-bottom"
                }
                initial={false}
                animate={
                  reduceMotion || inView
                    ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
                    : { opacity: 0, y: 28, scale: 0.45, rotate: -8 }
                }
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 640,
                        damping: 11,
                        mass: 0.48,
                        delay: inView ? delay : 0,
                      }
                }
              >
                {word}
              </motion.span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

/**
 * Calculator + SpatialDotBadge — desktop frame deco; mobile stage-bottom in wireframe-stage-deco.
 */
function WorkStageDecorations() {
  return (
    <>
      <div className="portfolio-deco-calculator portfolio-deco-calculator--frame pointer-events-none absolute bottom-6 right-6 z-[5] hidden origin-bottom-right md:block">
        <div className="portfolio-deco-calculator-surface relative z-[2]">
          <CalculatorCard />
        </div>
      </div>
      <MobileWorkCalculatorDeco />
    </>
  );
}

/** Mobile: pinned to wireframe-stage bottom (marquee seam) via WorkStageDecorations. */
function MobileWorkCalculatorDeco() {
  return (
    <div
      className="portfolio-deco-calculator portfolio-deco-calculator--mobile pointer-events-none absolute bottom-0 right-0 top-auto z-[5] hidden w-[min(48vw,220px)] max-md:block"
      aria-hidden
    >
      <div className="mobile-calculator-frost relative z-[2]">
        <CalculatorCard />
      </div>
    </div>
  );
}

/** Mobile closed #work — peek mouse anchored bottom-left (desktop folder has this beside the stack). */
function MobileWorkMouseDeco() {
  return (
    <div
      className="portfolio-deco-mouse portfolio-deco-mouse--mobile pointer-events-none absolute z-[6] hidden max-md:block"
      aria-hidden
    >
      <PeekMouse />
    </div>
  );
}

function Index() {
  usePrefetchCaseStudies();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [designOn, setDesignOn] = useState(false);
  const toggleLab = useCallback(() => setDesignOn((v) => !v), []);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [nudgeSignal, setNudgeSignal] = useState(0);
  const [mobileFolderOpen, setMobileFolderOpen] = useState(false);
  const [mobileFolderOrigin, setMobileFolderOrigin] = useState<MobileFolderOrigin | null>(null);
  const navigate = useNavigate();
  const isExpanded = false;
  const { workCommitted, commitToWork, chromeVisible } = useWorkCommit();
  // Returning from a case study lands on #work. Ease the project that was open back into view.
  useEffect(() => {
    if (!workCommitted || window.location.hash !== "#work") return;
    let slug = "";
    try {
      slug = sessionStorage.getItem("portfolio-last-project") ?? "";
    } catch {
      slug = "";
    }
    if (!slug) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = window.requestAnimationFrame(() => {
      rowRefs.current[slug]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [workCommitted]);
  const showChrome = workCommitted && chromeVisible;
  const chromeClass = spatialChromeVisible(workCommitted, chromeVisible);

  const openProject = useCallback(
    (slug: string) => {
      if (isPhoneViewport()) {
        rowRefs.current[slug]?.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => setNudgeSignal((n) => n + 1), 600);
        return;
      }
      if (slug === "crcle") resetCrclePhoneDarkForWorkEntry();
      try {
        sessionStorage.setItem("portfolio-last-project", slug);
      } catch {
        /* Private mode can block storage; navigation still works. */
      }
      const row = rowRefs.current[slug];
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const rect = row?.getBoundingClientRect();
      const needsScroll = Boolean(rect && (rect.top < 72 || rect.bottom > window.innerHeight - 24));
      if (row && needsScroll && !reduce) {
        row.scrollIntoView({ behavior: "smooth", block: "center" });
        window.setTimeout(() => {
          void navigate({ to: "/work/$slug", params: { slug } });
        }, 420);
        return;
      }
      void navigate({ to: "/work/$slug", params: { slug } });
    },
    [navigate],
  );

  const openMobileFolderMenu = useCallback(() => {
    const node = document.querySelector(".mini-playground-folder .project-folder-mini-frame");
    if (node instanceof HTMLElement) {
      const rect = node.getBoundingClientRect();
      setMobileFolderOrigin({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    } else {
      setMobileFolderOrigin(null);
    }
    document.documentElement.classList.add("mobile-folder-sheet-open");
    setMobileFolderOpen(true);
  }, []);

  const openMobileFolderProject = useCallback(
    (slug: string) => {
      try {
        sessionStorage.setItem("portfolio-last-project", slug);
      } catch {
        /* Private mode can block storage; navigation still works. */
      }
      void navigate({ to: "/work/$slug", params: { slug } });
    },
    [navigate],
  );

  return (
    <div className="portfolio-hero-grid relative min-h-[100dvh] w-full text-zinc-900 font-sans antialiased overflow-x-hidden max-md:m-0 max-md:p-0 max-md:isolate">
      <div className="portfolio-interactive-hero-shell max-md:relative max-md:z-10 max-md:shrink-0 max-md:overflow-hidden">
        <InteractiveHero onEnterWork={() => commitToWork()} />
      </div>

      {/* App-icon project dock — pinned top-left in the design lab once the hero hands off to #work */}
      {designOn ? (
        <div
          className={`fixed top-6 left-6 z-50 max-sm:hidden sm:left-8 ${chromeClass}`}
          aria-hidden={!showChrome}
        >
          <ProjectDock onPlus={() => setSidebarOpen(true)} />
        </div>
      ) : null}

      <div
        aria-hidden
        className={`portfolio-mobile-tile-row pointer-events-none absolute inset-x-0 top-0 z-0 hidden max-md:block ${chromeClass}`}
      />

      {/* Top-left: Made by human keycap (hidden in the design lab, desktop only). */}
      {!designOn ? <MadeByHumanKeycap position="top-left" className={`max-md:hidden ${chromeClass}`} /> : null}

      {/* Top-right cluster: profile menu and Contact Me. */}
      <div
        className={`fixed top-6 right-8 z-[110] flex origin-top-right flex-col items-end gap-3 max-md:left-1/2 max-md:right-auto max-md:top-4 max-md:z-[130] max-md:w-[min(350px,calc(100%-32px))] max-md:-translate-x-1/2 max-md:items-end max-md:gap-0 max-md:scale-100 ${chromeClass}`}
        aria-hidden={!showChrome}
      >
        <div className="spatial-glass spatial-glass-hairline spatial-layer relative z-[1] flex items-center gap-[4px] rounded-[16px] bg-black/[0.08] p-[4px] shadow-lg shadow-black/5 max-md:w-[60%] max-md:min-w-[200px] max-md:gap-1 max-md:rounded-[16px] max-md:p-1">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-expanded={sidebarOpen}
            aria-controls={SIDEBAR_PANEL_ID}
            aria-label={sidebarOpen ? "Close profile menu" : "Open profile menu"}
            className="group spatial-spring-interactive flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-zinc-950 hover:bg-white/50 hover:backdrop-blur-md active:scale-[0.97] max-md:size-10 max-md:rounded-[12px]"
          >
            <img
              src={girlPleaseLogo}
              alt=""
              aria-hidden
              className="h-[70%] w-[70%] object-contain invert transition-[filter] duration-200 group-hover:invert-0"
            />
          </button>
          <a
            href="mailto:A.rafaela.aguiar@outlook.com"
            className="spatial-spring-interactive flex h-9 cursor-pointer items-center justify-center rounded-[12px] bg-[#E9582C] px-5 text-xs font-semibold tracking-tight text-zinc-950 hover:opacity-95 active:scale-[0.98] max-md:h-10 max-md:min-w-0 max-md:flex-1 max-md:rounded-[12px] max-md:px-4 max-md:text-xs"
          >
            Contact Me
          </a>
        </div>
      </div>

      {/*
        Exact Figma auto-layout (530:151045 / 552:158232):
        cells → browser plate UNDER pattern → overlay on top.
        Closed 1262×847 · Open 1262×1522 · overlay scrolls when open.
        Content column stays min(2400px, viewport − 32px) closed and open,
        so a folder's left and right edges do not move when it expands.
      */}
      <section
        id="work"
        className="relative z-10 scroll-mt-0 overflow-x-hidden max-md:relative max-md:z-[1] max-md:w-full max-md:max-w-[100vw] max-md:isolate max-md:bg-transparent"
      >
        <WireframeStage
          expanded={isExpanded}
          designLab={designOn}
          decorations={designOn ? undefined : <WorkStageDecorations />}
        >
          <div
            className={
              isExpanded
                ? "pointer-events-auto relative mx-auto flex w-[min(2400px,calc(100%-32px))] min-w-0 flex-col items-center gap-[78px] overflow-visible px-0 pb-0 pt-10 max-md:w-full max-md:max-w-[calc(100vw-32px)] max-md:px-0"
                : "work-closed-column @container pointer-events-auto absolute flex flex-col items-center overflow-visible max-md:relative max-md:left-auto max-md:top-auto max-md:mx-auto max-md:h-auto max-md:min-h-[calc(100dvh-7.5rem)] max-md:w-full max-md:max-w-[calc(100vw-32px)] max-md:items-stretch max-md:gap-8 max-md:px-0 max-md:pb-6 max-md:pt-24 max-sm:min-h-[calc(100dvh-6.5rem)] max-sm:gap-[37px] max-sm:pb-8"
            }
          >
            {designOn ? null : <MobileWorkMouseDeco />}
            <header className="flex w-full max-w-[720px] shrink-0 flex-col items-center gap-5 text-center max-md:relative max-md:z-[1] max-md:mt-3 max-md:gap-4 max-sm:mt-3 max-sm:gap-4">
              <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#76767a] max-md:text-[9px] max-md:tracking-[1.5px] max-sm:tracking-normal">
                {designOn ? "Design Lab • Personal Studies" : "Selected Work • Portfolio"}
              </p>

              <div className="flex items-end justify-center gap-[15px] max-md:gap-2.5 max-sm:gap-2.5">
                <div className="hidden w-[87px] shrink-0 pb-2.5 sm:block" aria-hidden />

                <BouncyHeadline lab={designOn} />

                <div
                  className={`work-headline-toggle w-[87px] shrink-0 origin-center pb-[7px] max-sm:pb-[3px] ${chromeClass}`}
                  aria-hidden={isMobile ? false : !showChrome}
                >
                  <DesignToggle
                    on={designOn}
                    onToggle={toggleLab}
                  />
                </div>
              </div>

              <p className="max-w-[580px] text-[14px] leading-[22px] text-[#76767a] max-md:max-w-[277px] max-md:text-[12px] max-md:leading-[19px] max-sm:max-w-[277px]">
                {designOn ? (
                  "Personal studies, experiments, and things I am trying out."
                ) : (
                  <>
                    <span className="sm:hidden">
                      A single, fluidly scrolling page. Expand any project to step through the exploration,
                      the iteration, and a live interactive prototype.
                    </span>
                    <span className="hidden sm:inline">
                      Multidisciplinary, self-sufficient designer. I build complex B2B platforms, design
                      systems, and code-backed prototypes from zero to one.
                    </span>
                  </>
                )}
              </p>
            </header>

            {designOn ? (
              <div className="design-lab-bento pointer-events-auto">
                <article className="design-lab-bento-card">
                  <PrototypeErrorBoundary name="design-lab-aerial">
                    <MountWhenVisible placeholderHeight={designLabCardHeight}>
                      <AerialSdkCanvas />
                    </MountWhenVisible>
                  </PrototypeErrorBoundary>
                </article>
                <article className="design-lab-bento-card">
                  <PrototypeErrorBoundary name="design-lab-gooey">
                    <MountWhenVisible placeholderHeight={designLabCardHeight}>
                      <GooeyStudy />
                    </MountWhenVisible>
                  </PrototypeErrorBoundary>
                </article>
                <article className="design-lab-bento-card">
                  <PrototypeErrorBoundary name="design-lab-liquid-picker">
                    <MountWhenVisible placeholderHeight={designLabCardHeight}>
                      <LiquidPickerStudy />
                    </MountWhenVisible>
                  </PrototypeErrorBoundary>
                </article>
              </div>
            ) : (
              <div
                className={`portfolio-mini-folder-slot relative mx-auto w-[92%] min-w-0 max-w-[92%] shrink-0 overflow-visible max-md:absolute max-md:bottom-[max(30px,env(safe-area-inset-bottom))] max-md:left-4 max-md:z-10 max-md:w-auto max-md:max-w-none max-md:pt-0 max-md:pb-0 ${
                  isExpanded ? "" : "md:mt-[2px]"
                }`}
              >
                <div className="portfolio-mobile-folder-scale max-md:flex max-md:w-full max-md:justify-start max-md:overflow-visible md:contents">
                  <div className="w-full max-md:pl-4 max-md:pr-0 md:hidden">
                    <MiniPlaygroundFolder onOpen={openMobileFolderMenu} />
                  </div>
                  <div className="hidden w-full md:contents">
                    <AiPlaygroundFolder>
                      <ProjectBentoStack
                        projects={PROJECTS}
                        openSlug={null}
                        onToggle={openProject}
                        rowRefs={rowRefs}
                        nudgeSignal={nudgeSignal}
                      />
                    </AiPlaygroundFolder>
                  </div>
                </div>
              </div>
            )}
          </div>
        </WireframeStage>

        {/* Marquee + footer — continuous black plane under the bento strip */}
        <div className="relative z-20 bg-black [content-visibility:auto] [contain-intrinsic-size:auto_720px] max-sm:bg-[var(--portfolio-bottom-surface,#0a0d11)]">
          <Marquee />
          <Footer onSelectProject={openProject} onOpenSidebar={() => setSidebarOpen(true)} />
        </div>
      </section>

      <div className="max-sm:hidden" aria-hidden={!showChrome}>
        {showChrome ? (
          <Dock
            className={chromeClass}
            items={DOCK_ITEMS}
            onSelect={openProject}
            activeSlug={null}
          />
        ) : null}
      </div>
      <Sidebar open={sidebarOpen} onOpenChange={setSidebarOpen} />
      <MobileProjectFolderOverlay
        open={mobileFolderOpen}
        origin={mobileFolderOrigin}
        projects={PROJECTS}
        onClose={() => {
          setMobileFolderOpen(false);
          setMobileFolderOrigin(null);
        }}
        onSelectProject={openMobileFolderProject}
      />
    </div>
  );
}

/**
 * Figma Design toggle — mint ↔ purple.
 * A press opens or closes the design lab. Bouncy spring, float, and occasional shake stay.
 */
function DesignToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const reduceMotion = useReducedMotion();
  const shakeControls = useAnimationControls();
  const flipControls = useAnimationControls();
  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;

  const border = on ? "#bb9ffa" : "#01cd7f";
  const gradient = on
    ? "linear-gradient(131.4deg, rgba(139, 92, 247, 0.4) 19.75%, rgba(139, 92, 247, 0.08) 86.39%)"
    : "linear-gradient(131.4deg, rgba(1, 228, 141, 0.4) 19.75%, rgba(1, 228, 141, 0.08) 86.39%)";

  const playFlipBounce = useCallback(() => {
    if (reduceMotion) return;
    void flipControls.start({
      scale: [1, 1.12, 0.94, 1.06, 1],
      rotate: [0, -6, 5, -2, 0],
      transition: { duration: 0.55, ease: "easeOut" },
    });
  }, [flipControls, reduceMotion]);

  const handleToggle = useCallback(() => {
    playFlipBounce();
    onToggleRef.current();
  }, [playFlipBounce]);

  // Intro shake + occasional attention shake
  useEffect(() => {
    if (reduceMotion) return;

    let cancelled = false;
    const shake = () =>
      shakeControls.start({
        x: [0, -5, 5, -4, 4, -2, 0],
        rotate: [0, -2.5, 2.5, -1.5, 1.5, 0],
        transition: { duration: 0.55, ease: "easeInOut" },
      });

    const run = async () => {
      await new Promise((r) => setTimeout(r, 300));
      if (cancelled) return;
      await shake();
      while (!cancelled) {
        await new Promise((r) => setTimeout(r, 25_000));
        if (cancelled) return;
        await shake();
      }
    };

    void run();
    return () => {
      cancelled = true;
      shakeControls.stop();
    };
  }, [reduceMotion, shakeControls]);

  return (
    <motion.div
      className="w-full"
      animate={reduceMotion ? undefined : { y: [0, -3, 0] }}
      transition={reduceMotion ? undefined : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
    >
      <motion.button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={on ? "Design mode on" : "Design mode off"}
        onClick={handleToggle}
        animate={shakeControls}
        whileHover={reduceMotion ? undefined : { scale: 1.06, rotate: 2 }}
        whileTap={reduceMotion ? undefined : { scale: 0.9, rotate: -4 }}
        transition={{ type: "spring", stiffness: 520, damping: 22, mass: 0.65 }}
        className="relative w-full cursor-pointer rounded-[64px] border p-1 backdrop-blur-[4px]"
        style={{ borderColor: border, backgroundImage: gradient }}
      >
        <motion.div animate={flipControls} className="@container relative block h-8 w-full">
          <motion.img
            src={designToggleKnob}
            alt=""
            width={32}
            height={32}
            className="absolute top-0 left-0 size-8"
            initial={false}
            animate={{
              x: on ? "calc(100cqw - 32px)" : 0,
              rotate: on ? 180 : 0,
              scale: on ? 1.05 : 1,
            }}
            transition={
              reduceMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 480, damping: 18, mass: 0.55 }
            }
          />
        </motion.div>
      </motion.button>
    </motion.div>
  );
}

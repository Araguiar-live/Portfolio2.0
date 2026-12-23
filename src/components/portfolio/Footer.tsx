import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import footerLogo from "@/assets/portfolio/footer/logo.svg";
import arrowUpRight from "@/assets/portfolio/footer/arrow-up-right.svg";
import { cn } from "@/lib/utils";

/**
 * Figma Portfolio footer 603:1362 / portfolio-footer 597:35531
 * Jenga 598:1352 · Gradient Pattern 605:1386
 */

const EMAIL = "A.rafaela.aguiar@outlook.com";

type FooterLink = {
  label: string;
  href: string;
  slug?: string;
  external?: boolean;
  action?: "sidebar";
  /** Left out of the condensed phone footer (Figma 597:35531). */
  desktopOnly?: boolean;
};

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Selected Work",
    links: [
      { label: "Projects", href: "#" },
      { label: "CRCLE", href: "#", slug: "crcle" },
      { label: "Odicci", href: "#", slug: "odicci" },
      { label: "Hackathons", href: "#", slug: "first-design" },
    ],
  },
  {
    title: "About / CV",
    links: [
      { label: "Experience", href: "#", action: "sidebar" },
      { label: "Philosophy", href: "#", desktopOnly: true },
      { label: "Stack", href: "#", desktopOnly: true },
      { label: "Design Tokens", href: "#", desktopOnly: true },
      { label: "Contact", href: `mailto:${EMAIL}` },
    ],
  },
  {
    title: "Socials",
    links: [
      { label: "LinkedIn", href: "https://www.linkedin.com/", external: true },
      { label: "GitHub", href: "https://github.com/", external: true, desktopOnly: true },
      { label: "Twitter / X", href: "https://x.com/", external: true, desktopOnly: true },
      { label: "ReadCV", href: "https://read.cv/", external: true, desktopOnly: true },
      { label: "Figma", href: "https://www.figma.com/", external: true, desktopOnly: true },
    ],
  },
];

function londonClockLabel(date = new Date()) {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    timeZoneName: "short",
  }).formatToParts(date);
  const tz = parts.find((p) => p.type === "timeZoneName")?.value ?? "BST";

  return `London, UK • ${time.toUpperCase()} ${tz}`;
}

function FooterBrandIntro({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col items-start",
        compact ? "max-w-[min(54vw,210px)] gap-3" : "w-full max-w-[320px] gap-6 max-sm:max-w-none",
      )}
    >
      <div className={cn("flex items-start", compact ? "gap-2.5" : "gap-6")}>
        <img
          src={footerLogo}
          alt=""
          width={compact ? 24 : 33}
          height={compact ? 22 : 30}
          className={cn(
            "mt-0.5 object-contain",
            compact ? "h-[22px] w-[24px]" : "h-[30px] w-[33px]",
          )}
        />
        <p
          className={cn(
            "font-medium leading-none tracking-tight text-black",
            compact
              ? "text-[16px] tracking-normal"
              : "text-[24px] max-sm:leading-[30px] max-sm:tracking-normal",
          )}
        >
          Portfolio.
        </p>
      </div>
      <p
        className={cn(
          compact ? "text-[10px] font-extralight leading-[1.4] text-black" : "text-[14px] leading-[1.5] text-black",
        )}
      >
        Designing fluid digital experiences, interactive prototypes, and design systems for
        high-craft products.
      </p>
      <a
        href={`mailto:${EMAIL}`}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full border border-black bg-[#272727] font-light text-white transition-colors hover:bg-[#3a3a3a]",
          compact
            ? "gap-1.5 px-3 py-1.5 text-[11px]"
            : "px-4 py-2.5 text-[13px] max-sm:self-end",
        )}
      >
        Get in touch
        <img
          src={arrowUpRight}
          alt=""
          width={16}
          height={16}
          className={cn("object-contain brightness-0 invert", compact ? "size-3.5" : "size-4")}
        />
      </a>
    </div>
  );
}

export function Footer({
  onSelectProject,
  onOpenSidebar,
}: {
  onSelectProject?: (slug: string) => void;
  onOpenSidebar?: () => void;
}) {
  const [clock, setClock] = useState(() => londonClockLabel());

  useEffect(() => {
    const tick = () => setClock(londonClockLabel());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer
      className="relative w-full overflow-hidden border border-black bg-[#f3f4f6] px-8 pb-3 pt-16 text-black max-sm:px-8 max-sm:pb-3 max-sm:pt-8"
      data-name="portfolio-footer"
    >
      <div className="relative z-10 flex w-full flex-col gap-12 text-black max-sm:gap-10">
        <div className="flex flex-col gap-12 max-md:gap-6 max-md:pt-4 max-sm:gap-6 max-sm:pt-4 xl:flex-row xl:items-start xl:justify-between">
          {/* Phones — compact brand beside Jenga (Figma 597:35531). */}
          <div className="flex w-full items-end justify-between gap-4 md:hidden">
            <FooterBrandIntro compact />
            <div aria-hidden className="shrink-0 rotate-90 self-end">
              <JengaPattern />
            </div>
          </div>

          {/* BrandStack — tablet/desktop */}
          <div className="hidden w-full max-w-[320px] shrink-0 md:flex max-sm:max-w-none">
            <FooterBrandIntro />
          </div>

          {/* MenuGrid — nav columns + jenga sibling with clear gap */}
          <div className="flex min-w-0 flex-1 flex-col items-start gap-12 max-md:w-full max-md:items-end max-md:gap-0 max-sm:w-full max-sm:gap-0 sm:flex-row xl:max-w-[900px] xl:flex-initial xl:gap-16">
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-8 gap-y-10 max-md:hidden sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-10">
              {COLUMNS.map((col) => (
                <div
                  key={col.title}
                  className="flex w-full max-w-[160px] flex-col gap-4 max-sm:max-w-none max-sm:items-center max-sm:text-center"
                >
                  <p className="text-[12px] font-bold uppercase tracking-wide text-black max-sm:tracking-normal">
                    {col.title}
                  </p>
                  <ul className="flex flex-col gap-3 text-[14px] leading-[1.4] max-sm:items-center">
                    {col.links.map((link) => (
                      <li key={link.label} className={cn(link.desktopOnly && "max-sm:hidden")}>
                        <FooterNavLink
                          link={link}
                          onSelectProject={onSelectProject}
                          onOpenSidebar={onOpenSidebar}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="flex min-w-0 flex-col gap-4 lg:min-w-[220px]">
                <p className="text-[12px] font-bold uppercase tracking-wide text-black max-sm:tracking-normal">
                  Get in touch
                </p>
                <a
                  href={`mailto:${EMAIL}`}
                  className="whitespace-nowrap text-[14px] font-medium text-black underline decoration-solid underline-offset-2 transition-opacity hover:opacity-70"
                >
                  {EMAIL}
                </a>
              </div>
            </div>

            {/* Jenga Pattern — Figma 598:1352 (phones use the row above) */}
            <div
              aria-hidden
              className="mx-auto hidden shrink-0 pb-2 md:mx-0 md:block md:self-end xl:self-start xl:pt-[91px]"
            >
              <JengaPattern />
            </div>
          </div>
        </div>

        <BouncingMascot />

        <div className="relative z-20 flex flex-col gap-3 max-sm:items-center max-sm:gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-black">
            © 2026 Portfolio. All rights reserved.
          </p>
          <p className="text-[11px] text-black">{clock}</p>
        </div>

        <p className="text-center text-[8px] leading-[1.35] text-black">
          Deuteronomy 28:12 — The LORD shall open unto thee his good treasure, the heaven to give
          the rain unto thy land in his season, and to bless all the work of thine hand: and thou
          shalt lend unto many nations, and thou shalt not borrow.
        </p>
      </div>
    </footer>
  );
}

function FooterNavLink({
  link,
  onSelectProject,
  onOpenSidebar,
}: {
  link: FooterLink;
  onSelectProject?: (slug: string) => void;
  onOpenSidebar?: () => void;
}) {
  const className = "text-left text-black transition-colors hover:opacity-70";

  if (link.slug && onSelectProject) {
    return (
      <button type="button" onClick={() => onSelectProject(link.slug!)} className={className}>
        {link.label}
      </button>
    );
  }

  if (link.action === "sidebar" && onOpenSidebar) {
    return (
      <button type="button" onClick={onOpenSidebar} className={className}>
        {link.label}
      </button>
    );
  }

  return (
    <a
      href={link.href}
      {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={className}
      onClick={link.href === "#" ? (e) => e.preventDefault() : undefined}
    >
      {link.label}
    </a>
  );
}

/**
 * Figma Jenga Pattern 598:1352 — side-by-side auto-layout (no stacked overlap):
 * left column (dots + dim over wide), tall strip with center dot on the right.
 */
function JengaPattern() {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "120px" });

  const splay = (x: number, y: number, delay: number) => {
    if (reduceMotion) return {};
    if (!inView) return { animate: { x: 0, y: 0, rotate: 0 }, transition: { duration: 0 } };
    return {
      animate: {
        x: [0, x, 0],
        y: [0, y, 0],
        rotate: [0, x > 0 ? 1.2 : x < 0 ? -1.2 : 0.6, 0],
      },
      transition: {
        duration: 4.8,
        ease: [0.45, 0.05, 0.2, 1] as const,
        repeat: Infinity,
        delay,
      },
    };
  };

  return (
    <div
      ref={ref}
      className="flex h-[155px] w-[153.393px] items-start gap-[1.15px] overflow-visible"
      data-name="Jenga Pattern"
    >
      <div className="flex w-[101.726px] flex-col gap-[1.15px]">
        <div className="flex w-full items-center gap-[1.15px]">
          {/* Dotted cell */}
          <motion.div
            className="jenga-glass flex h-[50.519px] w-[50.289px] shrink-0 items-center justify-center rounded-[6.889px]"
            style={{ ["--outline-delay" as string]: "0s" }}
            {...splay(-4, -4, 0.2)}
          >
            <div
              className="relative z-[1] grid shrink-0 gap-[1.15px]"
              style={{
                gridTemplateColumns: "repeat(3, max-content)",
                gridTemplateRows: "max-content max-content",
              }}
            >
              <span className="size-[3.444px] rounded-[0.574px] bg-white" />
              <span className="size-[3.444px] rounded-[0.574px] bg-white" />
              <span className="size-[3.444px] rounded-[0.574px] bg-white" />
              <span className="col-start-1 size-[3.444px] rounded-[0.574px] bg-white" />
            </div>
          </motion.div>

          {/* Recessed dim cell — centered cross */}
          <motion.div
            className="jenga-glass jenga-glass--dim flex h-[50.519px] w-[50.289px] shrink-0 items-center justify-center rounded-[6.889px]"
            style={{ ["--outline-delay" as string]: "0.7s" }}
            {...splay(4, -3, 0.55)}
          >
            <span aria-hidden className="relative z-[1] block size-[11px]">
              <span className="absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 rounded-full bg-white" />
              <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 rounded-full bg-white" />
            </span>
          </motion.div>
        </div>

        {/* Wide soft cell */}
        <motion.div
          className="jenga-glass jenga-glass--soft h-[50.519px] w-full rounded-[6.889px]"
          style={{ ["--outline-delay" as string]: "1.4s" }}
          {...splay(-3, 4, 0)}
        />
      </div>

      {/* Tall strip with center dot */}
      <motion.div
        className="jenga-glass jenga-glass--base flex h-[155px] w-[50.519px] shrink-0 items-center justify-center rounded-[6.889px]"
        style={{ ["--outline-delay" as string]: "0.35s" }}
        {...splay(5, 0, 0.15)}
      >
        <span className="relative z-[1] size-[2.3px] rounded-full bg-white" />
      </motion.div>
    </div>
  );
}

const MASCOT_W = 56;
const MASCOT_H = 46;
const MASCOT_HOPS = 3;
const MASCOT_HOP_HEIGHT = 16;
const MASCOT_HOP_S = 0.55;
const MASCOT_REST_S = 1.2;

/** Three hops in place, then a rest, repeating. Vertical only. */
function buildMascotPath() {
  const hopsTotal = MASCOT_HOPS * MASCOT_HOP_S;
  const total = hopsTotal + MASCOT_REST_S;
  const y: number[] = [];
  const times: number[] = [];
  const steps = MASCOT_HOPS * 2;
  for (let i = 0; i <= steps; i++) {
    times.push((i / steps) * hopsTotal / total);
    y.push(i % 2 === 1 ? -MASCOT_HOP_HEIGHT : 0);
  }
  times.push(1);
  y.push(0);
  return { y, times, total };
}

const MASCOT_PATH = buildMascotPath();

/** Small mascot that bounces up and down in place. */
function BouncingMascot() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "120px" });
  const reduceMotion = useReducedMotion();
  const running = !reduceMotion && inView;

  return (
    <div ref={ref} className="relative h-[62px] w-full" aria-hidden>
      <motion.div
        data-name="Footer Mascot"
        className="absolute left-0 flex flex-col"
        style={{ top: MASCOT_HOP_HEIGHT, width: MASCOT_W, height: MASCOT_H }}
        initial={{ y: 0 }}
        animate={running ? { y: MASCOT_PATH.y } : { y: 0 }}
        transition={
          running
            ? { duration: MASCOT_PATH.total, times: MASCOT_PATH.times, ease: "easeInOut", repeat: Infinity }
            : { duration: 0 }
        }
      >
        <div className="flex h-[40px] w-full items-center justify-between rounded-[22px] bg-[#272727] px-[15px]">
          <img src="/aerial-assets/figma/eye.svg" alt="" width={9} height={9} className="block size-[9px]" />
          <img src="/aerial-assets/figma/eye.svg" alt="" width={9} height={9} className="block size-[9px]" />
        </div>
        <div className="flex w-[19px] justify-between self-center">
          <span className="block size-[6px] rounded-b-full bg-[#272727]" />
          <span className="block size-[6px] rounded-b-full bg-[#272727]" />
        </div>
      </motion.div>
    </div>
  );
}

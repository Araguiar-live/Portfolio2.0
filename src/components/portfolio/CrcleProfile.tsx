import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import batteryIcon from "@/assets/crcle/battery.svg";
import cellularIcon from "@/assets/crcle/cellular.svg";
import crcleLogo from "@/assets/crcle/crcle-logo.svg";
import locusCloseIcon from "@/assets/crcle/locus/close-x.svg";
import locusPlusIcon from "@/assets/crcle/locus/plus.svg";
import closeAddIcon from "@/assets/crcle/onboarding/close-add.svg";
import cameraIcon from "@/assets/crcle/profile/camera.svg";
import datingCoffeeIcon from "@/assets/crcle/profile/dating-coffee.svg";
import datingGroupWhiteIcon from "@/assets/crcle/profile/dating-group-white.svg";
import datingHeartWhiteIcon from "@/assets/crcle/profile/dating-heart-white.svg";
import datingLinkIcon from "@/assets/crcle/profile/dating-link.svg";
import datingHeartOutlineIcon from "@/assets/crcle/profile/dating-heart-figma.svg";
import datingLoveSeatIcon from "@/assets/crcle/profile/dating-love-seat.svg";
import datingLoveSeatMarkIcon from "@/assets/crcle/profile/dating-love-seat-figma.svg";
import datingSendIcon from "@/assets/crcle/profile/dating-send.svg";
import eduDragHandleIcon from "@/assets/crcle/profile/drag-handle-edu.svg";
import eduGraduationIcon from "@/assets/crcle/profile/edu-graduation.svg";
import eduGraduationLightIcon from "@/assets/crcle/profile/edu-graduation-light.svg";
import eduPlusIcon from "@/assets/crcle/profile/edu-plus.svg";
import eduPlusLightIcon from "@/assets/crcle/profile/edu-plus-light.svg";
import emptyHeartIcon from "@/assets/crcle/profile/empty-heart.svg";
import emptyLocationIcon from "@/assets/crcle/profile/empty-location.svg";
import emptyPlusIcon from "@/assets/crcle/profile/empty-plus.svg";
import emptySchoolIcon from "@/assets/crcle/profile/empty-school.svg";
import emptyWorkIcon from "@/assets/crcle/profile/empty-work.svg";
import eyeWeekIcon from "@/assets/crcle/profile/eye-week.svg";
import graduationIcon from "@/assets/crcle/profile/graduation.svg";
import heartDatingIcon from "@/assets/crcle/profile/heart-dating.svg";
import workLaptopIcon from "@/assets/crcle/profile/work-laptop-figma.svg";
import workLaptopDarkIcon from "@/assets/crcle/profile/work-laptop-dark.svg";
import locationMapImg from "@/assets/crcle/profile/location-map.png";
import kycArrowRightIcon from "@/assets/crcle/kyc/arrow-right.svg";
import kycArrowRight24Icon from "@/assets/crcle/kyc/arrow-right-24.svg";
import kycCloseIcon from "@/assets/crcle/kyc/close.svg";
import kycCrcleWordmark from "@/assets/crcle/kyc/crcle-wordmark.svg";
import kycFourthlineIcon from "@/assets/crcle/kyc/fourthline.svg";
import kycHandleIcon from "@/assets/crcle/kyc/handle.svg";
import kycLicenseIcon from "@/assets/crcle/kyc/license.svg";
import kycNationalIdIcon from "@/assets/crcle/kyc/national-id.svg";
import kycPassportIcon from "@/assets/crcle/kyc/passport.svg";
import kycShieldIcon from "@/assets/crcle/kyc/shield.svg";
import lockFilledIcon from "@/assets/crcle/profile/lock-filled.svg";
import loughboroughCrest from "@/assets/crcle/profile/loughborough-crest.png";
import locationCurrentIcon from "@/assets/crcle/profile/location-current.svg";
import locationDotIcon from "@/assets/crcle/profile/location-dot.svg";
import locationInfoIcon from "@/assets/crcle/profile/location-info.svg";
import locationPinIcon from "@/assets/crcle/profile/location-pin.svg";
import locationRadiusIcon from "@/assets/crcle/profile/location-radius.svg";
import profileMaskGreenIcon from "@/assets/crcle/profile/mask-green.svg";
import profileMaskIcon from "@/assets/crcle/profile/mask.svg";
import masksTheaterIcon from "@/assets/crcle/profile/masks-theater.svg";
import profileMoonCloudIcon from "@/assets/crcle/profile/moon-cloud.svg";
import profilePinIcon from "@/assets/crcle/profile/pin.svg";
import profilePlaneIcon from "@/assets/crcle/profile/plane.svg";
import raindropBadgeIcon from "@/assets/crcle/profile/raindrop-badge.svg";
import relComplicatedIcon from "@/assets/crcle/profile/rel-complicated.svg";
import relFriendsIcon from "@/assets/crcle/profile/rel-friends.svg";
import relInfoIcon from "@/assets/crcle/profile/rel-info.svg";
import relSingleIcon from "@/assets/crcle/profile/rel-single.svg";
import socialBehanceIcon from "@/assets/crcle/profile/social-behance.svg";
import socialDribbbleIcon from "@/assets/crcle/profile/social-dribbble.svg";
import socialInstagramIcon from "@/assets/crcle/profile/social-instagram.svg";
import socialLinkedinIcon from "@/assets/crcle/profile/social-linkedin.svg";
import statsDecoIcon from "@/assets/crcle/profile/stats-deco.svg";
import strengthFillIcon from "@/assets/crcle/profile/strength-fill.svg";
import strengthTrackIcon from "@/assets/crcle/profile/strength-track.svg";
import trashIcon from "@/assets/crcle/profile/trash-muted.svg";
import trendingUpIcon from "@/assets/crcle/profile/trending-up.svg";
import vincentPortrait from "@/assets/crcle/profile/vincent-portrait.png";
import workLogoPreviewIcon from "@/assets/crcle/profile/work-logo-preview.svg";
import editWorkBuildingIcon from "@/assets/crcle/profile/edit-work-building.svg";
import editWorkBuildingLightIcon from "@/assets/crcle/profile/edit-work-building-light.svg";
import editWorkMarkIcon from "@/assets/crcle/profile/edit-work-mark.svg";
import editWorkHandleIcon from "@/assets/crcle/profile/edit-work-handle.svg";
import workMarkIcon from "@/assets/crcle/profile/work-mark.svg";
import shareIcon from "@/assets/crcle/share.svg";
import shareInnerIcon from "@/assets/crcle/share-inner.svg";
import wifiIcon from "@/assets/crcle/wifi.svg";
import { DemoToolbar } from "@/components/portfolio/CrcleDemoToolbar";
import { PhoneDevInspection } from "@/components/portfolio/inspect/PhoneDevInspection";
import { useCaseStudyDevInspect } from "@/components/portfolio/useCaseStudyDevInspect";
import { useCrcleCaseStudyChrome } from "@/components/portfolio/CrcleCaseStudyChrome";
import { CrclePhoneFrame, CrcleThemeToggle } from "@/components/portfolio/CrclePhoneFrame";
import { useCrcleCaseStudyAppearance } from "@/components/portfolio/useCrcleCaseStudyAppearance";
import { useCrclePhoneLight } from "@/lib/crcle-phone-theme";
import { crcleLocalPoint, followCursor } from "@/lib/crcle-demo-point";
import { CrcleMoreButton, CrclePhoneOverlay, CrclePrimaryDock } from "@/components/portfolio/CrcleChrome";
import {
  useCrcleBroadcast,
  type BroadcastState,
} from "@/components/portfolio/crcleBroadcast";

export type { BroadcastState };

/**
 * CRCLE Profile — Figma 851:225640 (dark profile widget grid).
 */

const FONT = "Montserrat, ui-sans-serif, system-ui, sans-serif";
const EASE = [0.22, 1, 0.36, 1] as const;
/** Desktop/laptop: gap-4 (16px). Phone viewports (<768px): 8px via `.crcle-profile-bento-gap` in styles.css. */
const PROFILE_WIDGET_GAP = "gap-4 crcle-profile-bento-gap";

const RELATIONSHIP_OPTIONS = [
  {
    id: "Single & Looking",
    subtitle: "Ask me out",
    widgetSubtitle: "Ask me out",
    icon: "single" as const,
    cardBg: "#ffe6e6",
    iconBg: "#ffb0b0",
    titleClass: "text-[16px]",
    labelColor: "text-[rgba(3,4,38,0.7)]",
    ctaLabel: "Open to DMS",
    ctaIcon: "send" as const,
  },
  {
    id: "In a relationship",
    subtitle: "Happily taken",
    widgetSubtitle: "Happily Taken",
    icon: "relationship" as const,
    cardBg: "#ffb0b0",
    iconBg: "#ffe6e6",
    titleClass: "text-[16px]",
    labelColor: "text-[rgba(3,4,38,0.7)]",
    ctaLabel: "@JasonMercule",
    ctaIcon: "link" as const,
  },
  {
    id: "Just here for friends",
    subtitle: "Feel free to connect",
    widgetSubtitle: "Platonic only",
    icon: "friends" as const,
    cardBg: "#e6eeff",
    iconBg: "#030426",
    titleClass: "text-[16px]",
    labelColor: "text-[rgba(3,4,38,0.4)]",
    ctaLabel: "Say Hello",
    ctaIcon: "send" as const,
  },
  {
    id: "It's complicated",
    subtitle: "Ask me about it",
    widgetSubtitle: "Ask me about it",
    icon: "complicated" as const,
    cardBg: "#defbf9",
    iconBg: "#1ab5ac",
    titleClass: "text-[19px]",
    labelColor: "text-[rgba(3,4,38,0.7)]",
    ctaLabel: "Open to DMS",
    ctaIcon: "send" as const,
  },
] as const;

export type ProfileState = {
  user: {
    name: string;
    handle: string;
    avatarUrl: string;
    views: number;
    connections: number;
    strengthPct: number;
  };
  broadcast: {
    isIncognito: boolean;
    activeState: BroadcastState;
  };
  widgets: {
    education?: { school: string; degree: string; years: string };
    work?: { company: string; role: string; location: string };
    relationship?: string;
    location?: string;
  };
  socials: {
    behance?: string;
    instagram?: string;
    linkedin?: string;
    dribbble?: string;
  };
};

type Overlay =
  | null
  | "mood"
  | "education"
  | "work"
  | "relationship"
  | "location"
  | "socials"
  | "kyc";

const MOODS: {
  id: BroadcastState;
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    id: "open_day",
    label: "Open Day",
    icon: profilePlaneIcon,
    description:
      "Open to spontaneous hangouts, flexible plans, and real-time invites throughout the day.",
  },
  {
    id: "night_owl",
    label: "Night Owl",
    icon: profileMoonCloudIcon,
    description:
      "Active during late hours; down for evening events, night calls, or late-night sessions.",
  },
  {
    id: "in_the_area",
    label: "In The Area",
    icon: profilePinIcon,
    description:
      "Nearby and available to meet up locally for a quick coffee, chat, or walk right now.",
  },
];

const INITIAL: ProfileState = {
  user: {
    name: "Vincent Herbert",
    handle: "@VincentHerbert",
    avatarUrl: vincentPortrait,
    views: 0,
    connections: 220,
    strengthPct: 70,
  },
  broadcast: {
    isIncognito: false,
    activeState: "open_day",
  },
  widgets: {
    education: {
      school: "Loughborough University",
      degree: "Product Design",
      years: "2019 - 2022",
    },
    work: {
      company: "Startup",
      role: "Product Designer",
      location: "Looking for work",
    },
    relationship: "In a relationship",
    location: "Holland Park",
  },
  socials: {
    behance: "vherbert",
    instagram: "vincent",
    linkedin: "vincent",
    dribbble: "vincent",
  },
};

export function CrcleProfile({
  onGoToSignalHome,
  onGoToMessages,
  onGoToRadar,
}: {
  onGoToSignalHome?: () => void;
  onGoToMessages?: () => void;
  onGoToRadar?: () => void;
} = {}) {
  const [broadcastMood, setBroadcastMood] = useCrcleBroadcast();
  const [isLightMode, toggleLight] = useCrclePhoneLight();
  const caseStudyChrome = useCrcleCaseStudyChrome();
  const caseStudyAppearance = useCrcleCaseStudyAppearance(isLightMode);
  const [profile, setProfile] = useState<ProfileState>(() => ({
    ...INITIAL,
    broadcast: { ...INITIAL.broadcast, activeState: broadcastMood },
  }));
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [onboardingOpen, setOnboardingOpen] = useState(!caseStudyChrome);
  const [identityVerified, setIdentityVerified] = useState(false);
  const dismissOnboarding = () => setOnboardingOpen(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const [demoPaused, setDemoPaused] = useState(false);
  const {
    codeOn: devInspection,
    setCodeOn: setDevInspection,
    armDevInspect,
  } = useCaseStudyDevInspect();
  const [demoRun, setDemoRun] = useState(0);
  const [touch, setTouch] = useState<{ x: number; y: number; pressing: boolean } | null>(null);
  const demoGen = useRef(0);
  const demoPausedRef = useRef(false);
  const isLightModeRef = useRef(isLightMode);
  demoPausedRef.current = demoPaused;
  isLightModeRef.current = isLightMode;

  const pauseDemo = () => {
    demoGen.current += 1;
    setDemoPaused(true);
    setTouch(null);
  };

  const selectDesign = () => {
    setDevInspection(false);
    pauseDemo();
  };

  const selectCode = () => {
    armDevInspect();
    pauseDemo();
  };

  const replayDemo = () => {
    setDevInspection(false);
    setOnboardingOpen(!caseStudyChrome);
    setOverlay(null);
    setDemoPaused(false);
    setDemoRun((n) => n + 1);
  };

  useEffect(() => {
    if (demoPaused) return;
    const gen = ++demoGen.current;
    let cancelled = false;
    const alive = () => !cancelled && demoGen.current === gen && !demoPausedRef.current;
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    const find = (selector: string) =>
      screenRef.current?.querySelector<HTMLElement>(selector) ?? null;

    const reveal = (el: HTMLElement) => {
      const scroller = el.closest<HTMLElement>("[data-demo-scroll]");
      if (!scroller) return;
      const er = el.getBoundingClientRect();
      const sr = scroller.getBoundingClientRect();
      if (er.top < sr.top + 12 || er.bottom > sr.bottom - 12) {
        scroller.scrollTop += er.top - sr.top - sr.height / 2 + er.height / 2;
      }
    };

    const pointAt = async (el: HTMLElement) => {
      reveal(el);
      await wait(360);
      if (!alive() || !screenRef.current) return false;
      /* Follow the target while it settles (sheets/chips spring in) before pressing. */
      await followCursor(
        () => (screenRef.current ? crcleLocalPoint(screenRef.current, el) : null),
        560,
        (p) => setTouch({ ...p, pressing: false }),
        alive,
      );
      if (!alive() || !screenRef.current) return false;
      /* Re-measure: the target may have moved (sheet/label settle) since the cursor arrived. */
      setTouch({ ...crcleLocalPoint(screenRef.current, el), pressing: true });
      await wait(170);
      if (!alive()) return false;
      setTouch((current) => (current ? { ...current, pressing: false } : current));
      return true;
    };

    const run = async () => {
      setOnboardingOpen(true);
      setOverlay(null);
      await wait(520);
      while (alive()) {
        const start = find('[data-demo-target="onboarding-done"]');
        if (start && (await pointAt(start)) && alive()) {
          setOnboardingOpen(false);
          await wait(760);
        }
        if (!alive()) return;

        if (isLightModeRef.current) {
          const verify = find('[data-demo-target="verify"]');
          if (verify && verify.offsetWidth > 0 && (await pointAt(verify)) && alive()) {
            setOverlay("kyc");
            await wait(980);
          }
          if (!alive()) return;
          const closeKyc = find('[data-demo-target="kyc-close"]');
          if (closeKyc && (await pointAt(closeKyc)) && alive()) {
            setOverlay(null);
            await wait(640);
          }
          if (!alive()) return;
        }

        const moodBtn = find('[data-demo-target="mood-toggle"]');
        if (moodBtn && (await pointAt(moodBtn)) && alive()) {
          setOverlay("mood");
          await wait(700);
        }
        if (!alive()) return;
        const options = [
          ...(screenRef.current?.querySelectorAll<HTMLElement>('[data-demo-target="mood-option"]') ??
            []),
        ];
        const next = options.find(
          (button) =>
            button.getAttribute("aria-pressed") !== "true" && button.dataset.mood !== "in_the_area",
        );
        if (next && (await pointAt(next)) && alive()) {
          const id = next.dataset.mood as BroadcastState;
          setBroadcastMood(id);
          setProfile((current) => ({
            ...current,
            broadcast: { ...current.broadcast, activeState: id },
          }));
          setOverlay(null);
          await wait(720);
        }
        if (!alive()) return;

        const work = find('[data-demo-target="bento-work"]');
        if (work && (await pointAt(work)) && alive()) {
          setOverlay("work");
          await wait(760);
        }
        if (!alive()) return;

        const close = find('[data-demo-target="sheet-close"]');
        if (close && (await pointAt(close)) && alive()) {
          setOverlay(null);
          await wait(640);
        }
        if (!alive()) return;

        const relationship = find('[data-demo-target="bento-relationship"]');
        if (relationship && (await pointAt(relationship)) && alive()) {
          setOverlay("relationship");
          await wait(760);
        }
        if (!alive()) return;
        const closeRelationship = find('[data-demo-target="sheet-close"]');
        if (closeRelationship && (await pointAt(closeRelationship)) && alive()) {
          setOverlay(null);
          await wait(640);
        }
        if (!alive()) return;

        const education = find('[data-demo-target="bento-education"]');
        if (education && (await pointAt(education)) && alive()) {
          setOverlay("education");
          await wait(760);
        }
        if (!alive()) return;
        const closeEducation = find('[data-demo-target="sheet-close"]');
        if (closeEducation && (await pointAt(closeEducation)) && alive()) {
          setOverlay(null);
          await wait(860);
        }
        const scroller = screenRef.current?.querySelector<HTMLElement>("[data-demo-scroll]");
        if (scroller) scroller.scrollTop = 0;
        await wait(480);
      }
    };

    void run();
    return () => {
      cancelled = true;
      setTouch(null);
    };
  }, [demoPaused, demoRun, setBroadcastMood]);

  useEffect(() => {
    if (!isLightMode && overlay === "kyc") setOverlay(null);
  }, [isLightMode, overlay]);

  useEffect(() => {
    if (!devInspection) return;
    demoGen.current += 1;
    setDemoPaused(true);
    setTouch(null);
  }, [devInspection]);

  const socialCount = Object.values(profile.socials).filter(Boolean).length;

  return (
    <div className="relative mx-auto flex w-fit flex-col items-center">
      <DemoToolbar
        className="mb-3"
        compact
        playing={!demoPaused}
        codeOn={devInspection}
        onPlay={replayDemo}
        onDesign={selectDesign}
        onCode={selectCode}
      />
      <div className="relative">
      <CrclePhoneFrame
        light={isLightMode}
        overlay={caseStudyAppearance.phoneOverlay}
        caseStudyDemoSurface={caseStudyAppearance.caseStudy}
      >
        <div
          ref={screenRef}
          onPointerDownCapture={() => {
            if (demoPausedRef.current) return;
            if (!caseStudyChrome) setDevInspection(false);
            pauseDemo();
          }}
          className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#010211] transition-colors duration-300 [.crcle-phone--light_&]:bg-[var(--crcle-bg)]"
        >
          <div className="relative min-h-0 flex-1">
            {/* Absolute scroll so the dock can sample this layer for backdrop-filter */}
            <div
              data-demo-scroll
              className="absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain px-3 pb-16 pt-[86px]"
            >
              <ProfileMainView
                profile={profile}
                socialCount={socialCount}
                identityVerified={identityVerified}
                onOpenMood={() => setOverlay("mood")}
                onOpenEducation={() => setOverlay("education")}
                onOpenWork={() => setOverlay("work")}
                onOpenRelationship={() => setOverlay("relationship")}
                onOpenLocation={() => setOverlay("location")}
                onOpenSocials={() => setOverlay("socials")}
                onOpenKyc={() => setOverlay("kyc")}
              />
            </div>

            {/* Status + wordmark float over content with a soft fade — no hard cutoff */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
              <div
                data-crcle-case-study-settings-surface
                data-crcle-case-study-settings-trigger
                className="pointer-events-auto bg-gradient-to-b from-[#010211] from-40% via-[#010211]/85 to-transparent pb-8 transition-colors duration-300 [.crcle-phone--light_&]:from-[#f7f6f2] [.crcle-phone--light_&]:via-[#f7f6f2]/85"
              >
                <StatusBar />
                <div className="-mt-[3px] flex justify-center pb-[12px]">
                  <IconImg src={crcleLogo} className="crcle-theme-icon h-[12.61px] w-[36.86px] opacity-65" />
                </div>
              </div>
            </div>

            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[11rem] bg-gradient-to-t from-[#010211] from-[22%] via-[#010211]/88 to-transparent transition-colors duration-300 [.crcle-phone--light_&]:from-[var(--crcle-bg)] [.crcle-phone--light_&]:via-[var(--crcle-bg)]/88"
            />

            <CrclePrimaryDock
              active="profile"
              onProfile={() => {}}
              onMessages={onGoToMessages}
              onRadar={onGoToRadar}
              onSignalHome={onGoToSignalHome}
            />
          </div>

          <AnimatePresence>
            {onboardingOpen ? (
              <ProfileOnboarding onClose={dismissOnboarding} onContinue={dismissOnboarding} />
            ) : null}

            {overlay === "mood" ? (
              <MoodSwitcherModal
                isIncognito={profile.broadcast.isIncognito}
                activeState={profile.broadcast.activeState}
                onToggleIncognito={() =>
                  setProfile((p) => ({
                    ...p,
                    broadcast: { ...p.broadcast, isIncognito: !p.broadcast.isIncognito },
                  }))
                }
                onSelectMood={(id) => {
                  if (profile.broadcast.isIncognito) return;
                  setBroadcastMood(id);
                  setProfile((p) => ({
                    ...p,
                    broadcast: { ...p.broadcast, activeState: id },
                  }));
                  if (id === "in_the_area") {
                    setOverlay(null);
                    onGoToMessages?.();
                  }
                }}
                onClose={() => setOverlay(null)}
              />
            ) : null}

            {overlay === "education" ? (
              <EducationHistorySheet
                education={profile.widgets.education}
                onSave={(education) => {
                  setProfile((p) => ({
                    ...p,
                    widgets: { ...p.widgets, education },
                  }));
                  setOverlay(null);
                }}
                onClose={() => setOverlay(null)}
              />
            ) : null}

            {overlay === "work" ? (
              <WorkEditSheet
                work={profile.widgets.work}
                onSave={(work) => {
                  setProfile((p) => ({
                    ...p,
                    widgets: { ...p.widgets, work },
                  }));
                  setOverlay(null);
                }}
                onClose={() => setOverlay(null)}
              />
            ) : null}

            {overlay === "relationship" ? (
              <RelationshipStatusSheet
                value={profile.widgets.relationship ?? "In a relationship"}
                onSave={(relationship) => {
                  setProfile((p) => ({
                    ...p,
                    widgets: { ...p.widgets, relationship },
                  }));
                  setOverlay(null);
                }}
                onClose={() => setOverlay(null)}
              />
            ) : null}

            {overlay === "location" ? (
              <EditFormSheet
                title="Edit Location"
                fields={[
                  { key: "location", label: "Location", value: profile.widgets.location ?? "" },
                ]}
                onSave={(values) => {
                  setProfile((p) => ({
                    ...p,
                    widgets: { ...p.widgets, location: values.location },
                  }));
                  setOverlay(null);
                }}
                onClose={() => setOverlay(null)}
              />
            ) : null}

            {overlay === "socials" ? (
              <SocialLinksSheet
                socials={profile.socials}
                onSave={(socials) => {
                  setProfile((p) => ({ ...p, socials }));
                  setOverlay(null);
                }}
                onClose={() => setOverlay(null)}
              />
            ) : null}

            {overlay === "kyc" && isLightMode ? (
              <KycVerifySheet
                onOkay={() => {
                  setIdentityVerified(true);
                  setOverlay(null);
                }}
                onClose={() => setOverlay(null)}
              />
            ) : null}
          </AnimatePresence>
          {touch && !demoPaused ? (
            <>
              <span
                aria-hidden
                className="pointer-events-none absolute z-[79] size-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(120,120,120,0.35)] animate-ping"
                style={{ left: touch.x, top: touch.y }}
              />
              <motion.div
                aria-hidden
                className="crcle-touch-glass pointer-events-none absolute z-[80] rounded-full"
                initial={false}
                animate={{
                  left: touch.x - (touch.pressing ? 11 : 14),
                  top: touch.y - (touch.pressing ? 11 : 14),
                  width: touch.pressing ? 22 : 28,
                  height: touch.pressing ? 22 : 28,
                }}
                transition={{ type: "spring", stiffness: 280, damping: 24, mass: 0.6 }}
              />
            </>
          ) : null}
        </div>
      </CrclePhoneFrame>
      {caseStudyAppearance.showThemeToggle ? (
        <CrcleThemeToggle
          light={isLightMode}
          onToggle={toggleLight}
          onOpenAppearance={caseStudyAppearance.openAppearance}
          appearanceTrigger={caseStudyAppearance.appearanceTrigger}
          className={caseStudyAppearance.themeToggleClassName}
        />
      ) : null}
      </div>
      <PhoneDevInspection active={devInspection} screenRef={screenRef} />
    </div>
  );
}

function ProfileOnboarding({
  onClose,
  onContinue,
}: {
  onClose: () => void;
  onContinue: () => void;
}) {
  return (
    <CrclePhoneOverlay
      zClass="z-[55]"
      scrim="onboarding"
      aria-modal="true"
      aria-labelledby="profile-onboarding-title"
    >
      <div className="flex min-h-0 flex-1 flex-col px-3 pb-11 pt-[112px]">
        <div className="flex w-full shrink-0 flex-col items-end gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close onboarding"
            className="crcle-glass-btn relative flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[24px] px-2 py-0.5"
          >
            <div className="dock-glass-lens opacity-40" aria-hidden />
            <IconImg src={closeAddIcon} className="relative z-[1] size-6" />
          </button>

          <div className="crcle-sheet-frost w-full overflow-hidden rounded-[24px] border border-[rgba(255,255,255,0.05)]">
            <div className="border-b border-[rgba(255,255,255,0.05)] px-4 py-4">
              <p
                id="profile-onboarding-title"
                className="text-center text-[18px] font-normal leading-[25px] text-white"
                style={{ fontFamily: FONT }}
              >
                Customise Your Profile
              </p>
            </div>
            <div className="flex flex-col gap-5 p-4">
              <p
                className="text-center text-[15px] font-normal leading-[22.5px] text-[rgba(255,255,255,0.6)]"
                style={{ fontFamily: FONT }}
              >
                Let's personalize your dashboard! Add widgets to make your profile uniquely yours.
              </p>
              <div className="flex h-2 items-center justify-center gap-2">
                <span className="h-2 w-8 shrink-0 rounded-full bg-[#010211]" aria-hidden />
                <span className="size-2 shrink-0 rounded-full bg-[rgba(217,217,222,0.5)]" aria-hidden />
                <span className="size-2 shrink-0 rounded-full bg-[rgba(217,217,222,0.5)]" aria-hidden />
                <span className="size-2 shrink-0 rounded-full bg-[rgba(217,217,222,0.5)]" aria-hidden />
              </div>
            </div>
            <div className="flex gap-2 border-t border-[rgba(230,230,233,0.1)] p-4">
              <button
                type="button"
                onClick={onContinue}
                className="flex h-[49px] flex-1 items-center justify-center rounded-full bg-[rgba(230,230,233,0.6)] text-[15px] font-normal leading-[21px] text-[rgba(0,0,0,0.25)] transition hover:brightness-95"
                style={{ fontFamily: FONT }}
              >
                Skip tutorial
              </button>
              <button
                type="button"
                data-demo-target="onboarding-done"
                data-inspect-id="onboarding-done"
                onClick={onContinue}
                className="flex h-[49px] flex-1 items-center justify-center rounded-full bg-[#010211] text-[15px] font-normal leading-[21px] text-[#b1b1bc] transition hover:brightness-110"
                style={{ fontFamily: FONT }}
              >
                Get Started
              </button>
            </div>
          </div>
        </div>

        <div className="mt-auto flex shrink-0 flex-col items-center gap-[18px] pt-10">
          <p
            className="w-full text-center text-[14px] font-medium leading-[21px] text-[rgba(247,246,242,0.5)]"
            style={{ fontFamily: FONT }}
          >
            Profile configurations
          </p>
          <button
            type="button"
            onClick={onContinue}
            className="flex w-[91px] flex-col items-center gap-[5px] rounded-xl transition hover:bg-white/5"
          >
            <IconImg src={crcleLogo} className="h-[17px] w-[49px]" />
            <span
              className="w-full text-center text-[11px] leading-[1.1] tracking-[-0.2px] text-[rgba(247,246,242,0.4)]"
              style={{ fontFamily: FONT }}
            >
              Verified Social
            </span>
          </button>
        </div>
      </div>
    </CrclePhoneOverlay>
  );
}

const KYC_DOCUMENTS = [
  { id: "passport", label: "Passport", icon: kycPassportIcon, chevron: true },
  { id: "license", label: "Driver’s License", icon: kycLicenseIcon, chevron: false },
  { id: "national", label: "National Identity Card", icon: kycNationalIdIcon, chevron: false },
] as const;

/** Untitled 12:15612 / CRCLE 355:305165 — KYC verify identity drawer. */
function KycVerifySheet({
  onOkay,
  onClose,
}: {
  onOkay: () => void;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState<(typeof KYC_DOCUMENTS)[number]["id"]>("license");

  return (
    <CrclePhoneOverlay
      scrim="sheet"
      contentClassName="justify-end"
      aria-label="Verify your identity"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative flex h-[67%] max-h-[641px] w-full flex-col overflow-hidden rounded-t-[16px] rounded-b-[53px] border border-[rgba(2,3,29,0.1)] border-b-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden className="crcle-sheet-frost--kyc absolute inset-0 rounded-[inherit]" />

        <div className="relative z-[1] flex shrink-0 items-start gap-[25px] border border-[rgba(2,3,29,0.1)] border-b-0 bg-[#f7f6f2] px-3 pb-3 pt-4">
          <img
            alt=""
            src={kycHandleIcon}
            className="pointer-events-none absolute left-1/2 top-[5px] h-[3px] w-[56.5px] -translate-x-1/2 max-w-none"
            draggable={false}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
            <p
              id="kyc-verify-title"
              className="w-full text-[16px] font-medium leading-none text-[#02031d]"
              style={{ fontFamily: FONT }}
            >
              Verify your identity
            </p>
            <p
              className="w-full text-[14px] font-normal leading-none tracking-[-0.15px] text-[#02031d]"
              style={{ fontFamily: FONT }}
            >
              Exclusive access for verified members
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            data-demo-target="kyc-close"
            onClick={onClose}
            className="flex shrink-0 items-center justify-center rounded-full bg-[rgba(2,3,29,0.05)] p-1"
          >
            <img alt="" src={kycCloseIcon} className="size-4 max-w-none" draggable={false} />
          </button>
        </div>

        <div className="relative z-[1] flex min-h-0 flex-1 flex-col items-center justify-between border-t border-[rgba(2,3,29,0.1)] px-3 py-4">
          <img
            alt=""
            src={kycShieldIcon}
            className="size-9 max-w-none object-contain"
            draggable={false}
          />

          <div className="flex w-full flex-col gap-2 rounded-xl bg-[rgba(2,3,29,0.15)] p-3">
            <p className="w-full text-[16px] font-normal leading-[1.4]" style={{ fontFamily: FONT }}>
              <span className="text-[#02031d]">Citizenship:</span>
              <span className="text-[#99a1af]"> United Kingdom</span>
            </p>
            <button
              type="button"
              className="flex w-full items-center gap-2"
            >
              <span
                className="min-w-0 flex-1 text-left text-[16px] font-medium leading-[1.4] text-[#02031d]"
                style={{ fontFamily: FONT }}
              >
                Change citizenship
              </span>
              <img
                alt=""
                src={kycArrowRightIcon}
                className="size-3 max-w-none object-contain"
                draggable={false}
              />
            </button>
          </div>

          <div className="flex w-full flex-col gap-9">
            <p
              className="w-full text-center text-[13px] font-normal leading-[1.4] text-[#02031d]"
              style={{ fontFamily: FONT }}
            >
              Select the document you want to use for verification.
            </p>
            <div className="flex w-full flex-col gap-1">
              <p
                className="w-full text-[11px] font-normal leading-[1.4] text-[rgba(2,3,29,0.4)]"
                style={{ fontFamily: FONT }}
              >
                CHOOSE YOUR ID
              </p>
              <div className="flex w-full flex-col gap-2">
                {KYC_DOCUMENTS.map((doc) => {
                  const selected = selectedId === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedId(doc.id)}
                      className={`flex w-full items-center justify-center gap-2.5 rounded-lg p-2.5 text-left ${
                        selected
                          ? "border border-[rgba(2,3,29,0.1)] bg-[#f7f6f2]"
                          : "border border-[rgba(2,3,29,0.2)] bg-transparent"
                      }`}
                    >
                      <img
                        alt=""
                        src={doc.icon}
                        className="size-6 max-w-none object-contain"
                        draggable={false}
                      />
                      <span
                        className="min-w-0 flex-1 text-[13px] font-normal leading-[1.4] text-[#02031d]"
                        style={{ fontFamily: FONT }}
                      >
                        {doc.label}
                      </span>
                      {doc.chevron ? (
                        <ChevronDown className="size-4 shrink-0 text-[#02031d]" strokeWidth={1.5} />
                      ) : null}
                      <img
                        alt=""
                        src={kycArrowRight24Icon}
                        className="size-6 max-w-none object-contain"
                        draggable={false}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <img
              alt="Fourthline"
              src={kycFourthlineIcon}
              className="h-[15px] w-[102px] max-w-none object-contain"
              draggable={false}
            />
            <span
              className="text-[8px] font-normal leading-[1.4] text-[#02031d]"
              style={{ fontFamily: FONT }}
            >
              X
            </span>
            <img
              alt="crcle"
              src={kycCrcleWordmark}
              className="h-[13px] w-[38px] max-w-none object-contain"
              draggable={false}
            />
          </div>

          <div className="flex w-full flex-col items-center gap-4">
            <p
              className="w-full text-center text-[9px] font-normal leading-[1.1] tracking-[-0.15px] text-[rgba(2,3,29,0.4)]"
              style={{ fontFamily: FONT }}
            >
              Your data is encrypted and used only to identify verification
            </p>
            <button
              type="button"
              onClick={onOkay}
              className="flex items-center justify-center rounded-full bg-[#02031d] px-9 py-3"
            >
              <span
                className="whitespace-nowrap text-[16px] font-medium leading-[1.2] tracking-[-0.44px] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                Start Verification
              </span>
            </button>
          </div>
        </div>
      </div>
    </CrclePhoneOverlay>
  );
}

function ProfileMainView({
  profile,
  socialCount,
  identityVerified,
  onOpenMood,
  onOpenEducation,
  onOpenWork,
  onOpenRelationship,
  onOpenLocation,
  onOpenSocials,
  onOpenKyc,
}: {
  profile: ProfileState;
  socialCount: number;
  identityVerified: boolean;
  onOpenMood: () => void;
  onOpenEducation: () => void;
  onOpenWork: () => void;
  onOpenRelationship: () => void;
  onOpenLocation: () => void;
  onOpenSocials: () => void;
  onOpenKyc: () => void;
}) {
  const { user, widgets } = profile;
  const isIncognito = profile.broadcast.isIncognito;
  const activeMood =
    MOODS.find((m) => m.id === profile.broadcast.activeState) ?? MOODS[0];
  const moodChipIcon = isIncognito ? profileMaskGreenIcon : activeMood.icon;
  const moodChipLabel = isIncognito ? "Incognito Mode" : activeMood.label;
  const [locationEnabled, setLocationEnabled] = useState(true);
  const lookingForWork = widgets.work?.location?.toLowerCase().includes("looking") ?? false;
  const relationshipMeta =
    RELATIONSHIP_OPTIONS.find((o) => o.id === widgets.relationship) ?? RELATIONSHIP_OPTIONS[1];
  const showLocationDetails = !isIncognito || locationEnabled;
  const frostMap = isIncognito && !locationEnabled;
  const hasEducation = Boolean(widgets.education?.school);
  const hasWork = Boolean(widgets.work?.role);
  const hasRelationship = Boolean(widgets.relationship);
  const hasLocation = Boolean(widgets.location);
  const isEmptyWidgets = !hasEducation && !hasWork && !hasRelationship && !hasLocation;

  return (
    <div className="mt-2 flex flex-col gap-4 pb-4">
      {/* Identity — Figma 851:225654 / Untitled 12:10596 */}
      <div className="flex w-full items-end justify-between gap-2 px-0">
        <div className="flex min-w-0 flex-col items-start justify-center">
          <div className="flex items-center gap-2">
            <p className="text-[16px] leading-[1.4] text-[#f7f6f2] [.crcle-phone--light_&]:text-black" style={{ fontFamily: FONT }}>
              {user.name}
            </p>
            {identityVerified ? (
              <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[36px] bg-[#f7f6f2] p-1">
                <img
                  alt=""
                  src={raindropBadgeIcon}
                  className="h-[11px] w-2.5 object-contain"
                  draggable={false}
                />
              </span>
            ) : (
              <button
                type="button"
                data-demo-target="verify"
                onClick={onOpenKyc}
                className="hidden h-[22px] shrink-0 items-center rounded-[36px] border border-[rgba(2,4,38,0.28)] px-2.5 text-[11px] leading-[1.4] text-[#030426] transition hover:bg-[rgba(2,4,38,0.06)] [.crcle-phone--light_&]:flex"
                style={{ fontFamily: FONT }}
              >
                Verify
              </button>
            )}
          </div>
          <p className="text-[11px] leading-[1.4] text-[#b1b1bc]" style={{ fontFamily: FONT }}>
            {user.handle}
          </p>
        </div>
        <CrcleMoreButton />
      </div>

      {/* Signal Live + mood — Figma 851:225665 */}
      <div className="flex items-start justify-center gap-2 px-0.5">
        <button
          type="button"
          onClick={onOpenMood}
          className="crcle-signal-live-gloss flex items-center gap-1.5 self-stretch rounded-[24px] px-4 py-2"
        >
          <span className="relative flex size-2 items-center justify-center">
            <span
              aria-hidden
              className="absolute inset-0 animate-ping rounded-full bg-[#22c55e]/70"
            />
            <span className="relative size-1 rounded-full bg-[#22c55e] shadow-[0_0_6px_rgba(34,197,94,0.85)]" />
          </span>
          <span className="text-[11px] leading-[1.4] text-[#22c55e]" style={{ fontFamily: FONT }}>
            Signal Live
          </span>
        </button>
        <button
          type="button"
          data-demo-target="mood-toggle"
          data-inspect-id="mood-toggle"
          onClick={onOpenMood}
          aria-label={`Broadcast mood: ${moodChipLabel}`}
          className="relative flex items-center justify-center gap-1 self-stretch overflow-hidden rounded-[36px] border border-[rgba(2,4,38,0.28)] bg-[rgba(247,246,242,0.2)] py-1 pl-2 pr-1"
        >
          {isIncognito ? (
            <IconImg src={moodChipIcon} className="relative z-[1] h-[20.4px] w-[20.4px]" />
          ) : (
            <span
              aria-hidden
              className="crcle-mood-chip-icon relative z-[1] block h-[20.4px] w-[20.4px]"
              style={{
                WebkitMaskImage: `url("${moodChipIcon}")`,
                maskImage: `url("${moodChipIcon}")`,
              }}
            />
          )}
          <ChevronDown className="relative z-[1] size-5 text-white/50 [.crcle-phone--light_&]:text-[rgba(2,3,29,0.45)]" strokeWidth={1.5} />
        </button>
      </div>

      <div className={`flex flex-col ${PROFILE_WIDGET_GAP}`}>
      {/* Top row: portrait + stats — Figma 851:225673 */}
      <div className={`mx-auto grid h-[255px] w-full grid-cols-2 ${PROFILE_WIDGET_GAP} [.crcle-phone--light_&]:h-[251px]`}>
        <div className="relative min-w-0 flex-1 overflow-hidden rounded-[24px]">
          <img
            alt=""
            src={user.avatarUrl}
            className="absolute inset-0 size-full object-cover object-[center_35%]"
            draggable={false}
          />
          <div className="absolute right-0 top-0 flex items-start justify-end rounded-bl-[24px] rounded-tr-[24px] bg-white/20 p-3 backdrop-blur-[2px]">
            <img alt="" src={cameraIcon} className="size-3.5 object-contain" draggable={false} />
          </div>
        </div>

        <div className="relative flex min-h-0 min-w-0 flex-col gap-3 overflow-hidden rounded-2xl bg-[#1e2939] p-3 [.crcle-phone--light_&]:gap-2 [.crcle-phone--light_&]:bg-[#f7f6f2] [.crcle-phone--light_&]:p-2">
          <img
            alt=""
            src={statsDecoIcon}
            className="pointer-events-none absolute -left-2 -top-2 h-[270px] w-[225px] max-w-none opacity-90"
            draggable={false}
          />
          <div className="relative z-[1] flex min-h-0 flex-1 flex-col gap-1">
            <div className="flex h-[16.5px] items-center gap-1.5">
              <img alt="" src={eyeWeekIcon} className="size-3.5 object-contain [.crcle-phone--light_&]:brightness-0" draggable={false} />
              <span className="text-[11px] leading-[16.5px] text-[#f7f6f2] [.crcle-phone--light_&]:text-[#030426]" style={{ fontFamily: FONT }}>
                This week
              </span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-xl bg-[rgba(247,246,242,0.2)] p-2">
              <div>
                <p
                  className="text-[24px] font-medium leading-[25px] text-[#f7f6f2] [.crcle-phone--light_&]:text-[#030426]"
                  style={{ fontFamily: FONT }}
                >
                  {user.views}
                </p>
                <p
                  className="text-[13px] font-light leading-[1.4] text-[#f7f6f2] [.crcle-phone--light_&]:text-[#030426]"
                  style={{ fontFamily: FONT }}
                >
                  Profile views
                </p>
              </div>
              <div>
                <p className="text-[19px] leading-[1.4] text-[#f7f6f2] [.crcle-phone--light_&]:text-[#030426]" style={{ fontFamily: FONT }}>
                  {user.connections}
                </p>
                <p
                  className="text-[13px] font-light leading-[1.4] text-[#f7f6f2] [.crcle-phone--light_&]:text-[#030426]"
                  style={{ fontFamily: FONT }}
                >
                  connections
                </p>
              </div>
              <div className="flex items-center gap-1">
                <img alt="" src={trendingUpIcon} className="size-3.5 object-contain [.crcle-phone--light_&]:brightness-0" draggable={false} />
                <span
                  className="text-[11px] font-light leading-[1.4] text-[#f7f6f2] [.crcle-phone--light_&]:text-[#030426]"
                  style={{ fontFamily: FONT }}
                >
                  +5 this week
                </span>
              </div>
            </div>
          </div>
          <div className="relative z-[1] flex flex-col gap-2">
            <div className="flex items-start justify-between text-[11px] text-[#f7f6f2] [.crcle-phone--light_&]:text-black">
              <div style={{ fontFamily: FONT }}>
                <p className="leading-[1.2]">PROFILE STRENGTH</p>
                <p className="font-medium leading-[1.2]">Intermediate</p>
              </div>
              <p className="font-light leading-[1.2] [.crcle-phone--light_&]:text-[#030426]" style={{ fontFamily: FONT }}>
                {user.strengthPct}%
              </p>
            </div>
            <div className="relative h-[4px] w-full px-0.5">
              <img
                alt=""
                src={strengthTrackIcon}
                className="absolute inset-x-0.5 top-1/2 h-1 w-[calc(100%-4px)] -translate-y-1/2 object-fill [.crcle-phone--light_&]:brightness-0 [.crcle-phone--light_&]:opacity-25"
                draggable={false}
              />
              <img
                alt=""
                src={strengthFillIcon}
                className="absolute left-0.5 top-1/2 h-1 -translate-y-1/2 object-fill [.crcle-phone--light_&]:brightness-0"
                style={{ width: `${user.strengthPct}%` }}
                draggable={false}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Widget grid — empty Figma 853:225874 / filled 851:225717 */}
      <div className="relative mx-auto w-full">
        {isEmptyWidgets ? (
          <div className={`flex flex-col ${PROFILE_WIDGET_GAP}`}>
            <div className={`grid h-[184px] w-full grid-cols-2 ${PROFILE_WIDGET_GAP}`}>
              <EmptyWidgetCard
                icon={emptySchoolIcon}
                title="School"
                subtitle="Add your education"
                tip="Share where you studied to connect with alumni and classmates"
                onClick={onOpenEducation}
              />
              <EmptyWidgetCard
                icon={emptyWorkIcon}
                title="Work"
                subtitle="Where do you work?"
                tip="Add your current role to find colleagues and build your network"
                onClick={onOpenWork}
              />
            </div>
            <div className={`grid h-[184px] w-full grid-cols-2 ${PROFILE_WIDGET_GAP}`}>
              <EmptyWidgetCard
                icon={emptyHeartIcon}
                title="Relationship"
                subtitle="What’s your situation?"
                tip="Let others know if you are single, taken, or looking to avoid mixed signals."
                onClick={onOpenRelationship}
                padY="comfortable"
              />
              <EmptyWidgetCard
                icon={emptyLocationIcon}
                title="Location"
                tip="Where are you based? Share your city to connect with people in your area."
                onClick={onOpenLocation}
              />
            </div>
          </div>
        ) : (
          <div className={`flex flex-col ${PROFILE_WIDGET_GAP}`}>
            {/* Location + Work */}
            <div className={`grid grid-cols-2 items-stretch ${PROFILE_WIDGET_GAP}`}>
              <button
                type="button"
                onClick={onOpenLocation}
                className="relative flex h-[181px] min-w-0 flex-col items-center justify-center overflow-hidden rounded-2xl p-2 text-left"
              >
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl">
                  <img
                    alt=""
                    src={locationMapImg}
                    className="absolute inset-0 size-full rounded-2xl object-cover"
                    draggable={false}
                  />
                  <span className="absolute inset-0 rounded-2xl bg-[rgba(2,4,38,0.1)]" />
                </span>
                <span className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-between">
                  <span className="flex w-full items-center justify-between rounded-[24px] bg-[rgba(255,255,255,0.05)] py-1 pl-2 pr-1 backdrop-blur-[4px]">
                    <img
                      alt=""
                      src={locationCurrentIcon}
                      width={16}
                      height={16}
                      className="block shrink-0"
                      draggable={false}
                    />
                    <span
                      className="text-[13px] font-normal leading-[1.1] text-[#030426]"
                      style={{ fontFamily: FONT }}
                    >
                      Location
                    </span>
                    <img
                      alt=""
                      src={locationInfoIcon}
                      width={15}
                      height={15}
                      className="block shrink-0"
                      draggable={false}
                    />
                  </span>
                  {showLocationDetails ? (
                    <img
                      alt=""
                      src={locationRadiusIcon}
                      width={88}
                      height={88}
                      className="block shrink-0"
                      draggable={false}
                    />
                  ) : (
                    <span className="size-[88px] shrink-0" />
                  )}
                  <span
                    className="flex w-full items-center justify-between rounded-[24px] py-1 pl-2 pr-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      className="text-[11px] font-normal leading-[1.4] text-[#030426]"
                      style={{ fontFamily: FONT }}
                    >
                      Shared location
                    </span>
                    <span
                      role="switch"
                      aria-checked={locationEnabled}
                      aria-label="Shared location"
                      onClick={() => setLocationEnabled((v) => !v)}
                      className={`flex w-6 items-center rounded-[24px] p-0.5 ${
                        locationEnabled ? "justify-end bg-[#0fc950]" : "justify-start bg-[rgba(2,4,38,0.25)]"
                      }`}
                    >
                      <span className="size-2 rounded-[4px] bg-[#fefefe]" />
                    </span>
                  </span>
                  {showLocationDetails ? (
                    <span className="absolute left-[56px] top-[74px] flex flex-col items-start gap-1">
                      <span className="flex items-center gap-1 rounded-bl-[4px] rounded-br-[24px] rounded-tl-[12px] rounded-tr-[24px] bg-[#05f] py-0.5 pl-1.5 pr-2">
                        <img
                          alt=""
                          src={locationDotIcon}
                          width={2}
                          height={2}
                          className="block shrink-0"
                          draggable={false}
                        />
                        <span
                          className="text-[11px] font-normal leading-[1.4] text-[#fefefe]"
                          style={{ fontFamily: FONT }}
                        >
                          {widgets.location ?? "Holland Park"}
                        </span>
                      </span>
                      <img
                        alt=""
                        src={locationPinIcon}
                        width={10}
                        height={10}
                        className="block shrink-0"
                        draggable={false}
                      />
                    </span>
                  ) : null}
                </span>
                {frostMap ? (
                  <div className="absolute inset-0 z-[1] flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-[rgba(255,255,255,0.1)] px-[35px] backdrop-blur-[4px]">
                    <div className="flex w-[110px] flex-col items-center justify-center gap-[7px]">
                      <span className="relative size-6 shrink-0 overflow-clip">
                        <span className="absolute inset-[8.33%_16.67%]">
                          <img
                            alt=""
                            src={lockFilledIcon}
                            className="block size-full max-w-none"
                            draggable={false}
                          />
                        </span>
                      </span>
                      <p
                        className="w-full text-center text-[11px] font-light leading-[1.4] text-[#030426]"
                        style={{ fontFamily: FONT }}
                      >
                        Shared Location is turned off
                      </p>
                    </div>
                  </div>
                ) : null}
              </button>

              {hasWork ? (
                <button
                  type="button"
                  data-demo-target="bento-work"
                  data-inspect-id="bento-work"
                  onClick={onOpenWork}
                  className="flex min-w-0 flex-col items-center gap-2 rounded-[20px] border border-[rgba(0,0,0,0.25)] bg-[rgba(254,254,254,0.3)] p-[9px] text-left shadow-[0px_4px_4px_0px_rgba(0,0,0,0.05)] [.crcle-phone--light_&]:bg-[rgba(77,78,88,0.2)]"
                >
                  <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-between">
                    <div className="flex h-[18px] w-full items-center gap-1">
                      <img
                        alt=""
                        src={workLaptopDarkIcon}
                        width={16}
                        height={16}
                        className="block shrink-0 [.crcle-phone--light_&]:hidden"
                        draggable={false}
                      />
                      <img
                        alt=""
                        src={workLaptopIcon}
                        width={16}
                        height={16}
                        className="hidden shrink-0 [.crcle-phone--light_&]:block"
                        draggable={false}
                      />
                      <span
                        className="text-[12px] font-normal leading-[18px] text-[rgba(247,246,242,0.6)] [.crcle-phone--light_&]:text-[#86868e]"
                        style={{ fontFamily: FONT }}
                      >
                        Work
                      </span>
                    </div>
                    <img
                      alt=""
                      src={workMarkIcon}
                      width={48}
                      height={48}
                      className="block shrink-0"
                      draggable={false}
                    />
                    <div className="text-center">
                      <p
                        className="text-[14px] font-normal leading-[21px] text-[#f7f6f2] [.crcle-phone--light_&]:text-[#020426]"
                        style={{ fontFamily: FONT }}
                      >
                        {widgets.work?.role ?? "Add role"}
                      </p>
                      <p
                        className="text-[12px] font-light leading-[18px] text-[rgba(222,221,218,0.6)] [.crcle-phone--light_&]:text-[#6b7280]"
                        style={{ fontFamily: FONT }}
                      >
                        {widgets.work?.company ?? "Company"}
                      </p>
                    </div>
                  </div>
                  <div className="flex w-full items-center justify-between rounded-[24px] bg-[#deddda] py-1 pl-2 pr-1.5 [.crcle-phone--light_&]:bg-[#f7f6f2]">
                    <span
                      className="text-[11px] font-normal leading-[1.4] text-[#02031d]"
                      style={{ fontFamily: FONT }}
                    >
                      Looking for work
                    </span>
                    <span
                      className={`flex w-6 items-center rounded-[24px] bg-[rgba(2,3,29,0.4)] p-0.5 ${
                        lookingForWork ? "justify-end" : "justify-start"
                      }`}
                    >
                      <span className="size-2 rounded-[4px] bg-[#fdfcfb]" />
                    </span>
                  </div>
                </button>
              ) : (
                <EmptyWidgetCard
                  icon={emptyWorkIcon}
                  title="Work"
                  subtitle="Where do you work?"
                  tip="Add your current role to find colleagues and build your network"
                  onClick={onOpenWork}
                />
              )}
            </div>

            {/* Dating + Education */}
            <div className={`grid grid-cols-2 items-start ${PROFILE_WIDGET_GAP}`}>
              {hasRelationship ? (
                <DatingWidget option={relationshipMeta} onOpen={onOpenRelationship} />
              ) : (
                <EmptyWidgetCard
                  icon={emptyHeartIcon}
                  title="Relationship"
                  subtitle="What’s your situation?"
                  tip="Let others know if you are single, taken, or looking to avoid mixed signals."
                  onClick={onOpenRelationship}
                />
              )}

              {hasEducation ? (
                <button
                  type="button"
                  data-demo-target="bento-education"
                  onClick={onOpenEducation}
                  className="flex min-w-0 flex-col rounded-[20px] border border-[rgba(247,246,242,0.4)] bg-gradient-to-b from-[rgba(1,2,17,0.6)] to-[rgba(170,194,240,0.6)] p-[9px] text-left shadow-[0_4px_4px_rgba(0,0,0,0.25)] [.crcle-phone--light_&]:border-[#f7f6f2] [.crcle-phone--light_&]:from-[rgba(0,85,255,0.3)] [.crcle-phone--light_&]:to-[rgba(170,194,240,0.3)] [.crcle-phone--light_&]:shadow-none"
                >
                  <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-[#f7f6f2] p-2">
                    <div className="flex w-full items-center gap-1">
                      <img
                        alt=""
                        src={graduationIcon}
                        className="size-4 object-contain"
                        draggable={false}
                      />
                      <span
                        className="text-[12px] leading-[18px] text-[#6b7280]"
                        style={{ fontFamily: FONT }}
                      >
                        Education
                      </span>
                    </div>
                    <div className="flex w-full flex-col items-center gap-2.5">
                      <img
                        alt=""
                        src={loughboroughCrest}
                        className="size-[52px] object-contain"
                        draggable={false}
                      />
                      <div className="w-full text-center">
                        <p
                          className="text-[14px] leading-[21px] text-[#020426]"
                          style={{ fontFamily: FONT }}
                        >
                          {widgets.education?.school ?? "Add school"}
                        </p>
                        <p
                          className="text-[12px] font-light leading-[18px] text-[#6b7280]"
                          style={{ fontFamily: FONT }}
                        >
                          {widgets.education?.years ?? ""}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              ) : (
                <EmptyWidgetCard
                  icon={emptySchoolIcon}
                  title="School"
                  subtitle="Add your education"
                  tip="Share where you studied to connect with alumni and classmates"
                  onClick={onOpenEducation}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Social links — Figma 851:225812 */}
      <button
        type="button"
        onClick={onOpenSocials}
        className="mx-auto flex w-full flex-col gap-2 rounded-[24px] border border-[rgba(247,246,242,0.2)] bg-[rgba(247,246,242,0.05)] p-2 text-left [.crcle-phone--light_&]:border-transparent [.crcle-phone--light_&]:bg-[#020217]"
      >
        <div className="flex w-full items-start justify-between">
          <div className="flex items-center gap-1 pl-1 pt-0.5">
            <span className="relative size-3 overflow-hidden">
              <img alt="" src={shareIcon} className="absolute inset-0 size-full" draggable={false} />
              <span className="absolute inset-[8.33%_12.5%_8.67%_12.5%]">
                <img alt="" src={shareInnerIcon} className="absolute inset-0 size-full" draggable={false} />
              </span>
            </span>
            <span className="text-[13px] leading-[1.4] text-[#fefefe]" style={{ fontFamily: FONT }}>
              Social links
            </span>
          </div>
          <span
            className="rounded-[40px] bg-white/20 px-2 py-1 text-[13px] leading-[1.4] text-[#e6e6e9]"
            style={{ fontFamily: FONT }}
          >
            {String(Math.max(socialCount, 5)).padStart(2, "0")} Active Links
          </span>
        </div>
        <div className="flex items-center gap-3">
          <img alt="" src={socialBehanceIcon} className="size-9 object-contain" draggable={false} />
          <img alt="" src={socialInstagramIcon} className="size-9 object-contain" draggable={false} />
          <img alt="" src={socialLinkedinIcon} className="size-9 object-contain" draggable={false} />
          <img alt="" src={socialDribbbleIcon} className="size-9 object-contain" draggable={false} />
        </div>
      </button>

      {/* Add widget — Figma 851:225829 */}
      <button
        type="button"
        className="relative mx-auto flex w-full items-center justify-center rounded-[24px] border border-[#f7f6f2] p-3 [.crcle-phone--light_&]:border-[#030426] [.crcle-phone--light_&]:bg-[#fefefe]"
      >
        <span className="absolute left-[7px] top-1/2 flex -translate-y-1/2 items-center justify-center rounded-[36px] bg-[rgba(247,246,242,0.4)] px-3 py-1 [.crcle-phone--light_&]:bg-[#030426]">
          <img alt="" src={locusPlusIcon} className="size-4 object-contain" draggable={false} />
        </span>
        <span className="w-full text-center text-[13px] leading-[1.4] text-[#f7f6f2] [.crcle-phone--light_&]:text-[#030422]" style={{ fontFamily: FONT }}>
          Add widget
        </span>
      </button>
      </div>
    </div>
  );
}

/* ——— Mood Switcher (Figma 853:225874 / 949:29968 — full-screen floating dock) ——— */

function MoodSwitcherModal({
  isIncognito,
  activeState,
  onToggleIncognito,
  onSelectMood,
  onClose,
}: {
  isIncognito: boolean;
  activeState: BroadcastState;
  onToggleIncognito: () => void;
  onSelectMood: (id: BroadcastState) => void;
  onClose: () => void;
}) {
  const [hoveredMood, setHoveredMood] = useState<BroadcastState | null>(null);
  const activeMood = MOODS.find((m) => m.id === activeState) ?? MOODS[0];

  return (
    <CrclePhoneOverlay
      scrim="dense"
      aria-label="Mood Switch"
      onClick={onClose}
    >
      <div
        className="relative flex min-h-0 flex-1 flex-col px-[26px] pb-8 pt-[38px]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-5 top-5 z-10 flex size-8 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm transition hover:bg-white/15"
        >
          <img alt="" src={locusCloseIcon} className="size-[14px] object-contain opacity-70" draggable={false} />
        </button>

        {/* Title + Incognito */}
        <div className="mt-6 flex flex-col items-center gap-[42px]">
          <div className="mt-4 flex flex-col items-center gap-2">
            <IconImg src={masksTheaterIcon} className="size-5" />
            <p
              className="text-center text-[19px] font-normal leading-[1.4] text-[#f7f6f2]"
              style={{ fontFamily: FONT }}
            >
              Mood Switch
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleIncognito}
            className="flex items-center gap-2 rounded-[24px] bg-[rgba(255,255,255,0.2)] px-3 py-1.5 backdrop-blur-[6px] transition hover:bg-[rgba(255,255,255,0.26)]"
          >
            <IconImg src={profileMaskIcon} className="size-6" />
            <span className="text-[11px] leading-[1.4] text-[#f7f6f2]" style={{ fontFamily: FONT }}>
              Incognito Mode
            </span>
            <span
              className={`relative flex h-4 w-8 items-center rounded-full p-0.5 transition ${
                isIncognito ? "bg-[#0fc950]" : "bg-white/25"
              }`}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 520, damping: 32 }}
                className={`size-3 rounded-full bg-[#fefefe] ${isIncognito ? "ml-auto" : ""}`}
              />
            </span>
          </button>
        </div>

        {/* Center hero — Figma 949:30008 / 949:30006 (Untitled 21:10179) */}
        <div className="relative min-h-0 flex-1" aria-hidden />
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-[1] h-full transition ${
            isIncognito ? "opacity-35" : "opacity-100"
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMood.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE }}
              className="absolute inset-0"
            >
              <div className="absolute left-1/2 top-[527px] size-6 -translate-x-1/2">
                <IconImg src={activeMood.icon} className="size-6" />
              </div>
              <p
                className="absolute left-1/2 top-[564px] w-[360px] -translate-x-1/2 text-center text-[16px] font-normal leading-[1.4] text-[rgba(247,246,242,0.6)]"
                style={{ fontFamily: FONT }}
              >
                {activeMood.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right floating mood dock — Figma 949:29977 / Untitled 21:10332 */}
        <div
          className={`pointer-events-none absolute right-3 top-[282px] z-[2] flex items-center gap-[11px] transition ${
            isIncognito ? "opacity-30" : "opacity-100"
          }`}
        >
          <div
            className="flex flex-col gap-[11px] py-2 text-right text-[13px] font-medium leading-[1.4] text-white"
            style={{ fontFamily: FONT }}
          >
            {MOODS.map((m) => {
              const show = activeState === m.id || hoveredMood === m.id;
              return (
                <span
                  key={m.id}
                  className={`flex h-11 items-center justify-end whitespace-nowrap transition-opacity duration-200 ${
                    show ? "opacity-100" : "opacity-0"
                  }`}
                  aria-hidden={!show}
                >
                  {m.label}
                </span>
              );
            })}
          </div>

          <div className="pointer-events-auto relative flex flex-col gap-[11px] overflow-hidden rounded-[36px] p-2">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[rgba(255,255,255,0.1)]"
              style={{
                WebkitBackdropFilter: "blur(12px) saturate(140%)",
                backdropFilter: "blur(12px) saturate(140%)",
              }}
            />
            {MOODS.map((m) => {
              const active = activeState === m.id;
              const rimId = `mood-dock-rim-${m.id}`;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-demo-target="mood-option"
                  data-mood={m.id}
                  aria-label={m.label}
                  aria-pressed={active}
                  disabled={isIncognito}
                  onClick={() => onSelectMood(m.id)}
                  onMouseEnter={() => setHoveredMood(m.id)}
                  onMouseLeave={() => setHoveredMood(null)}
                  className={`crcle-intent-chip relative z-[1] flex size-11 items-center justify-center rounded-[24px] p-1 disabled:cursor-not-allowed ${
                    active ? "is-lit" : ""
                  }`}
                >
                  <span aria-hidden className="crcle-intent-chip__frost" />
                  {/* Glass crescent rim — same as Signal intent chips */}
                  <svg
                    aria-hidden
                    viewBox="0 0 44 44"
                    className="pointer-events-none absolute inset-0 z-0 size-full"
                  >
                    <defs>
                      <linearGradient
                        id={rimId}
                        x1="5"
                        y1="2"
                        x2="39"
                        y2="42"
                        gradientUnits="userSpaceOnUse"
                      >
                        {active ? (
                          <>
                            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.12" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
                          </>
                        ) : (
                          <>
                            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                            <stop offset="28%" stopColor="#ffffff" stopOpacity="0.4" />
                            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.1" />
                            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
                          </>
                        )}
                      </linearGradient>
                    </defs>
                    <circle
                      cx="22"
                      cy="22"
                      r="20.75"
                      fill="none"
                      stroke={`url(#${rimId})`}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  {active ? (
                    <motion.span
                      layoutId="mood-dock-active"
                      className="absolute inset-[3px] z-[1] rounded-[20px] bg-[#f7f6f2]"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  ) : null}
                  <span
                    className={`crcle-intent-chip__icon relative z-[2] ${
                      active ? "opacity-100" : "opacity-90"
                    }`}
                  >
                    <img
                      alt=""
                      src={m.icon}
                      className={`size-6 max-w-none object-contain ${active ? "brightness-0" : ""}`}
                      draggable={false}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Brand footer */}
        <div className="mt-auto flex flex-col items-center gap-[5px] pt-6">
          <IconImg src={crcleLogo} className="h-[17px] w-[49px]" />
          <p
            className="text-center text-[12px] leading-[1.1] tracking-[-0.2px] text-[rgba(247,246,242,0.4)]"
            style={{ fontFamily: FONT }}
          >
            Verified Social
          </p>
        </div>
      </div>
    </CrclePhoneOverlay>
  );
}

/* ——— Edit form sheets ——— */

function DatingWidget({
  option,
  onOpen,
}: {
  option: (typeof RELATIONSHIP_OPTIONS)[number];
  onOpen: () => void;
}) {
  const isRelationship = option.id === "In a relationship";
  const [shareStatus, setShareStatus] = useState(true);
  const isLinkCta = option.ctaIcon === "link";

  return (
    <button
      type="button"
      data-demo-target="bento-relationship"
      onClick={onOpen}
      className="flex w-full min-w-0 flex-col items-start gap-2 rounded-[20px] p-2 text-left"
      style={{ backgroundColor: option.cardBg }}
    >
      <div className="flex items-center gap-1 pl-0.5">
        <img
          alt=""
          src={isRelationship ? datingHeartOutlineIcon : heartDatingIcon}
          width={16}
          height={16}
          className="block shrink-0"
          draggable={false}
        />
        <span
          className={`text-[13px] font-normal leading-[1.4] ${option.labelColor}`}
          style={{ fontFamily: FONT }}
        >
          Dating
        </span>
      </div>

      <div className="flex w-full flex-col items-center gap-2">
        <div
          className="flex size-16 items-center justify-center rounded-[40px] p-2"
          style={{ backgroundColor: option.iconBg }}
        >
          {isRelationship ? (
            <img
              alt=""
              src={datingLoveSeatMarkIcon}
              width={32}
              height={32}
              className="block shrink-0"
              draggable={false}
            />
          ) : (
            <DatingWidgetGlyph type={option.icon} />
          )}
        </div>
        <div className="flex w-full flex-col items-start">
          <p
            className={`${option.titleClass} mb-[-2px] w-full font-normal leading-[1.4] text-[#020426]`}
            style={{ fontFamily: FONT }}
          >
            {option.id}
          </p>
          <p
            className="w-full text-[13px] font-normal leading-[1.4] text-[rgba(3,4,38,0.6)]"
            style={{ fontFamily: FONT }}
          >
            {option.widgetSubtitle}
          </p>
        </div>
      </div>

      {isRelationship ? (
        <span
          className="flex w-full items-center justify-between rounded-[24px] border border-[rgba(204,0,0,0.3)] bg-[rgba(204,0,0,0.2)] py-1 pl-2 pr-1.5"
          onClick={(event) => event.stopPropagation()}
        >
          <span
            className="text-[11px] font-normal leading-[1.4] text-[#030426]"
            style={{ fontFamily: FONT }}
          >
            Share status
          </span>
          <span
            role="switch"
            aria-checked={shareStatus}
            aria-label="Share status"
            onClick={() => setShareStatus((on) => !on)}
            className={`flex w-6 items-center rounded-[24px] p-0.5 ${
              shareStatus ? "justify-end bg-[#030426]" : "justify-start bg-[rgba(3,4,38,0.25)]"
            }`}
          >
            <span className="size-2 rounded-[4px] bg-[#fdfcfb]" />
          </span>
        </span>
      ) : (
        <div
          className={`flex w-fit items-center gap-2.5 rounded-[24px] bg-[#030426] ${
            isLinkCta ? "py-1 pl-2 pr-1" : "py-0.5 pl-2 pr-2.5"
          }`}
        >
          <span className="text-[13px] leading-[1.4] text-[#fefefe]" style={{ fontFamily: FONT }}>
            {option.ctaLabel}
          </span>
          {isLinkCta ? (
            <span className="flex items-center rounded-[60px] bg-[rgba(247,246,242,0.4)] p-0.5">
              <img alt="" src={datingLinkIcon} className="size-3 object-contain" draggable={false} />
            </span>
          ) : (
            <img alt="" src={datingSendIcon} className="size-3 object-contain" draggable={false} />
          )}
        </div>
      )}
    </button>
  );
}

/** Figma 853:225952–853:225986 — dashed empty widget placeholders */
function EmptyWidgetCard({
  icon,
  title,
  subtitle,
  tip,
  onClick,
  padY = "default",
}: {
  icon: string;
  title: string;
  subtitle?: string;
  tip: string;
  onClick: () => void;
  padY?: "default" | "comfortable";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex h-full min-h-0 w-full min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[rgba(177,177,188,0.2)] bg-transparent text-left transition hover:bg-white/[0.02] [.crcle-phone--light_&]:border-[rgba(3,4,38,0.18)] [.crcle-phone--light_&]:hover:bg-black/[0.03] ${
        padY === "comfortable" ? "px-3 py-4" : "p-3"
      }`}
    >
      <div className="flex h-full w-full max-w-[154px] flex-col items-start justify-between">
        <div className="flex w-full items-start justify-between">
          <span className="relative size-9 shrink-0 overflow-hidden">
            <img
              alt=""
              src={icon}
              className="absolute inset-0 size-full max-w-none object-contain [.crcle-phone--light_&]:brightness-0"
              draggable={false}
            />
          </span>
          <span className="relative size-6 shrink-0">
            <img
              alt=""
              src={emptyPlusIcon}
              className="absolute inset-0 size-full max-w-none object-contain brightness-0 invert [.crcle-phone--light_&]:invert-0"
              draggable={false}
            />
          </span>
        </div>

        <div className="flex w-full flex-col items-start gap-2 leading-[1.4]">
          <div className="flex w-full flex-col items-start text-[#f7f6f2] [.crcle-phone--light_&]:text-[#030426]">
            <p
              className="w-full text-[16px] font-medium leading-[1.4]"
              style={{ fontFamily: FONT }}
            >
              {title}
            </p>
            {subtitle ? (
              <p
                className="w-full text-[13px] font-normal leading-[1.4]"
                style={{ fontFamily: FONT }}
              >
                {subtitle}
              </p>
            ) : null}
          </div>
          <p
            className="w-full text-[11px] font-normal leading-[1.4] text-[rgba(247,246,242,0.5)] [.crcle-phone--light_&]:text-[rgba(3,4,38,0.5)]"
            style={{ fontFamily: FONT }}
          >
            {tip}
          </p>
        </div>
      </div>
    </button>
  );
}

function DatingWidgetGlyph({
  type,
}: {
  type: (typeof RELATIONSHIP_OPTIONS)[number]["icon"];
}) {
  if (type === "single") {
    return (
      <img alt="" src={datingHeartWhiteIcon} className="size-9 object-contain" draggable={false} />
    );
  }
  if (type === "relationship") {
    return (
      <img alt="" src={datingLoveSeatIcon} className="size-8 object-contain" draggable={false} />
    );
  }
  if (type === "friends") {
    return (
      <img
        alt=""
        src={datingGroupWhiteIcon}
        className="h-8 w-[31px] object-contain"
        draggable={false}
      />
    );
  }
  return (
    <img alt="" src={datingCoffeeIcon} className="h-9 w-6 object-contain" draggable={false} />
  );
}

function RelationshipStatusSheet({
  value,
  onSave,
  onClose,
}: {
  value: string;
  onSave: (value: string) => void;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState(value);
  const [locationEnabled, setLocationEnabled] = useState(true);

  return (
    <CrclePhoneOverlay
      scrim="sheet"
      contentClassName="items-center justify-center px-3"
      aria-label="Edit Relationship status"
      onClick={onClose}
    >
      <div
        className="crcle-edit-sheet crcle-edit-sheet--body-glass relative w-full max-w-[374px] overflow-hidden rounded-[24px] border border-transparent shadow-[0_16px_48px_rgba(0,0,0,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div aria-hidden className="crcle-sheet-frost--dark absolute inset-0 rounded-[24px]" />
        <div className="relative z-[1]">
        {/* Header — Figma 862:242953 */}
        <div className="flex h-[62px] items-center justify-between border-b border-[rgba(255,255,255,0.1)] bg-[rgba(1,2,17,0.5)] px-3">
          <p
            className="text-[18px] leading-[27px] text-white"
            style={{ fontFamily: FONT }}
          >
            Edit Relationship status
          </p>
          <button
            type="button"
            onClick={() => onSave(selected)}
            data-demo-target="sheet-close"
            className="crcle-edit-done flex h-[37px] w-[72px] items-center justify-center rounded-[20px] bg-[rgba(247,246,242,0.2)]"
          >
            <span
              className="text-[14px] leading-[21px] text-[#e6e6e9]"
              style={{ fontFamily: FONT }}
            >
              Done
            </span>
          </button>
        </div>

        {/* Body — Figma 862:242958 */}
        <div className="crcle-sheet-panel flex flex-col gap-4 bg-[rgba(247,246,242,0.2)] p-3">
          <div className="flex flex-col gap-3">
            <p
              className="text-[11px] leading-[1.4] text-[#9ca3af]"
              style={{ fontFamily: FONT }}
            >
              UPDATE RELATIONSHIP STATUS
            </p>
            <div className="flex flex-col gap-2">
              {RELATIONSHIP_OPTIONS.map((option) => {
                const isSelected = selected === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setSelected(option.id);
                      onSave(option.id);
                    }}
                    className={`flex w-full items-center gap-2 rounded-[40px] border px-[5px] py-1 text-left transition ${
                      isSelected
                        ? "border-[rgba(247,246,242,0.55)] bg-[rgba(247,246,242,0.12)]"
                        : "border-[rgba(247,246,242,0.3)] bg-transparent"
                    }`}
                  >
                    <RelationshipOptionIcon type={option.icon} />
                    <div className="flex min-w-0 flex-col items-start leading-[1.4]">
                      <span
                        className="text-[13px] text-white"
                        style={{ fontFamily: FONT }}
                      >
                        {option.id}
                      </span>
                      <span
                        className="text-[11px] font-light text-[#9ca3af]"
                        style={{ fontFamily: FONT }}
                      >
                        {option.subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setLocationEnabled((v) => !v)}
              className="flex items-center gap-2.5 rounded-[24px] bg-white/20 py-1 pl-2 pr-1.5"
              aria-pressed={locationEnabled}
            >
              <span
                className="text-[11px] leading-[1.4] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                Enable Location
              </span>
              <span
                className={`flex w-6 items-center rounded-[24px] p-0.5 transition ${
                  locationEnabled ? "justify-end bg-[#0fc950]" : "justify-start bg-[rgba(247,246,242,0.35)]"
                }`}
              >
                <span className="size-2 rounded bg-[#fefefe]" />
              </span>
            </button>
            <button type="button" aria-label="More info" className="flex size-5 items-center justify-center">
              <img alt="" src={relInfoIcon} className="size-5 object-contain" draggable={false} />
            </button>
          </div>
        </div>
        </div>
      </div>
    </CrclePhoneOverlay>
  );
}

function RelationshipOptionIcon({
  type,
}: {
  type: (typeof RELATIONSHIP_OPTIONS)[number]["icon"];
}) {
  if (type === "single") {
    return (
      <img
        alt=""
        src={relSingleIcon}
        className="size-8 shrink-0 object-contain"
        draggable={false}
      />
    );
  }

  if (type === "relationship") {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[40px] bg-[#ffe6e6] p-2">
        <img alt="" src={datingLoveSeatIcon} className="size-4 object-contain" draggable={false} />
      </span>
    );
  }

  if (type === "friends") {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[40px] bg-[#e6eeff] p-2">
        <img alt="" src={relFriendsIcon} className="h-[11px] w-[13px] object-contain" draggable={false} />
      </span>
    );
  }

  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-[40px] bg-[#1ab5ac] p-2">
      <img
        alt=""
        src={relComplicatedIcon}
        className="h-[13px] w-[11px] object-contain"
        draggable={false}
      />
    </span>
  );
}

type EducationEntry = {
  school: string;
  degree: string;
  years: string;
};

function formatEducationYears(startYear: string, endYear: string, currentlyStudying: boolean) {
  if (currentlyStudying && startYear.trim()) return `${startYear.trim()} - Present`;
  if (startYear.trim() && endYear.trim()) return `${startYear.trim()} - ${endYear.trim()}`;
  if (endYear.trim()) return `Graduated ${endYear.trim()}`;
  if (startYear.trim()) return startYear.trim();
  return "";
}

type WorkEntry = {
  company: string;
  role: string;
  location: string;
};

/** Demo fill — matches filled Work widget in Figma profile flows. */
const WORK_PRESET = {
  company: "Startup",
  role: "Product Designer",
  website: "odicci.com",
  location: "Looking for work",
} as const;

function WorkEditSheet({
  work,
  onSave,
  onClose,
}: {
  work?: WorkEntry;
  onSave: (work: WorkEntry | undefined) => void;
  onClose: () => void;
}) {
  const [company, setCompany] = useState(work?.company ?? "");
  const [role, setRole] = useState(work?.role ?? "");
  const [website, setWebsite] = useState("");
  const [logoUploaded, setLogoUploaded] = useState(Boolean(work?.company));

  const handleDone = () => {
    const nextCompany = company.trim();
    const nextRole = role.trim();
    if (!nextCompany && !nextRole) {
      onSave(undefined);
      return;
    }
    onSave({
      company: nextCompany || WORK_PRESET.company,
      role: nextRole || WORK_PRESET.role,
      location: work?.location?.trim() || WORK_PRESET.location,
    });
  };

  const clearLogo = () => setLogoUploaded(false);

  return (
    <CrclePhoneOverlay
      scrim="sheet"
      contentClassName="justify-end"
      aria-label="Edit Work"
      onClick={onClose}
    >
      {/* Figma: Edit Work sheet (node 3263:69550) */}
      <div
        className="crcle-edit-sheet crcle-work-sheet relative w-full overflow-hidden rounded-t-[16px] bg-[rgba(1,1,13,0.8)] [aspect-ratio:402/457]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Frame 402×457 (Figma 402×449 + 8px bottom padding), scaled to the 392px phone screen (392/402). */}
        <div
          className="crcle-work-frame absolute left-0 top-0 flex h-[457px] w-[402px] origin-top-left flex-col"
          style={{ transform: "scale(0.975124)" }}
        >
        {/* Header */}
        <div className="crcle-work-header relative flex h-[62px] shrink-0 items-center justify-between border-b border-[rgba(229,231,235,0.4)] pb-px pl-4 pr-4">
          <img
            alt=""
            src={editWorkHandleIcon}
            className="pointer-events-none absolute left-1/2 top-[7px] h-1 w-9 -translate-x-1/2 object-contain"
            draggable={false}
          />
          <div className="flex items-center gap-2">
            <img
              alt=""
              src={editWorkBuildingIcon}
              className="crcle-work-icon crcle-work-icon--dark size-6 shrink-0 object-contain"
              draggable={false}
            />
            <img
              alt=""
              src={editWorkBuildingLightIcon}
              className="crcle-work-icon crcle-work-icon--light size-6 shrink-0 object-contain"
              draggable={false}
            />
            <p
              className="crcle-work-title whitespace-nowrap text-[18px] leading-[27px] text-[#f7f6f2]"
              style={{ fontFamily: FONT }}
            >
              Edit Work
            </p>
          </div>
          <button
            type="button"
            data-demo-target="sheet-close"
            data-inspect-id="sheet-close"
            onClick={handleDone}
            className="crcle-edit-done crcle-work-done flex h-[37px] w-[72px] items-center justify-center rounded-[20px] bg-[rgba(247,246,242,0.3)]"
          >
            <span
              className="crcle-work-done-text text-[14px] leading-[21px] text-[#e6e6e9]"
              style={{ fontFamily: FONT }}
            >
              Done
            </span>
          </button>
        </div>

        {/* Body */}
        {/* Body 395px: 12px inset, content 337px, 46px bottom */}
        <div className="crcle-work-body flex h-[395px] min-h-0 shrink-0 flex-col gap-4 overflow-y-auto p-3 pb-[46px]">
          <div className="flex w-full items-start gap-2">
            <label className="flex min-w-0 flex-1 flex-col gap-1">
              <span
                className="crcle-work-label text-[11px] leading-[1.4] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                COMPANY NAME
              </span>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Crcle"
                className="crcle-work-field crcle-work-field--company w-full rounded-[18px] bg-[rgba(247,246,242,0.2)] px-4 py-[14px] text-[13px] leading-[1.4] text-[#f7f6f2] outline-none placeholder:text-[#b1b1bc]"
                style={{ fontFamily: FONT }}
              />
            </label>

            <span
              className="crcle-work-at mt-[19px] flex h-[46px] shrink-0 items-center text-[13px] leading-none text-[#b1b1bc]"
              style={{ fontFamily: FONT }}
              aria-hidden
            >
              @
            </span>

            <label className="flex min-w-0 flex-1 flex-col gap-1">
              <span
                className="crcle-work-label text-[11px] leading-[1.4] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                ROLE/TITLE
              </span>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Product Designer"
                className="crcle-work-field crcle-work-field--role w-full rounded-[18px] bg-[rgba(247,246,242,0.2)] px-4 py-[14px] text-[13px] leading-[1.4] text-[#f7f6f2] outline-none placeholder:text-[#b1b1bc]"
                style={{ fontFamily: FONT }}
              />
            </label>
          </div>

          <label className="flex w-full flex-col gap-1">
            <span
              className="crcle-work-label text-[11px] leading-[1.4] text-[#f7f6f2]"
              style={{ fontFamily: FONT }}
            >
              COMPANY WEBSITE (OPTIONAL)
            </span>
            <input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="Www.Crcle.com"
              className="crcle-work-field crcle-work-field--website w-full rounded-[18px] bg-[rgba(247,246,242,0.2)] px-4 py-[14px] text-[13px] leading-[1.4] text-[#f7f6f2] outline-none placeholder:text-[#b1b1bc]"
              style={{ fontFamily: FONT }}
            />
          </label>

          {/* Logo preview card */}
          <div className="crcle-work-card flex w-full flex-col gap-2 rounded-[18px] bg-[rgba(253,252,251,0.2)] p-3">
            <span
              className="crcle-work-label text-[11px] leading-[1.4] text-[#f7f6f2]"
              style={{ fontFamily: FONT }}
            >
              LOGO PREVIEW
            </span>

            <div className="flex w-full items-start gap-4">
              <div className="crcle-work-mark flex size-[86px] shrink-0 items-center justify-center rounded-[19px] bg-[#02031d]">
                {logoUploaded ? (
                  <img
                    alt=""
                    src={editWorkMarkIcon}
                    className="h-[41px] w-[39px] object-contain"
                    draggable={false}
                  />
                ) : (
                  <img
                    alt=""
                    src={workLogoPreviewIcon}
                    className="h-[17px] w-4 object-contain opacity-70"
                    draggable={false}
                  />
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
                <p
                  className="crcle-work-heading text-[24px] font-medium leading-[1.2] text-[#f7f6f2]"
                  style={{ fontFamily: FONT }}
                >
                  Make you your mark.
                </p>
                {logoUploaded ? (
                  <span
                    className="text-[11px] leading-[1.2] text-[#0fc950]"
                    style={{ fontFamily: FONT }}
                  >
                    Ready to publish
                  </span>
                ) : null}
              </div>
            </div>

            <div className="crcle-work-actions flex w-full items-center gap-6">
              <button
                type="button"
                onClick={() => setLogoUploaded(true)}
                className="crcle-work-upload flex min-w-0 flex-1 items-center justify-center rounded-[24px] border border-[#deddda] bg-[#f7f6f2] px-3 py-1.5"
              >
                <span
                  className="crcle-work-upload-text text-[16px] leading-[1.4] whitespace-nowrap text-[#030426]"
                  style={{ fontFamily: FONT }}
                >
                  Upload logo image
                </span>
              </button>
              <button
                type="button"
                onClick={clearLogo}
                className="crcle-work-remove shrink-0 text-[16px] leading-[1.4] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>
    </CrclePhoneOverlay>
  );
}

function EducationHistorySheet({
  education,
  onSave,
  onClose,
}: {
  education?: EducationEntry;
  onSave: (education: EducationEntry | undefined) => void;
  onClose: () => void;
}) {
  const [entries, setEntries] = useState<EducationEntry[]>(() =>
    education?.school ? [education] : [],
  );
  const [university, setUniversity] = useState("");
  const [degree, setDegree] = useState("");
  const [fieldOfStudy, setFieldOfStudy] = useState("");
  const [startYear, setStartYear] = useState("");
  const [endYear, setEndYear] = useState("");
  const [currentlyStudying, setCurrentlyStudying] = useState(false);

  const clearForm = () => {
    setUniversity("");
    setDegree("");
    setFieldOfStudy("");
    setStartYear("");
    setEndYear("");
    setCurrentlyStudying(false);
  };

  const buildEntryFromForm = (): EducationEntry | null => {
    const school = university.trim();
    if (!school) return null;
    const degreeLabel = [degree.trim(), fieldOfStudy.trim()].filter(Boolean).join(" · ") || degree.trim();
    return {
      school,
      degree: degreeLabel,
      years: formatEducationYears(startYear, endYear, currentlyStudying),
    };
  };

  const handleAddEducation = () => {
    const next = buildEntryFromForm();
    if (!next) return;
    setEntries((prev) => [...prev, next]);
    clearForm();
  };

  const handleDone = () => {
    const fromForm = buildEntryFromForm();
    const nextEntries = fromForm ? [...entries, fromForm] : entries;
    onSave(nextEntries[0]);
  };

  return (
    <CrclePhoneOverlay
      scrim="sheet"
      contentClassName="justify-end"
      aria-label="Edit Education History"
      onClick={onClose}
    >
      <div
        className="crcle-edit-sheet crcle-edu-sheet relative w-full overflow-hidden rounded-t-[16px] [aspect-ratio:402/645]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Figma 866:242242 — 402×645 frame, scaled to the 392px phone screen */}
        <div
          className="crcle-edu-frame absolute left-0 top-0 flex h-[645px] w-[402px] origin-top-left flex-col"
          style={{ transform: "scale(0.975124)" }}
        >
          {/* Header — Figma 866:243243 */}
          <div className="crcle-edu-header backdrop-blur-[12px] relative flex h-[62px] shrink-0 items-center justify-between rounded-t-[16px] border-l border-r border-t border-solid border-[rgba(255,255,255,0.3)] bg-[rgba(1,2,17,0.8)] pl-4 pr-4 pt-px">
            <div className="flex items-center gap-2">
              <img
                alt=""
                src={eduGraduationIcon}
                className="crcle-edu-icon crcle-edu-icon--dark size-5 object-contain"
                draggable={false}
                />
              <img
                alt=""
                src={eduGraduationLightIcon}
                className="crcle-edu-icon crcle-edu-icon--light size-5 object-contain"
                draggable={false}
                />
              <p
                className="whitespace-nowrap text-[18px] leading-[27px] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                Edit Education History
              </p>
            </div>
            <img
              alt=""
              src={eduDragHandleIcon}
              className="pointer-events-none absolute left-1/2 top-[7px] h-1 w-9 -translate-x-1/2 object-contain"
              draggable={false}
            />
            <button
              type="button"
              onClick={handleDone}
              data-demo-target="sheet-close"
              className="crcle-edit-done flex h-[37px] w-[72px] items-center justify-center rounded-[20px] bg-[rgba(247,246,242,0.2)]"
            >
              <span
                className="text-[14px] leading-[21px] text-[#e6e6e9]"
                style={{ fontFamily: FONT }}
              >
                Done
              </span>
            </button>
          </div>

          {/* Body — Figma 866:243253 */}
          <div className="crcle-edu-body backdrop-blur-[18px] flex min-h-0 flex-1 flex-col gap-9 overflow-y-auto bg-[rgba(1,2,17,0.8)] px-4 pb-[14px] pt-4">
            {/* Saved education — Figma 866:243254 */}
            <div className="flex w-full flex-col gap-4">
              {entries.map((entry, index) => (
                <div
                  key={`${entry.school}-${index}`}
                  className="crcle-edu-card flex w-full items-start justify-end gap-2 rounded-[14px] bg-[rgba(247,246,242,0.2)] p-2"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white">
                      <img
                        alt=""
                        src={loughboroughCrest}
                        className="size-6 object-contain"
                        draggable={false}
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col items-start leading-[1.4]">
                      <p
                        className="w-full text-[16px] font-semibold text-white"
                        style={{ fontFamily: FONT }}
                      >
                        {entry.school}
                      </p>
                      <p
                        className="w-full text-[11px] text-[#f7f6f2]"
                        style={{ fontFamily: FONT }}
                      >
                        {entry.degree}
                      </p>
                      <p
                        className="w-full text-[11px] text-[#99a1af]"
                        style={{ fontFamily: FONT }}
                      >
                        {entry.years}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove education"
                    onClick={() => setEntries((prev) => prev.filter((_, i) => i !== index))}
                    className="flex size-4 shrink-0 items-center justify-center"
                  >
                    <img alt="" src={trashIcon} className="size-4 object-contain" draggable={false} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleAddEducation}
              className="flex items-center gap-2 self-start"
            >
              <img alt="" src={eduPlusIcon} className="crcle-edu-icon crcle-edu-icon--dark size-4 object-contain" draggable={false} />
              <img alt="" src={eduPlusLightIcon} className="crcle-edu-icon crcle-edu-icon--light size-4 object-contain" draggable={false} />
              <span
                className="text-[13px] leading-[1.4] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                Add Education
              </span>
            </button>

            {/* Form — Figma 866:243289 */}
            <div className="crcle-edu-form flex w-full flex-col gap-6">
              <div className="crcle-edu-fields flex w-full flex-col gap-2">
                <label className="flex w-full flex-col gap-1">
                  <span
                    className="text-[11px] leading-[1.4] text-[#b1b1bc]"
                    style={{ fontFamily: FONT }}
                  >
                    UNIVERSITY
                  </span>
                  <input
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="Enter university"
                    className="w-full rounded-[12px] bg-[rgba(247,246,242,0.07)] px-4 py-3 text-[13px] leading-[1.4] text-[#f7f6f2] outline-none placeholder:text-[#b1b1bc]"
                    style={{ fontFamily: FONT }}
                  />
                </label>

                <div className="flex w-full gap-2">
                  <label className="flex min-w-0 flex-1 flex-col gap-1">
                    <span
                      className="text-[11px] leading-[1.4] text-[#b1b1bc]"
                      style={{ fontFamily: FONT }}
                    >
                      DEGREE
                    </span>
                    <input
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="E.g. BSc"
                      className="w-full rounded-[12px] bg-[rgba(247,246,242,0.07)] px-4 py-3 text-[13px] leading-[1.4] text-[#f7f6f2] outline-none placeholder:text-[#b1b1bc]"
                      style={{ fontFamily: FONT }}
                    />
                  </label>
                  <label className="flex min-w-0 flex-1 flex-col gap-1">
                    <span
                      className="text-[11px] leading-[1.4] text-[#b1b1bc]"
                      style={{ fontFamily: FONT }}
                    >
                      FIELD OF STUDY
                    </span>
                    <input
                      value={fieldOfStudy}
                      onChange={(e) => setFieldOfStudy(e.target.value)}
                      placeholder="E.g. Industrial Design"
                      className="w-full rounded-[12px] bg-[rgba(247,246,242,0.07)] px-4 py-3 text-[13px] leading-[1.4] text-[#f7f6f2] outline-none placeholder:text-[#b1b1bc]"
                      style={{ fontFamily: FONT }}
                    />
                  </label>
                </div>

                <div className="flex w-full gap-2">
                  <label className="flex min-w-0 flex-1 flex-col gap-1">
                    <span
                      className="text-[11px] leading-[1.4] text-[#b1b1bc]"
                      style={{ fontFamily: FONT }}
                    >
                      START YEAR*
                    </span>
                    <input
                      value={startYear}
                      onChange={(e) => setStartYear(e.target.value)}
                      placeholder="E.g. 2019"
                      className="w-full rounded-[12px] bg-[rgba(247,246,242,0.07)] px-4 py-3 text-[13px] leading-[1.4] text-[#f7f6f2] outline-none placeholder:text-[#b1b1bc]"
                      style={{ fontFamily: FONT }}
                    />
                  </label>
                  <label className="flex min-w-0 flex-1 flex-col gap-1">
                    <span
                      className="text-[11px] leading-[1.4] text-[#b1b1bc]"
                      style={{ fontFamily: FONT }}
                    >
                      END YEAR*
                    </span>
                    <input
                      value={endYear}
                      onChange={(e) => setEndYear(e.target.value)}
                      placeholder="E.g. 2022"
                      disabled={currentlyStudying}
                      className="w-full rounded-[12px] bg-[rgba(247,246,242,0.07)] px-4 py-3 text-[13px] leading-[1.4] text-[#f7f6f2] outline-none placeholder:text-[#b1b1bc] disabled:opacity-40"
                      style={{ fontFamily: FONT }}
                    />
                  </label>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setCurrentlyStudying((v) => {
                    const next = !v;
                    if (next) setEndYear("");
                    return next;
                  })
                }
                className="flex h-4 max-w-full items-center gap-3 self-start"
                aria-pressed={currentlyStudying}
              >
                <span
                  className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-solid ${
                    currentlyStudying
                      ? "border-[#f7f6f2] bg-[rgba(247,246,242,0.2)]"
                      : "border-[#b1b1bc] bg-transparent"
                  }`}
                >
                  {currentlyStudying ? (
                    <span className="size-2 rounded-[1px] bg-[#f7f6f2]" />
                  ) : null}
                </span>
                <span
                  className="text-[13px] leading-[1.4] text-[#f7f6f2]"
                  style={{ fontFamily: FONT }}
                >
                  I currently study here
                </span>
              </button>

              <p
                className="w-full text-center text-[12px] font-light leading-[18px] text-[rgba(247,246,242,0.6)]"
                style={{ fontFamily: FONT }}
              >
                Students see other students first - great for campus connections
              </p>
            </div>
          </div>
        </div>
      </div>
    </CrclePhoneOverlay>
  );
}

function EditFormSheet({
  title,
  fields,
  onSave,
  onClose,
}: {
  title: string;
  fields: { key: string; label: string; value: string }[];
  onSave: (values: Record<string, string>) => void;
  onClose: () => void;
}) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.value])),
  );

  return (
    <SheetShell title={title} onClose={onClose}>
      <div className="flex w-full flex-col gap-3">
        {fields.map((field) => (
          <label key={field.key} className="flex flex-col gap-1.5">
            <span
              className="text-[11px] uppercase tracking-wide text-[rgba(247,246,242,0.45)]"
              style={{ fontFamily: FONT }}
            >
              {field.label}
            </span>
            <input
              value={values[field.key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
              className="h-11 rounded-[20px] border border-[rgba(247,246,242,0.15)] bg-white/5 px-3 text-[14px] text-[#f7f6f2] outline-none placeholder:text-white/30"
              style={{ fontFamily: FONT }}
            />
          </label>
        ))}
        <button
          type="button"
          onClick={() => onSave(values)}
          className="mt-2 flex h-12 items-center justify-center rounded-full bg-[#f7f6f2] text-[15px] font-medium text-[#02031d]"
          style={{ fontFamily: FONT }}
        >
          Save
        </button>
      </div>
    </SheetShell>
  );
}

function SocialLinksSheet({
  socials,
  onSave,
  onClose,
}: {
  socials: ProfileState["socials"];
  onSave: (socials: ProfileState["socials"]) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(socials);
  const count = Object.values(draft).filter(Boolean).length;

  return (
    <SheetShell
      title="Edit Social Links"
      subtitle={`${count}/4 Links Added`}
      onClose={onClose}
      doneLabel="Done"
      onDone={() => onSave(draft)}
    >
      <div className="flex w-full flex-col gap-3">
        {(
          [
            ["instagram", "Instagram", "instagram.com/"],
            ["behance", "Behance", "behance.net/"],
            ["linkedin", "LinkedIn", "linkedin.com/in/"],
            ["dribbble", "Dribbble", "dribbble.com/"],
          ] as const
        ).map(([key, label, prefix]) => (
          <label key={key} className="flex flex-col gap-1.5">
            <span
              className="text-[11px] uppercase tracking-wide text-[rgba(247,246,242,0.45)]"
              style={{ fontFamily: FONT }}
            >
              {label}
            </span>
            <div className="flex h-11 overflow-hidden rounded-[20px] border border-[rgba(247,246,242,0.15)] bg-white/5">
              <span className="flex items-center bg-white/5 px-3 text-[12px] text-white/40">
                {prefix}
              </span>
              <input
                value={draft[key] ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                placeholder="YOUR_HANDLE"
                className="min-w-0 flex-1 bg-transparent px-2 text-[14px] text-[#f7f6f2] outline-none placeholder:text-white/30"
                style={{ fontFamily: FONT }}
              />
            </div>
          </label>
        ))}
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="mt-1 flex h-12 items-center justify-center rounded-full border border-[rgba(247,246,242,0.25)] bg-[rgba(247,246,242,0.1)] text-[15px] font-medium text-[#f7f6f2]"
          style={{ fontFamily: FONT }}
        >
          Save Link
        </button>
        <p className="text-center text-[11px] text-[rgba(247,246,242,0.4)]" style={{ fontFamily: FONT }}>
          This helps put your work out there.
        </p>
      </div>
    </SheetShell>
  );
}

function SheetShell({
  title,
  subtitle,
  children,
  onClose,
  doneLabel,
  onDone,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onClose: () => void;
  doneLabel?: string;
  onDone?: () => void;
}) {
  return (
    <CrclePhoneOverlay
      scrim="sheet-dark"
      contentClassName="justify-end"
      aria-label={title}
    >
      <motion.div
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        exit={{ y: 28 }}
        transition={{ duration: 0.28, ease: EASE }}
        className="relative flex max-h-[78%] flex-col overflow-hidden rounded-t-[28px] border border-[rgba(255,255,255,0.3)] border-b-0 px-4 pb-8 pt-4"
      >
        <div aria-hidden className="crcle-sheet-frost--dark pointer-events-none absolute inset-0 rounded-t-[28px]" />
        <div className="relative z-[1] mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[18px] font-medium text-[#f7f6f2]" style={{ fontFamily: FONT }}>
              {title}
            </p>
            {subtitle ? (
              <p className="mt-0.5 text-[12px] text-[rgba(247,246,242,0.5)]" style={{ fontFamily: FONT }}>
                {subtitle}
              </p>
            ) : null}
          </div>
          {doneLabel && onDone ? (
            <button
              type="button"
              onClick={onDone}
              className="text-[14px] font-medium text-[#f7f6f2]"
              style={{ fontFamily: FONT }}
            >
              {doneLabel}
            </button>
          ) : (
            <button type="button" aria-label="Close" onClick={onClose}>
              <img alt="" src={locusCloseIcon} className="size-5 object-contain" draggable={false} />
            </button>
          )}
        </div>
        <div className="relative z-[1] min-h-0 overflow-y-auto">{children}</div>
      </motion.div>
    </CrclePhoneOverlay>
  );
}

function StatusBar() {
  return (
    <div className="relative z-30 mx-auto flex h-[62px] w-[84%] shrink-0 items-end justify-between px-2 pb-[10px] text-[#f7f6f2] [.crcle-phone--light_&]:text-black">
      <span
        className="text-[17px] font-semibold leading-[22px]"
        style={{ fontFamily: "SF Pro, system-ui, -apple-system, sans-serif" }}
      >
        9:41
      </span>
      <div className="crcle-theme-icon flex items-center gap-[7px] pb-0.5">
        <IconImg src={cellularIcon} className="h-[12.226px] w-[19.2px]" />
        <IconImg src={wifiIcon} className="h-[12.328px] w-[17.142px]" />
        <IconImg src={batteryIcon} className="h-[13px] w-[27.328px]" />
      </div>
    </div>
  );
}

function IconImg({ src, className = "size-6" }: { src: string; className?: string }) {
  return (
    <div className={`relative shrink-0 overflow-hidden ${className}`}>
      <img alt="" src={src} className="absolute inset-0 size-full max-w-none object-contain" />
    </div>
  );
}

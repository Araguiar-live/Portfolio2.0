import { AnimatePresence, animate, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { RadarIntent } from "@/components/portfolio/CrcleRadar";
import batteryIcon from "@/assets/crcle/battery.svg";
import cellularIcon from "@/assets/crcle/cellular.svg";
import crcleLogo from "@/assets/crcle/crcle-logo.svg";
import arrowChevronIcon from "@/assets/crcle/arrow-chevron.svg";
import locusCloseIcon from "@/assets/crcle/locus/close-x.svg";
import locusPinIcon from "@/assets/crcle/locus/pin.svg";
import locusSendLightIcon from "@/assets/crcle/locus/send-light.svg";
import closeAddIcon from "@/assets/crcle/onboarding/close-add.svg";
import radarFireIcon from "@/assets/crcle/onboarding/radar-fire.svg";
import radarHeartIcon from "@/assets/crcle/onboarding/radar-heart.svg";
import radarLaptopIcon from "@/assets/crcle/onboarding/radar-laptop.svg";
import radarYinIcon from "@/assets/crcle/onboarding/radar-yin.svg";
import intentFireIcon from "@/assets/crcle/radar/intent-fire.svg";
import intentHeartIcon from "@/assets/crcle/radar/intent-heart.svg";
import intentLaptopIcon from "@/assets/crcle/radar/intent-laptop.svg";
import intentYinYangIcon from "@/assets/crcle/radar/intent-yin-yang.svg";
import signalDividerIcon from "@/assets/crcle/onboarding/signal-divider.svg";
import signalPrivacyIcon from "@/assets/crcle/onboarding/signal-privacy.svg";
import signalPulseIcon from "@/assets/crcle/onboarding/signal-pulse.svg";
import locationMapImg from "@/assets/crcle/profile/location-map.png";
import mapPinPreciseIcon from "@/assets/crcle/profile/map-pin-precise.svg";
import navHomeIcon from "@/assets/crcle/nav-home.svg";
import cameraIcon from "@/assets/crcle/signal-home/camera.svg";
import dropPhoto from "@/assets/crcle/signal-home/drop-photo.png";
import locationIcon from "@/assets/crcle/signal-home/location.svg";
import philosophyDivider from "@/assets/crcle/signal-home/philosophy-divider.svg";
import pulseIcon from "@/assets/crcle/signal-home/pulse.svg";
import radarIcon from "@/assets/crcle/signal-home/radar.svg";
import signalRingInner from "@/assets/crcle/signal-home/signal-ring-inner.svg";
import signalRingOuter from "@/assets/crcle/signal-home/signal-ring-outer.svg";
import wifiIcon from "@/assets/crcle/wifi.svg";
import { CrclePhoneFrame, CrcleThemeToggle } from "@/components/portfolio/CrclePhoneFrame";
import { useCrcleCaseStudyAppearance } from "@/components/portfolio/useCrcleCaseStudyAppearance";
import { useCrclePhoneLight } from "@/lib/crcle-phone-theme";
import {
  CrcleBackButton,
  CrcleMoreButton,
  CrclePhoneOverlay,
  CrclePrimaryDock,
} from "@/components/portfolio/CrcleChrome";
import { DemoToolbar } from "@/components/portfolio/CrcleDemoToolbar";
import { PhoneDevInspection } from "@/components/portfolio/inspect/PhoneDevInspection";
import { useCaseStudyDevInspect } from "@/components/portfolio/useCaseStudyDevInspect";
import { useCrcleCaseStudyChrome } from "@/components/portfolio/CrcleCaseStudyChrome";
import { useCrcleDevInspectLayer } from "@/components/portfolio/useCrcleDevInspectLayer";
import { SignalTuneDrawer } from "@/components/portfolio/SignalTuneDrawer";

/**
 * CRCLE Signal Home — Daily 3 empty → photo drop.
 * Dark: Figma 957:30981. Light + Signal Features onboarding: 322:118233.
 * Location Required modal: Figma 986:85539 (stage 2 → second signal bar).
 */

const FONT = "Montserrat, ui-sans-serif, system-ui, sans-serif";
const EASE = [0.22, 1, 0.36, 1] as const;

type Screen = "empty" | "photo";

export function CrcleSignalHome({
  onGoToMessages,
  onGoToProfile,
  onGoToRadar,
}: {
  onGoToMessages?: () => void;
  onGoToProfile?: () => void;
  onGoToRadar?: () => void;
} = {}) {
  const [screen, setScreen] = useState<Screen>("empty");
  const [tuneOpen, setTuneOpen] = useState(false);
  const [homeDone, setHomeDone] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationDone, setLocationDone] = useState(false);
  const caseStudyChrome = useCrcleCaseStudyChrome();
  /* Figma 322:118233 — Signal Features overlay on light Daily 3 (full work page only). */
  const [onboardingOpen, setOnboardingOpen] = useState(!caseStudyChrome);
  const [isLightMode, toggleLight] = useCrclePhoneLight();
  const caseStudyAppearance = useCrcleCaseStudyAppearance(isLightMode);
  /** Untitled 24:10888 — Intent Settings overlay over the Daily 3 photo */
  const [intentOpen, setIntentOpen] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState<RadarIntent | null>(null);
  /** Pulse master ignition — profile live in the network */
  const [pulseOpen, setPulseOpen] = useState(false);
  const [pulseLive, setPulseLive] = useState(false);
  const [demoPaused, setDemoPaused] = useState(false);
  const { codeOn, setCodeOn, armDevInspect } = useCaseStudyDevInspect();
  const [demoRun, setDemoRun] = useState(0);
  const [touch, setTouch] = useState<{ x: number; y: number; pressing: boolean } | null>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const demoGen = useRef(0);
  const demoPausedRef = useRef(false);
  demoPausedRef.current = demoPaused;
  const intentDone = selectedIntent !== null;
  const filledCount = Number(homeDone) + Number(locationDone) + Number(intentDone);
  const remaining = 3 - filledCount;
  /** Photo 33% → each filled rail tool (Home / Location / Intent) → 100% only when all three are done. */
  const signalStrength =
    screen !== "photo" ? 10 : ([33, 55, 78, 100] as const)[filledCount];
  const tuned = screen === "photo" && filledCount === 3;
  const activeBars =
    screen !== "photo" ? 0 : tuned || pulseLive ? 3 : filledCount >= 2 ? 2 : 1;

  const dismissOnboarding = useCallback(() => {
    setOnboardingOpen(false);
  }, []);

  useEffect(() => {
    if (tuned) setIntentOpen(false);
  }, [tuned]);

  const resetSignal = useCallback(() => {
    setScreen("empty");
    setHomeDone(false);
    setLocationDone(false);
    setLocationOpen(false);
    setTuneOpen(false);
    setIntentOpen(false);
    setSelectedIntent(null);
    setPulseOpen(false);
    setPulseLive(false);
  }, []);

  const pauseDemo = () => {
    demoGen.current += 1;
    setDemoPaused(true);
    setTouch(null);
  };

  const enterDevInspect = useCallback(() => {
    demoGen.current += 1;
    setDemoPaused(true);
    setTouch(null);
    setOnboardingOpen(false);
    setIntentOpen(false);
    setPulseOpen(false);
    setTuneOpen(false);
    setLocationOpen(false);
  }, []);

  useCrcleDevInspectLayer(enterDevInspect);

  const replayDemo = () => {
    demoGen.current += 1;
    setCodeOn(false);
    setOnboardingOpen(false);
    resetSignal();
    setDemoPaused(false);
    setDemoRun((n) => n + 1);
  };

  useEffect(() => {
    if (demoPaused || codeOn) return;
    const gen = ++demoGen.current;
    let cancelled = false;
    const alive = () => !cancelled && gen === demoGen.current;
    const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
    const rootOf = () => screenRef.current;
    const find = (selector: string) => rootOf()?.querySelector<HTMLElement>(selector) ?? null;

    const place = (el: HTMLElement) => {
      const root = rootOf();
      if (!root) return null;
      const box = el.getBoundingClientRect();
      const frame = root.getBoundingClientRect();
      // Inside the CSS-zoomed phone, rects can be reported in viewport px while the
      // cursor's left/top are local px. Derive that scale from the frame itself.
      const scale = root.offsetWidth > 0 ? frame.width / root.offsetWidth : 1;
      return {
        x: (box.left - frame.left + box.width / 2) / scale,
        y: (box.top - frame.top + box.height / 2) / scale,
      };
    };

    const reveal = async (el: HTMLElement) => {
      const scroller = el.closest(".overflow-y-auto");
      if (!(scroller instanceof HTMLElement)) return;
      const box = el.getBoundingClientRect();
      const frame = scroller.getBoundingClientRect();
      const delta = box.top - frame.top - (frame.height - box.height) / 2;
      if (Math.abs(delta) > 16) {
        scroller.scrollTop += delta;
        await wait(260);
      }
    };

    const press = async (el: HTMLElement) => {
      await reveal(el);
      if (!alive()) return false;
      const point = place(el);
      if (!point) return false;
      setTouch({ ...point, pressing: false });
      await wait(420);
      if (!alive()) return false;
      setTouch({ ...point, pressing: true });
      await wait(160);
      if (!alive()) return false;
      setTouch({ ...point, pressing: false });
      el.click();
      return true;
    };

    const waitFor = async (selector: string) => {
      const start = performance.now();
      while (alive() && performance.now() - start < 2800) {
        const el = find(selector);
        if (el) return el;
        await wait(80);
      }
      return null;
    };

    const waitForText = async (text: string, scope?: ParentNode | null) => {
      const start = performance.now();
      while (alive() && performance.now() - start < 2800) {
        const root = scope ?? rootOf();
        const el = root
          ? [...root.querySelectorAll("button")].find(
              (button) => (button.textContent || "").replace(/\s+/g, " ").trim() === text,
            )
          : null;
        if (el) return el;
        await wait(80);
      }
      return null;
    };

    const run = async () => {
      await wait(480);
      if (!alive()) return;
      const onboard = find('[data-demo-target="signal-continue"]');
      if (onboard) await press(onboard);
      await wait(560);
      if (!alive()) return;

      const upload = await waitFor('[aria-label="Tap to upload photo"]');
      if (upload) await press(upload);
      await wait(620);
      if (!alive()) return;

      const location = await waitFor('[aria-label="Location"]');
      if (location) await press(location);
      await wait(480);
      if (!alive()) return;
      const current = await waitForText("Use current location");
      if (current) await press(current);
      await wait(360);
      if (!alive()) return;
      const locationSave = await waitFor('[aria-label="Save location"]');
      if (locationSave) await press(locationSave);
      await wait(620);
      if (!alive()) return;

      const intent = await waitFor('[aria-label="Intent"]');
      if (intent) await press(intent);
      await wait(480);
      if (!alive()) return;
      const romantic = await waitFor('[aria-label="The Romantic"]');
      if (romantic) await press(romantic);
      await wait(420);
      if (!alive()) return;
      const intentSave = await waitForText("Save Intent");
      if (intentSave) await press(intentSave);
      await wait(620);
      if (!alive()) return;

      const home = await waitFor('[aria-label="Home"]');
      if (home) await press(home);
      await wait(520);
      if (!alive()) return;
      const profile = find('[aria-label="Fine-tune your signal"]');
      const creative = await waitForText("Creative", profile);
      if (creative) await press(creative);
      await wait(280);
      if (!alive()) return;
      const both = await waitForText("Both", profile);
      if (both) await press(both);
      await wait(280);
      if (!alive()) return;
      const gender = profile?.querySelector<HTMLElement>('[aria-label^="Gender:"]') ?? null;
      if (gender) await press(gender);
      await wait(360);
      if (!alive()) return;
      const profileSave = await waitFor('[aria-label="Save profile"]');
      if (profileSave) await press(profileSave);
      await wait(720);
      if (!alive()) return;

      const pulse = await waitFor('[aria-label="Pulse"][aria-pressed="true"]');
      if (pulse) await press(pulse);
      await wait(1700);
      if (!alive()) return;

      resetSignal();
      await wait(640);
      if (alive()) void run();
    };

    void run();
    return () => {
      cancelled = true;
      setTouch(null);
    };
  }, [codeOn, demoPaused, demoRun, resetSignal]);

  return (
    <div className="relative mx-auto flex w-fit flex-col items-center">
      <DemoToolbar
        className="mb-3"
        compact
        playing={!demoPaused && !codeOn}
        codeOn={codeOn}
        onPlay={replayDemo}
        onDesign={() => {
          setCodeOn(false);
          pauseDemo();
        }}
        onCode={() => {
          armDevInspect();
          pauseDemo();
        }}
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
            if (demoPausedRef.current || codeOn) return;
            pauseDemo();
          }}
          className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#010211] transition-colors duration-300 [.crcle-phone--light_&]:bg-[var(--crcle-bg)]"
        >
          <SignalTuneDrawer
            open={tuneOpen}
            onClose={() => setTuneOpen(false)}
            onSave={() => {
              setHomeDone(true);
              setIntentOpen(false);
              setPulseOpen(false);
            }}
            backdropImage={screen === "photo" ? dropPhoto : undefined}
          />
          <AnimatePresence>
            {locationOpen ? (
              <LocationRequiredModal
                onClose={() => setLocationOpen(false)}
                onSave={() => {
                  setLocationDone(true);
                  setLocationOpen(false);
                }}
              />
            ) : null}
          </AnimatePresence>
          <AnimatePresence>
            {intentOpen ? (
              <IntentSettingsOverlay
                selectedIntent={selectedIntent}
                onSave={(intent) => {
                  setSelectedIntent(intent);
                  setIntentOpen(false);
                }}
                onClose={() => setIntentOpen(false)}
              />
            ) : null}
          </AnimatePresence>
          <div
            data-crcle-case-study-settings-surface
            data-crcle-case-study-settings-trigger
            className="relative z-[2] shrink-0"
          >
            <StatusBar />
            <div className="mt-[5px] flex shrink-0 justify-center pb-1">
              <IconImg src={crcleLogo} className="crcle-theme-icon h-[13px] w-[38px]" />
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col items-center gap-px px-3">
            <div className="flex h-10 w-full items-center justify-between">
              <CrcleBackButton
                onClick={() => {
                  setScreen("empty");
                  setHomeDone(false);
                  setLocationDone(false);
                  setLocationOpen(false);
                  setTuneOpen(false);
                  setIntentOpen(false);
                  setSelectedIntent(null);
                  setPulseOpen(false);
                  setPulseLive(false);
                }}
              />
              <CrcleMoreButton />
            </div>

            <div className="flex flex-col items-center justify-center rounded-[24px] bg-[rgba(1,2,17,0.01)] px-4 py-1 text-center">
              <p
                className="whitespace-nowrap text-[23px] leading-[1.2] text-[#f7f6f2] transition-colors duration-300 [.crcle-phone--light_&]:text-[#02031d]"
                style={{ fontFamily: FONT }}
              >
                {isLightMode ? "03:40" : "00:40"}
              </p>
              <p
                className="text-[11px] leading-[1.4] tracking-[0.35em] text-[rgba(247,246,242,0.4)] transition-colors duration-300 [.crcle-phone--light_&]:text-[rgba(2,3,29,0.1)]"
                style={{ fontFamily: FONT }}
              >
                HRS&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;MIN
              </p>
            </div>
          </div>

          <div className="relative mt-[25px] flex min-h-0 w-full flex-1 flex-col items-center gap-2.5 px-3 pb-24">
            <div
              className={`relative flex min-h-0 w-full flex-1 flex-col overflow-hidden p-3 transition-colors duration-300 ${
                screen === "photo"
                  ? "rounded-[28px] border border-[#f7f6f2]"
                  : isLightMode
                    ? "rounded-[16px] border-2 border-dashed border-[#b1b1bc] bg-[rgba(2,3,29,0.1)] px-3 py-[46px]"
                    : "rounded-[16px] border border-dashed border-[rgba(177,177,188,0.4)] px-3 py-[46px]"
              }`}
              style={
                screen === "empty" && !isLightMode
                  ? {
                      backgroundImage:
                        "linear-gradient(150.6deg, rgba(247,246,242,0.2) 1.63%, rgba(247,246,242,0.143) 47.28%, rgba(247,246,242,0.08) 97.56%)",
                    }
                  : undefined
              }
            >
              <AnimatePresence>
                {screen === "photo" && !pulseOpen && !intentOpen ? (
                  <motion.div
                    key="signal-strength"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.28, ease: EASE }}
                    className="absolute inset-x-0 top-0 z-30 flex items-center justify-between rounded-[28px] bg-[rgba(247,246,242,0.2)] p-2 backdrop-blur-[12px]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex shrink-0 items-center gap-[3.2px]" aria-hidden>
                        <span
                          className={`h-3 w-[6px] rounded-[5px] transition-colors duration-300 ${
                            tuned
                              ? "bg-[#020426]"
                              : activeBars >= 1
                                ? "bg-[#22c55e]"
                                : "bg-[#020426]"
                          }`}
                        />
                        <span
                          className={`h-5 w-[6.4px] rounded-[5px] transition-colors duration-300 ${
                            tuned
                              ? "bg-[#020426]"
                              : activeBars >= 2
                                ? "bg-[#22c55e]"
                                : "bg-[#020426]"
                          }`}
                        />
                        <span
                          className={`h-3 w-[6px] rounded-[5px] transition-colors duration-300 ${
                            tuned
                              ? "bg-[#020426]"
                              : activeBars >= 3
                                ? "bg-[#22c55e]"
                                : activeBars >= 2
                                  ? "bg-[rgba(2,4,38,0.2)]"
                                  : "bg-[#020426]"
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1 leading-[1.2] text-[#030426]">
                        <p className="text-[14px] font-medium" style={{ fontFamily: FONT }}>
                          Signal Strength: {signalStrength}%
                        </p>
                        {tuned ? (
                          <p
                            className="flex flex-wrap items-center gap-1 text-[12px] font-normal"
                            style={{ fontFamily: FONT }}
                          >
                            <span>You can now calibrate your signal. Press</span>
                            <IconImg src={pulseIcon} className="size-[15px] brightness-0" />
                            <span>to calibrate.</span>
                          </p>
                        ) : (
                          <p className="text-[12px] font-normal" style={{ fontFamily: FONT }}>
                            {remaining === 1
                              ? "Add 1 more detail to hit 100%."
                              : `Add ${remaining} more details to hit 100%.`}
                          </p>
                        )}
                      </div>
                    </div>
                    {tuned ? null : (
                      <button
                        type="button"
                        onClick={() => {
                          if (!homeDone) setTuneOpen(true);
                          else if (!locationDone) setLocationOpen(true);
                          else {
                            setPulseOpen(false);
                            setIntentOpen(true);
                          }
                        }}
                        className="flex h-9 shrink-0 items-center justify-center rounded-[36px] bg-[#030426] px-4 py-2"
                      >
                        <span
                          className="text-[13px] leading-[1.4] text-[#fefefe]"
                          style={{ fontFamily: FONT }}
                        >
                          Complete
                        </span>
                      </button>
                    )}
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <AnimatePresence initial={false} mode="sync">
                {screen === "photo" ? (
                  <motion.div
                    key="photo-bg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-[28px]"
                  >
                    <img
                      alt=""
                      src={dropPhoto}
                      className="absolute inset-0 size-full rounded-[28px] object-cover"
                      draggable={false}
                    />
                    <div className="absolute inset-0 rounded-[28px] bg-black/20" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty-bg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="absolute inset-0"
                  >
                    <div
                      className={`pointer-events-none absolute inset-x-0 top-0 z-[1] flex flex-col items-center overflow-hidden rounded-b-[24px] border border-[#f7f6f2] border-t-0 transition-colors duration-300 ${
                        isLightMode ? "bg-[#dddcdb]" : "bg-transparent"
                      }`}
                    >
                      <div className="flex w-full flex-col items-center gap-5 px-4 pb-3 pt-6">
                        <p
                          className={`w-full text-center text-[16px] font-medium leading-[1.4] transition-colors duration-300 ${
                            isLightMode ? "text-[#020426]" : "text-[#f7f6f2]"
                          }`}
                          style={{ fontFamily: FONT }}
                        >
                          The Daily 3 Philosophy
                        </p>
                        <p
                          className={`max-w-[248px] text-center text-[13px] font-normal leading-[1.4] transition-colors duration-300 ${
                            isLightMode ? "text-[#020426]" : "text-[#f7f6f2]"
                          }`}
                          style={{ fontFamily: FONT }}
                        >
                          No infinite scrolling. Just&nbsp;3 highly calibrated matches&nbsp;every 24
                          hours. Each action you take trains your&nbsp;Signal&nbsp;for better matches
                          tomorrow.
                        </p>
                        <img
                          alt=""
                          src={philosophyDivider}
                          className={`h-[3px] w-[64.5px] max-w-none object-contain ${
                            isLightMode ? "" : "brightness-200"
                          }`}
                          draggable={false}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setScreen("photo");
                      }}
                      className={`absolute inset-0 z-0 flex flex-col items-center justify-center gap-2 px-3 pt-24 transition active:scale-[0.995] ${
                        isLightMode ? "hover:bg-black/[0.03]" : "hover:bg-white/[0.03]"
                      }`}
                      aria-label="Tap to upload photo"
                    >
                      <IconImg
                        src={cameraIcon}
                        className={`size-5 ${isLightMode ? "" : "brightness-0 invert"}`}
                      />
                      <div className="flex w-full flex-col items-center gap-0.5 text-center">
                        <p
                          className={`w-full text-[13px] leading-[1.4] transition-colors duration-300 ${
                            isLightMode ? "text-[#030422]" : "text-[rgba(247,246,242,0.8)]"
                          }`}
                          style={{ fontFamily: FONT }}
                        >
                          Help others recognise you
                        </p>
                        <p
                          className={`w-full text-[11px] leading-[1.4] transition-colors duration-300 ${
                            isLightMode
                              ? "text-[rgba(2,3,29,0.6)]"
                              : "text-[rgba(247,246,242,0.8)]"
                          }`}
                          style={{ fontFamily: FONT }}
                        >
                          Tap to upload photo
                        </p>
                      </div>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {pulseOpen ? (
                <PulseLiveOverlay
                  onClose={() => setPulseOpen(false)}
                  onGoToRadar={onGoToRadar}
                  onGoToProfile={onGoToProfile}
                />
              ) : null}

              {screen === "photo" ? (
                <div className="pointer-events-none absolute left-3 top-1/2 z-[25] -translate-y-1/2">
                  <div className="pointer-events-auto">
                    <SignalRailTools
                      direction="col"
                      homeDone={homeDone}
                      locationDone={locationDone}
                      intentDone={intentDone}
                      intentOpen={intentOpen}
                      tuned={tuned}
                      onHome={() => setTuneOpen(true)}
                      onLocation={() => setLocationOpen(true)}
                      onIntent={() => {
                        setPulseOpen(false);
                        setIntentOpen((open) => !open);
                      }}
                    />
                  </div>
                </div>
              ) : null}

              <div className="relative z-[1] mt-auto flex w-full items-end justify-between pb-0.5">
                {screen === "photo" ? (
                  <>
                    {tuned && !intentOpen ? (
                      <div className="pointer-events-none absolute inset-x-0 bottom-10 z-[2] flex justify-center">
                        <div className="crcle-signal-live-pill relative flex items-center gap-1 px-3 py-1">
                          <div aria-hidden className="crcle-signal-live-frost" />
                          <span className="relative z-[1] size-2 shrink-0 rounded-full bg-[#22c55e] shadow-[0_0_6px_rgba(34,197,94,0.85)]" aria-hidden />
                          <span
                            className="relative z-[1] text-[11px] leading-[1.4] text-[#22c55e]"
                            style={{ fontFamily: FONT }}
                          >
                            {pulseLive ? "Signal Live" : "Activating..."}
                          </span>
                        </div>
                      </div>
                    ) : null}
                    <div className="flex w-full items-center justify-center gap-2">
                      <span className="h-1.5 w-6 rounded-full bg-white" />
                      <span className="size-1.5 rounded-full bg-white/40" />
                      <span className="size-1.5 rounded-full bg-white/40" />
                    </div>
                    <div className="absolute bottom-0 right-0 z-[25]">
                      <OverlayToolButton
                        ariaLabel="Pulse"
                        size={36}
                        soft={!tuned || pulseLive || pulseOpen}
                        green={tuned && !pulseLive && !pulseOpen}
                        onClick={() => {
                          if (!tuned) return;
                          setIntentOpen(false);
                          setPulseOpen((open) => {
                            const next = !open;
                            if (next) setPulseLive(true);
                            return next;
                          });
                        }}
                      >
                        <IconImg src={pulseIcon} className="size-6" />
                      </OverlayToolButton>
                    </div>
                  </>
                ) : null}
              </div>
            </div>

            <FooterSignal
              tone={screen === "photo" ? "live" : "neutral"}
              activeBars={activeBars}
              isLight={isLightMode}
              pulsing={tuned && !pulseLive}
            />
          </div>

          {!onboardingOpen ? (
            <CrclePrimaryDock
              active="signal"
              onProfile={onGoToProfile}
              onMessages={onGoToMessages}
              onRadar={onGoToRadar}
              onSignalHome={() => {}}
            />
          ) : null}

          <AnimatePresence>
            {onboardingOpen ? (
              <SignalOnboarding onClose={dismissOnboarding} onContinue={dismissOnboarding} />
            ) : null}
          </AnimatePresence>
          {touch && !demoPaused && !codeOn ? (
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
          <PhoneDevInspection active={codeOn} screenRef={screenRef} />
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
    </div>
  );
}

/* ——— Signal Onboarding (Figma 322:118233 / overlay 322:118280) ——— */

function SignalOnboarding({
  onClose,
  onContinue,
}: {
  onClose: () => void;
  onContinue: () => void;
}) {
  return (
    <CrclePhoneOverlay
      zClass="z-[63]"
      scrim="dense"
      className="pointer-events-auto"
      aria-modal="true"
      aria-labelledby="signal-onboarding-title"
    >
      <div className="flex min-h-0 flex-1 flex-col px-9 pb-11 pt-[112px]">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-[12px] flex w-full shrink-0 flex-col items-end">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close onboarding"
              className="crcle-glass-btn relative flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[24px] px-2 py-0.5"
            >
              <div className="dock-glass-lens opacity-40" aria-hidden />
              <IconImg src={closeAddIcon} className="relative z-[1] size-6" />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain">
            <SignalOnboardingFeature
              icon={<MiniSignalBars />}
              title="The Signal"
              body="How you are recommended. This is your active beacon in the app. It controls how you show up to others and dictates who you cross paths with based on your daily settings."
            />
            <SignalOnboardingFeature
              icon={<IconImg src={signalPrivacyIcon} className="size-4" />}
              title="Privacy Features"
              body="How you control visibility. Total control over who sees you. Toggle Incognito mode or adjust your active status straight from your signal to vanish from the radar instantly."
            />
            <SignalOnboardingFeature
              icon={<IconImg src={signalPulseIcon} className="size-4" />}
              title="The Pulse"
              body="Your call to action. Think of the Pulse button as your master ignition. Tapping it activates your signal and pushes your profile live into the network."
            />
            <SignalOnboardingFeature
              icon={<IntentGlyph />}
              title="Intent Settings"
              body="How you declare purpose. Set romantic, professional, social, or balanced intents so matches understand why you're signaling before a conversation starts."
              showDivider={false}
            />
          </div>
        </div>

        <div className="mt-auto flex shrink-0 flex-col items-center gap-[18px] pt-6">
          <p
            id="signal-onboarding-title"
            className="w-full text-center text-[14px] font-medium leading-[21px] text-[#f7f6f2]"
            style={{ fontFamily: FONT }}
          >
            Signal Features
          </p>
          <button
            type="button"
            data-demo-target="signal-continue"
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

function SignalOnboardingFeature({
  icon,
  title,
  body,
  showDivider = true,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  showDivider?: boolean;
}) {
  return (
    <div className="flex w-full shrink-0 flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="flex size-4 shrink-0 items-center justify-center">{icon}</div>
        <p
          className="min-w-0 text-[15px] font-normal leading-[1.2] text-[#f7f6f2]"
          style={{ fontFamily: FONT }}
        >
          {title}
        </p>
      </div>
      <p
        className="text-[13px] font-light leading-[1.4] text-[rgba(247,246,242,0.6)]"
        style={{ fontFamily: FONT }}
      >
        {body}
      </p>
      {showDivider ? (
        <img
          alt=""
          src={signalDividerIcon}
          className="mt-1 h-px w-[168px] max-w-none object-contain opacity-80"
          draggable={false}
        />
      ) : null}
    </div>
  );
}

function MiniSignalBars() {
  return (
    <div className="flex items-center gap-[2.2px]" aria-hidden>
      <span className="h-[8.2px] w-[4.1px] rounded-[3.5px] bg-[#f7f6f2]" />
      <span className="h-[13.7px] w-[4.4px] rounded-[3.5px] bg-[#f7f6f2]" />
      <span className="h-[8.2px] w-[4.1px] rounded-[3.5px] bg-[#f7f6f2]" />
    </div>
  );
}

function IntentGlyph() {
  return (
    <div className="relative flex h-5 w-[23px] items-center justify-between" aria-hidden>
      <div className="flex h-full flex-col items-start justify-between">
        <IconImg src={radarHeartIcon} className="size-[9px]" />
        <IconImg src={radarLaptopIcon} className="h-[8px] w-[9px]" />
      </div>
      <div className="flex flex-col items-center gap-[1.1px]">
        <span className="size-[2.5px] rounded-full bg-[#f7f6f2]/70" />
        <span className="size-[2.5px] rounded-full bg-[#f7f6f2]/70" />
        <span className="size-[2.5px] rounded-full bg-[#f7f6f2]/70" />
      </div>
      <div className="flex h-full flex-col items-center justify-between">
        <IconImg src={radarYinIcon} className="size-[9px]" />
        <IconImg src={radarFireIcon} className="size-[8px]" />
      </div>
    </div>
  );
}

function OverlayToolButton({
  children,
  ariaLabel,
  onClick,
  size = 46,
  soft = false,
  lit = false,
  green = false,
  complete = false,
}: {
  children: ReactNode;
  ariaLabel: string;
  onClick?: () => void;
  size?: number;
  soft?: boolean;
  lit?: boolean;
  green?: boolean;
  complete?: boolean;
}) {
  const rimId = `signal-overlay-rim-${ariaLabel.toLowerCase().replace(/\s+/g, "-")}`;
  const mid = size / 2;
  const radius = mid - 1.5;

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={green || complete || lit || undefined}
      onClick={onClick}
      className={`crcle-intent-chip relative z-[1] flex shrink-0 items-center justify-center rounded-full p-1${
        soft ? " crcle-intent-chip--soft" : ""
      }${green ? " is-green" : complete ? " is-complete" : lit ? " is-lit" : ""}`}
      style={{ width: size, height: size }}
    >
      <span aria-hidden className="crcle-intent-chip__frost" />
      {/* Glass crescent rim — completed chips get a solid green outline */}
      <svg
        aria-hidden
        viewBox={`0 0 ${size} ${size}`}
        className="pointer-events-none absolute inset-0 z-0 size-full"
      >
        <defs>
          <linearGradient
            id={rimId}
            x1={size * 0.11}
            y1={size * 0.065}
            x2={size * 0.89}
            y2={size * 0.935}
            gradientUnits="userSpaceOnUse"
          >
            {green ? (
              <>
                <stop offset="0%" stopColor="#b8ffd2" stopOpacity="1" />
                <stop offset="42%" stopColor="#0fc950" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0fc950" stopOpacity="0.2" />
              </>
            ) : complete ? (
              <>
                <stop offset="0%" stopColor="#0fc950" stopOpacity="1" />
                <stop offset="100%" stopColor="#0fc950" stopOpacity="1" />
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
          cx={mid}
          cy={mid}
          r={radius}
          fill="none"
          stroke={`url(#${rimId})`}
          strokeWidth={complete ? "2" : "1.5"}
          strokeLinecap="round"
        />
      </svg>
      <span className="crcle-intent-chip__icon relative z-[1] flex items-center justify-center">
        {children}
      </span>
    </button>
  );
}

const TUNE_INTENTS: {
  id: RadarIntent;
  src: string;
  title: string;
  subtitle: string;
}[] = [
  { id: "social", src: intentFireIcon, title: "The Seeker", subtitle: "Energy alignment" },
  { id: "romantic", src: intentHeartIcon, title: "The Romantic", subtitle: "Love Oriented" },
  { id: "balanced", src: intentYinYangIcon, title: "The Balanced", subtitle: "See what clicks" },
  { id: "professional", src: intentLaptopIcon, title: "The Builder", subtitle: "Network & grow" },
];

/** Untitled 24:10888 / CRCLE 355:354833 — Tune Intent sheet, same hover as Location Required. */
function IntentSettingsOverlay({
  selectedIntent,
  onSave,
  onClose,
}: {
  selectedIntent: RadarIntent | null;
  onSave: (intent: RadarIntent) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<RadarIntent | null>(selectedIntent);

  return (
    <CrclePhoneOverlay
      zClass="z-[60]"
      scrim="mist"
      contentClassName="items-center justify-center"
      aria-modal="true"
      aria-labelledby="tune-intent-title"
    >
      <button
        type="button"
        aria-label="Dismiss intent settings"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div className="relative z-[1] flex h-[421px] w-[290px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-[rgba(247,246,242,0.2)] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)]">
        <div aria-hidden className="crcle-sheet-frost--tune absolute inset-0 rounded-[inherit]" />
        <div className="relative z-[1] flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.1)] px-3 pb-[13px] pt-3">
              <span className="size-5 shrink-0" aria-hidden />
              <p
                id="tune-intent-title"
                className="min-w-0 flex-1 text-center text-[14px] font-medium leading-[1.4] text-white"
                style={{ fontFamily: FONT }}
              >
                Tune Intent
              </p>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[rgba(255,255,255,0.1)]"
              >
                <IconImg src={locusCloseIcon} className="size-3 brightness-0 invert" />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col items-center justify-between px-3 pb-4 pt-3">
              <div className="flex h-2 w-[17px] items-center justify-center gap-[5px]" aria-hidden>
                <span className="size-1 rounded-full bg-[rgba(247,246,242,0.45)]" />
                <span className="size-1 rounded-full bg-[rgba(247,246,242,0.45)]" />
              </div>
              <p
                className="w-full text-center text-[11px] font-normal leading-[1.4] text-[#b1b1bc]"
                style={{ fontFamily: FONT }}
              >
                Define what you&apos;re seeking
              </p>
              <div className="grid w-full grid-cols-2 gap-2">
                {TUNE_INTENTS.map((item) => {
                  const active = draft === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={item.title}
                      aria-pressed={active}
                      onClick={() => setDraft(item.id)}
                      className={`flex min-h-[110px] flex-col items-center rounded-2xl border border-[rgba(247,246,242,0.4)] px-3 py-4 ${
                        active ? "justify-center gap-2 bg-[rgba(255,255,255,0.2)]" : "justify-between"
                      }`}
                    >
                      <img
                        alt=""
                        src={item.src}
                        className="size-6 object-contain"
                        draggable={false}
                      />
                      <span className="flex w-full flex-col items-center text-center leading-[1.2] text-[#f7f6f2]">
                        <span
                          className="w-full text-[14px] font-semibold tracking-[0.4px]"
                          style={{ fontFamily: FONT }}
                        >
                          {item.title}
                        </span>
                        <span
                          className="w-full text-[10px] font-normal tracking-[-0.15px]"
                          style={{ fontFamily: FONT }}
                        >
                          {item.subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={!draft}
                onClick={() => {
                  if (!draft) return;
                  onSave(draft);
                }}
                className="flex w-full items-center justify-center rounded-[36px] bg-[#f7f6f2] px-[46px] py-1.5 disabled:opacity-40"
              >
                <span
                  className="text-center text-[16px] font-normal leading-[1.2] text-[#030426]"
                  style={{ fontFamily: FONT }}
                >
                  Save Intent
                </span>
              </button>
            </div>
        </div>
      </div>
    </CrclePhoneOverlay>
  );
}

/** Untitled 28:20859 — You're all set sheet after Pulse. Photo stays sharp. */
function PulseLiveOverlay({
  onClose,
  onGoToRadar,
  onGoToProfile,
}: {
  onClose: () => void;
  onGoToRadar?: () => void;
  onGoToProfile?: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label="Close pulse"
        onClick={onClose}
        className="absolute inset-0 z-20 rounded-[28px]"
      />
      <div
        className="pointer-events-none absolute inset-x-[7px] top-2 z-[30] flex flex-col items-center gap-3"
        role="dialog"
        aria-label="You're all set"
      >
        <div className="pointer-events-auto relative w-full overflow-hidden rounded-[24px] border border-[rgba(253,252,251,0.7)]">
        <div
          aria-hidden
          className="absolute inset-0 rounded-[inherit]"
          style={{
            background: "rgba(2, 2, 23, 0.3)",
            backdropFilter: "blur(6px) saturate(140%)",
            WebkitBackdropFilter: "blur(6px) saturate(140%)",
          }}
        />
        <div className="relative z-[1] flex w-full flex-col">
          <div className="flex w-full flex-col gap-2 px-4 pb-2 pt-5">
            <p
              className="w-full text-center text-[16px] font-medium leading-[1.4] text-[#f7f6f2]"
              style={{ fontFamily: FONT }}
            >
              You&apos;re all set
            </p>
            <p
              className="w-full text-center text-[13px] font-normal leading-[1.4] text-[#f7f6f2]"
              style={{ fontFamily: FONT }}
            >
              Your profile is locked in for the next drop. Sit tight, your new matches will appear
              when the timer runs out.
            </p>
          </div>
          <div className="flex w-full flex-col items-center gap-2.5 p-3 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToRadar?.();
              }}
              className="flex w-full items-center justify-center rounded-full bg-[#020217] px-3 py-2"
            >
              <span
                className="text-[15px] leading-[21px] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                Go to recommendations
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToProfile?.();
              }}
              className="w-full text-center text-[11px] leading-[1.4] text-[rgba(247,246,242,0.6)]"
              style={{ fontFamily: FONT }}
            >
              Go back to profile
            </button>
            <span aria-hidden className="mt-0.5 h-px w-[66.5px] rounded-full bg-[rgba(247,246,242,0.35)]" />
          </div>
        </div>
        </div>
      </div>
    </>
  );
}

function SignalRailTools({
  direction = "col",
  homeDone,
  locationDone,
  intentDone,
  intentOpen,
  tuned = false,
  onHome,
  onLocation,
  onIntent,
}: {
  direction?: "col" | "row";
  homeDone: boolean;
  locationDone: boolean;
  intentDone: boolean;
  intentOpen: boolean;
  tuned?: boolean;
  onHome: () => void;
  onLocation: () => void;
  onIntent: () => void;
}) {
  return (
    <div
      className={`flex items-center gap-1.5 ${direction === "row" ? "flex-row" : "flex-col"}`}
    >
      <OverlayToolButton ariaLabel="Home" complete={homeDone && !tuned} onClick={onHome}>
        <IconImg src={navHomeIcon} className="size-6" />
      </OverlayToolButton>
      <OverlayToolButton ariaLabel="Location" onClick={onLocation} complete={locationDone && !tuned}>
        <IconImg src={locationIcon} className="size-6" />
      </OverlayToolButton>
      <OverlayToolButton
        ariaLabel="Intent"
        complete={(intentOpen || intentDone) && !tuned}
        onClick={onIntent}
      >
        <div className="flex items-center gap-[2.9px]">
          <span className="h-[12.3px] w-[4.8px] rounded-[4.7px] border border-[#f7f6f2] bg-[#f7f6f2]" />
          <span className="h-[20.4px] w-[5.2px] rounded-[4.7px] bg-[#f7f6f2]" />
          <span className="h-[12.3px] w-[4.8px] rounded-[4.7px] border border-[#f7f6f2] bg-[#f7f6f2]" />
        </div>
      </OverlayToolButton>
    </div>
  );
}

/* ——— Location Required (Figma 986:85539) — stage 2 → second signal bar ——— */

function LocationRequiredModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: () => void;
}) {
  const [useCurrent, setUseCurrent] = useState(false);
  const [allowVisible, setAllowVisible] = useState(true);

  return (
    <CrclePhoneOverlay
      zClass="z-[60]"
      scrim="mist"
      contentClassName="items-center justify-center"
      aria-modal="true"
      aria-labelledby="location-required-title"
    >
      <button
        type="button"
        aria-label="Dismiss location modal"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div className="relative z-[1] mx-3 w-full max-w-[387px] overflow-hidden rounded-[24px] border border-[rgba(255,255,255,0.2)] p-px shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)]">
        <div aria-hidden className="crcle-sheet-frost--dark absolute inset-0 rounded-[inherit]" />
        <div className="relative z-[1] flex w-full flex-col">
        <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.1)] px-3 pb-[13px] pt-3">
          <p
            id="location-required-title"
            className="min-w-0 flex-1 text-center text-[14px] font-medium leading-[1.4] text-white"
            style={{ fontFamily: FONT }}
          >
            Location Required
          </p>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[rgba(255,255,255,0.1)]"
          >
            <IconImg src={locusCloseIcon} className="size-4 brightness-0 invert" />
          </button>
        </div>

        <div className="flex w-full flex-col items-center overflow-hidden p-3">
          <div className="flex w-full flex-col gap-4">
            <p
              className="w-full text-center text-[13px] leading-[1.4] text-[#b1b1bc]"
              style={{ fontFamily: FONT }}
            >
              Set where you&apos;ll be dropping in from.
            </p>

            <div className="relative h-[211px] w-full overflow-hidden rounded-2xl p-2">
              <img
                alt=""
                src={locationMapImg}
                className="absolute inset-0 size-full rounded-2xl object-cover"
                draggable={false}
              />
              <div className="absolute inset-0 rounded-2xl bg-[rgba(2,4,38,0.1)]" />
              <span className="absolute left-[72px] top-[84px] z-[1] flex items-center gap-1 rounded-bl-[4px] rounded-br-[24px] rounded-tl-xl rounded-tr-[24px] bg-[#05f] py-0.5 pl-1.5 pr-2">
                <span className="size-0.5 rounded-full bg-white" />
                <span
                  className="text-[11px] leading-[1.4] text-[#fefefe]"
                  style={{ fontFamily: FONT }}
                >
                  Holland Park
                </span>
              </span>
              <img
                alt=""
                src={mapPinPreciseIcon}
                className="absolute left-[72px] top-[107px] z-[1] size-2.5"
                draggable={false}
              />
            </div>

            <div className="flex w-full flex-col gap-2">
              <button
                type="button"
                onClick={() => setUseCurrent((v) => !v)}
                aria-pressed={useCurrent}
                className="flex w-full items-center justify-between rounded-[24px] border border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.1)] py-[9px] pl-[13px] pr-[11px]"
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <IconImg src={locusSendLightIcon} className="size-4" />
                  <span
                    className="min-w-0 flex-1 text-left text-[16px] leading-[1.4] text-white"
                    style={{ fontFamily: FONT }}
                  >
                    Use current location
                  </span>
                </span>
                <span
                  className={`relative flex h-6 w-[46px] shrink-0 items-center rounded-full p-0.5 transition-colors ${
                    useCurrent ? "justify-end bg-[#0fc950]/80" : "justify-start bg-[rgba(255,255,255,0.2)]"
                  }`}
                  aria-hidden
                >
                  <span className="size-5 rounded-full bg-white" />
                </span>
              </button>

              <div className="flex w-full gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-bl-[24px] rounded-br-xl rounded-tl-[24px] rounded-tr-xl border border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.2)] py-[9px] pl-[13px] pr-[11px]">
                  <IconImg src={locusPinIcon} className="size-[14px] brightness-0 invert opacity-70" />
                  <span
                    className="min-w-0 flex-1 text-[13px] leading-[1.4] text-[rgba(255,255,255,0.5)]"
                    style={{ fontFamily: FONT }}
                  >
                    London
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2 rounded-bl-xl rounded-br-[24px] rounded-tl-xl rounded-tr-[24px] border border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.2)] py-[9px] pl-[13px] pr-[11px]">
                  <IconImg src={radarIcon} className="size-[14px] brightness-0 invert opacity-70" />
                  <span
                    className="text-[13px] leading-[1.4] text-[rgba(255,255,255,0.5)]"
                    style={{ fontFamily: FONT }}
                  >
                    20 Miles
                  </span>
                  <IconImg
                    src={arrowChevronIcon}
                    className="size-3 rotate-90 brightness-0 invert opacity-60"
                  />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAllowVisible((v) => !v)}
              aria-pressed={allowVisible}
              className="flex w-full items-center gap-2"
            >
              <span
                className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                  allowVisible
                    ? "border-white bg-white"
                    : "border-[rgba(255,255,255,0.5)] bg-transparent"
                }`}
                aria-hidden
              >
                {allowVisible ? (
                  <span className="size-1.5 rounded-full bg-[#02031d]" />
                ) : null}
              </span>
              <span
                className="min-w-0 flex-1 text-left text-[13px] leading-[1.4] text-white"
                style={{ fontFamily: FONT }}
              >
                Allow users to see your location
              </span>
            </button>

            <div className="flex w-full flex-col gap-2">
              <div className="flex w-full flex-col items-center">
                <button
                  type="button"
                  aria-label="Save location"
                  onClick={onSave}
                  className="rounded-full bg-[#020426] px-[52px] py-2"
                >
                  <span
                    className="text-[15px] leading-[21px] text-[#f7f6f2]"
                    style={{ fontFamily: FONT }}
                  >
                    Save
                  </span>
                </button>
              </div>
              <p
                className="w-full text-center text-[11px] leading-[1.4] text-[#b1b1bc]"
                style={{ fontFamily: FONT }}
              >
                Enable location to go live
              </p>
            </div>
          </div>
        </div>
        </div>
      </div>
    </CrclePhoneOverlay>
  );
}

function FooterSignal({
  tone,
  activeBars = 0,
  isLight = false,
  pulsing = false,
}: {
  tone: "neutral" | "live";
  activeBars?: number;
  isLight?: boolean;
  pulsing?: boolean;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-4 px-3">
      <SignalBars tone={tone} activeBars={activeBars} isLight={isLight} pulsing={pulsing} />
      <p
        className="max-w-[392px] text-center text-[11px] leading-[1.4] text-[#b1b1bc]"
        style={{ fontFamily: FONT }}
      >
        {activeBars >= 3 || (tone !== "live" && isLight) ? (
          <>
            Your tuned signal will broadcast to compatible users.
            <br />
            The algorithm calibrates high-fidelity matches based on your frequency
          </>
        ) : (
          <>Your signal will connect you with compatible users nearby when your drop goes live.</>
        )}
      </p>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="relative z-20 mx-auto flex h-[62px] w-[84%] shrink-0 items-end justify-between px-2 pb-[10px] text-[var(--crcle-fg)]">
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

/** Figma Frame 2147225187 — Default → Variant7 height cycle (middle stays full). */
const SIGNAL_FRAMES: readonly [number, number, number][] = [
  [18.4, 30.6, 18.4],
  [10, 30.6, 18.4],
  [18.4, 30.6, 11],
  [15, 30.6, 18.4],
  [18.4, 30.6, 8],
  [7, 30.6, 15],
  [14, 30.6, 15],
];
const SIGNAL_WIDTHS = [9, 9.2, 9] as const;
/** 200ms hold per Figma variant + soft morph into the next */
const SIGNAL_HOLD_S = 0.2;
const SIGNAL_MOVE_S = 0.55;
const SIGNAL_STEP_S = SIGNAL_HOLD_S + SIGNAL_MOVE_S;

function buildSignalKeyframes(barIndex: number) {
  const heights: number[] = [];
  const times: number[] = [];
  const n = SIGNAL_FRAMES.length;
  const total = n * SIGNAL_STEP_S;

  for (let i = 0; i < n; i++) {
    const holdStart = (i * SIGNAL_STEP_S) / total;
    const holdEnd = (i * SIGNAL_STEP_S + SIGNAL_HOLD_S) / total;
    const h = SIGNAL_FRAMES[i][barIndex];
    heights.push(h);
    times.push(holdStart);
    heights.push(h);
    times.push(holdEnd);
  }

  // Close the loop gently back to the first frame
  heights.push(SIGNAL_FRAMES[0][barIndex]);
  times.push(1);

  return { heights, times, duration: total };
}

/** Built once so framer-motion gets stable keyframe arrays across renders. */
const SIGNAL_KEYFRAMES = [0, 1, 2].map(buildSignalKeyframes);

function SignalBars({
  tone = "neutral",
  activeBars = 0,
  isLight = false,
  pulsing = false,
}: {
  tone?: "neutral" | "live";
  activeBars?: number;
  isLight?: boolean;
  pulsing?: boolean;
}) {
  // Drive the bars with the imperative `animate` rather than <motion.span>:
  // inside the project accordion's <AnimatePresence initial={false}>, framer
  // skips repeating keyframe loops on motion components, which froze the bars.
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    const controls = SIGNAL_KEYFRAMES.map(({ heights, times, duration }, i) => {
      const el = barRefs.current[i];
      if (!el) return null;
      return animate(el, { height: heights }, {
        duration,
        repeat: Infinity,
        ease: "easeInOut",
        times,
      });
    });
    return () => controls.forEach((control) => control?.stop());
  }, [tone, activeBars, isLight, pulsing]);

  const bars = (
    <div className="relative z-[1] flex h-[30.6px] items-center gap-[4.9px]" aria-hidden>
      {SIGNAL_WIDTHS.map((width, i) => {
        const lit = i < activeBars;
        const barClass = lit
          ? "bg-[#0fc950]"
          : tone === "live"
            ? "bg-[rgba(15,201,80,0.2)]"
            : isLight
              ? "bg-black/20"
              : "bg-[rgba(247,246,242,0.3)]";
        return (
          <span
            key={`${tone}-${activeBars}-${isLight}-${i}`}
            ref={(el) => {
              barRefs.current[i] = el;
            }}
            className={`block shrink-0 rounded-[8px] ${barClass}`}
            style={{ width, height: SIGNAL_KEYFRAMES[i].heights[0] }}
          />
        );
      })}
    </div>
  );

  if (!pulsing) return bars;

  return (
    <div className="relative flex size-[54px] items-center justify-center overflow-visible" aria-hidden>
      {/* Untitled 28:20978 — concentric rings ping until Pulse is pressed. */}
      {[0, 0.7].map((delay) => (
        <span key={delay} className="pointer-events-none absolute left-0 top-0">
          <motion.span
            className="flex origin-center"
            initial={{ opacity: 0.85, scale: 0.82 }}
            animate={{ opacity: [0.85, 0], scale: [0.82, 1.42] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeOut", delay }}
          >
            <img alt="" src={signalRingOuter} className="max-w-none" draggable={false} />
          </motion.span>
        </span>
      ))}
      {bars}
      <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.span
          className="flex origin-center"
          animate={{ opacity: [0.45, 1, 0.45], scale: [0.88, 1.08, 0.88] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <img alt="" src={signalRingInner} className="max-w-none" draggable={false} />
        </motion.span>
      </span>
    </div>
  );
}

function IconImg({ src, className = "size-6" }: { src: string; className?: string }) {
  return (
    <div className={`relative shrink-0 overflow-hidden ${className}`}>
      <img alt="" src={src} className="absolute inset-0 size-full max-w-none object-contain" draggable={false} />
    </div>
  );
}

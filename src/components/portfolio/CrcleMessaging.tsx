import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import alexPortrait from "@/assets/crcle/alex-portrait.png";
import avatarImg from "@/assets/crcle/avatar.png";
import emmaPortrait from "@/assets/crcle/emma-rodriguez-portrait.jpg";
import jordanPortrait from "@/assets/crcle/jordan-ellis-portrait.png";
import mayaPortrait from "@/assets/crcle/maya-okonkwo-portrait.jpg";
import sarahPortrait from "@/assets/crcle/sarah-chen-portrait.png";
import batteryIcon from "@/assets/crcle/battery.svg";
import cellularIcon from "@/assets/crcle/cellular.svg";
import chatCameraIcon from "@/assets/crcle/chat/camera.svg";
import chatCrosshairIcon from "@/assets/crcle/chat/crosshair.svg";
import chatMicIcon from "@/assets/crcle/chat/mic.svg";
import chatPhotoIcon from "@/assets/crcle/chat/photo.svg";
import chatPlusIcon from "@/assets/crcle/chat/plus.svg";
import crcleLogo from "@/assets/crcle/crcle-logo.svg";
import heartIcon from "@/assets/crcle/heart.svg";
import laptopBadgeIcon from "@/assets/crcle/signal/laptop-badge.svg";
import notificationBg from "@/assets/crcle/notification-bg.svg";
import chatHeaderPattern from "@/assets/crcle/chat-header-pattern.png";
import chatHeaderGlowDark from "@/assets/crcle/chat-header-glow-dark.svg";
import chatHeaderOrbLg from "@/assets/crcle/chat-header-orb-lg.svg";
import chatHeaderOrbSm from "@/assets/crcle/chat-header-orb-sm.svg";
import chatHeaderBlobA from "@/assets/crcle/chat-header-blob-a.svg";
import chatHeaderBlobB from "@/assets/crcle/chat-header-blob-b.svg";
import chatHeaderBlobC from "@/assets/crcle/chat-header-blob-c.svg";
import chatHeaderBlobD from "@/assets/crcle/chat-header-blob-d.svg";
import chatDotsIcon from "@/assets/crcle/onboarding/chat-dots.svg";
import closeAddIcon from "@/assets/crcle/onboarding/close-add.svg";
import listIcon from "@/assets/crcle/onboarding/list.svg";
import message2Icon from "@/assets/crcle/onboarding/message-2.svg";
import onboardLaptopIcon from "@/assets/crcle/onboarding/laptop-mini.svg";
import userFilledIcon from "@/assets/crcle/onboarding/user-filled.svg";
import serenaPortrait from "@/assets/crcle/serena-portrait.png";
import wifiIcon from "@/assets/crcle/wifi.svg";
import { ChatListItem, type ChatConversation } from "@/components/portfolio/ChatListItem";
import { useCrcleCaseStudyChrome } from "@/components/portfolio/CrcleCaseStudyChrome";
import { DemoToolbar } from "@/components/portfolio/CrcleDemoToolbar";
import { PhoneDevInspection } from "@/components/portfolio/inspect/PhoneDevInspection";
import { useCaseStudyDevInspect } from "@/components/portfolio/useCaseStudyDevInspect";
import { useCrcleDevInspectLayer } from "@/components/portfolio/useCrcleDevInspectLayer";
import { CrclePhoneFrame, CrcleThemeToggle } from "@/components/portfolio/CrclePhoneFrame";
import { useCrcleCaseStudyAppearance } from "@/components/portfolio/useCrcleCaseStudyAppearance";
import { useCrcleBroadcast } from "@/components/portfolio/crcleBroadcast";
import {
  AREA_CONNECTED_DELAY_MS,
  AreaNotificationsButton,
  InTheAreaDropdown,
  NearbyConnectionModal,
  type AreaPanelPhase,
  type NearbySheetStep,
} from "@/components/portfolio/InTheAreaPanel";
import { useCrclePhoneLight } from "@/lib/crcle-phone-theme";
import { followCursor } from "@/lib/crcle-demo-point";
import {
  CrcleBackButton,
  CrcleMoreButton,
  CrclePhoneOverlay,
  CrclePrimaryDock,
} from "@/components/portfolio/CrcleChrome";
import {
  SignalInterceptModal,
  type UserProfile,
} from "@/components/portfolio/SignalInterceptModal";
import {
  SignalCard,
  TheLocusDrawer,
  type LocusSignalPayload,
  type SignalCardModel,
} from "@/components/portfolio/TheLocusDrawer";

/**
 * CRCLE Messaging & Signal — multi-state interactive flow (Figma Messaging section).
 * inbox (notifications) → signal gate → active chat, with context menu overlay.
 */

const FONT = "Montserrat, ui-sans-serif, system-ui, sans-serif";
const GLASS =
  "backdrop-blur-xl bg-[rgba(2,3,29,0.55)] border border-[rgba(247,246,242,0.18)]";
const EASE = [0.22, 1, 0.36, 1] as const;
const RECEIVED_SIGNAL_DELAY_MS = 3000;
const DEMO_RECEIVED_SIGNAL: SignalCardModel = {
  id: "locus-demo-received",
  activityId: "icecream",
  activityLabel: "ice cream",
  when: "Tonight",
  timeOfDay: "evening",
  location: "Nearby café",
  status: "pending",
  direction: "received",
};

type Phase = "inbox" | "chat";

/** Demo connection profiles — modal renders any UserProfile. */
const CONNECTION_PROFILES: UserProfile[] = [
  {
    id: "conn-jordan",
    name: "Jordan Ellis",
    username: "@JordanEllis",
    relationshipStatus: "Open",
    orientation: "Queer",
    distance: "1.1km",
    age: 27,
    photoUrl: jordanPortrait,
    matchType: "Purpose Match",
    matchBio: "Building intentional communities and late-night design critiques",
    isVerified: false,
  },
  {
    id: "conn-serena",
    name: "Serena Min",
    username: "@SerenaMin",
    relationshipStatus: "Single",
    orientation: "Hetero",
    distance: "2.4km",
    age: 24,
    photoUrl: serenaPortrait,
    matchType: "Signal Match",
    matchBio: "Looking for high romantic connections",
    isVerified: true,
  },
];

const MOCK_CONVERSATIONS: ChatConversation[] = [
  {
    id: "chat-sarah",
    userName: "Sarah Chen",
    userAvatarUrl: sarahPortrait,
    lastMessage: "Let's catch up next week",
    timestamp: "1d",
    unreadCount: 2,
    isOnline: true,
    showFlame: true,
    messages: [
      {
        id: "m1",
        text: "Hi! I saw your profile and noticed we're both working on design systems. Would love to connect and exchange ideas about component libraries.",
        sentAt: "5h ago",
        fromMe: false,
      },
      {
        id: "m2",
        text: "Hey! How are you?",
        sentAt: "Just now",
        fromMe: true,
      },
    ],
  },
  {
    id: "chat-jordan",
    userName: "Jordan Ellis",
    userAvatarUrl: jordanPortrait,
    lastMessage: "That workshop was wild — coffee soon?",
    timestamp: "3h",
    unreadCount: 1,
    isOnline: true,
    showFlame: true,
    messages: [
      {
        id: "m1",
        text: "That workshop was wild — coffee soon?",
        sentAt: "3h ago",
        fromMe: false,
      },
    ],
  },
  {
    id: "chat-serena",
    userName: "Serena Min",
    userAvatarUrl: serenaPortrait,
    lastMessage: "Glad we matched on signal ✨",
    timestamp: "2m",
    unreadCount: 3,
    isOnline: true,
    showFlame: false,
    messages: [
      {
        id: "m1",
        text: "Glad we matched on signal — your frequency felt right.",
        sentAt: "10m ago",
        fromMe: false,
      },
      {
        id: "m2",
        text: "Same here. Looking forward to talking more.",
        sentAt: "2m ago",
        fromMe: true,
      },
    ],
  },
  {
    id: "chat-maya",
    userName: "Maya Okonkwo",
    userAvatarUrl: mayaPortrait,
    lastMessage: "Sent you the deck",
    timestamp: "1w",
    unreadCount: 0,
    isOnline: false,
    showFlame: true,
    messages: [
      {
        id: "m1",
        text: "Sent you the deck — let me know what you think.",
        sentAt: "1w ago",
        fromMe: false,
      },
    ],
  },
  {
    id: "chat-emma",
    userName: "Emma Rodriguez",
    userAvatarUrl: emmaPortrait,
    lastMessage: "Same venue — should we say hi?",
    timestamp: "2d",
    unreadCount: 1,
    isOnline: true,
    showFlame: false,
    messages: [
      {
        id: "m1",
        text: "Same venue detected — should we say hi in person?",
        sentAt: "2d ago",
        fromMe: false,
      },
    ],
  },
  {
    id: "chat-alex",
    userName: "Alex Hart",
    userAvatarUrl: alexPortrait,
    lastMessage: "You can message each other safely now",
    timestamp: "4d",
    unreadCount: 0,
    isOnline: false,
    showFlame: false,
    messages: [
      {
        id: "m1",
        text: "You're connected — we can message each other safely now.",
        sentAt: "4d ago",
        fromMe: false,
      },
      {
        id: "m2",
        text: "Nice to meet you, Alex.",
        sentAt: "4d ago",
        fromMe: true,
      },
    ],
  },
];

export function CrcleMessaging({
  onGoToProfile,
  onGoToSignalHome,
  onGoToRadar,
}: {
  onGoToProfile?: () => void;
  onGoToSignalHome?: () => void;
  onGoToRadar?: () => void;
} = {}) {
  const caseStudyChrome = useCrcleCaseStudyChrome();
  const caseStudyOpenChat =
    MOCK_CONVERSATIONS.find((conversation) => conversation.id === "chat-jordan") ?? null;
  const [phase, setPhase] = useState<Phase>(caseStudyChrome ? "chat" : "inbox");
  const [menuOpen, setMenuOpen] = useState(false);
  /* Figma 322:118341 — Messaging Hub onboarding over Active Chats */
  const [onboardingOpen, setOnboardingOpen] = useState(!caseStudyChrome);
  const [notificationsOpen, setNotificationsOpen] = useState(!caseStudyChrome);
  const [activeMatch, setActiveMatch] = useState<UserProfile | null>(null);
  const [activeConversation, setActiveConversation] = useState<ChatConversation | null>(() =>
    caseStudyChrome ? caseStudyOpenChat : null,
  );
  const [tab, setTab] = useState<"sent" | "received">("received");
  const [draft, setDraft] = useState("");
  const [isLightMode, toggleLight] = useCrclePhoneLight();
  const caseStudyAppearance = useCrcleCaseStudyAppearance(isLightMode);
  const [broadcastMood] = useCrcleBroadcast();
  const [areaPhase, setAreaPhase] = useState<AreaPanelPhase>("off");
  const [nearbyStep, setNearbyStep] = useState<NearbySheetStep | null>(null);
  const [notifyOverlayOpen, setNotifyOverlayOpen] = useState(false);
  const [locusOpen, setLocusOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [locusDraft, setLocusDraft] = useState<LocusSignalPayload | null>(null);
  const [signalCard, setSignalCard] = useState<SignalCardModel | null>(null);
  const receivedSignalTimer = useRef<number | null>(null);
  const areaConnectedTimer = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [demoPaused, setDemoPaused] = useState(false);
  const [demoRun, setDemoRun] = useState(0);
  const { codeOn, setCodeOn, armDevInspect } = useCaseStudyDevInspect();
  const [touch, setTouch] = useState<{ x: number; y: number; pressing: boolean } | null>(null);
  const demoGen = useRef(0);
  const demoPausedRef = useRef(false);
  demoPausedRef.current = demoPaused;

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
    setNotificationsOpen(false);
    setMenuOpen(false);
    setNotifyOverlayOpen(false);
    setLocusOpen(false);
    setAttachOpen(false);
    setNearbyStep(null);
  }, []);

  useCrcleDevInspectLayer(enterDevInspect);

  const replayDemo = () => {
    setCodeOn(false);
    setDemoPaused(false);
    setDemoRun((n) => n + 1);
  };

  const clearReceivedSignalTimer = useCallback(() => {
    if (receivedSignalTimer.current != null) {
      window.clearTimeout(receivedSignalTimer.current);
      receivedSignalTimer.current = null;
    }
  }, []);

  const scheduleReceivedDemo = useCallback(() => {
    clearReceivedSignalTimer();
    receivedSignalTimer.current = window.setTimeout(() => {
      receivedSignalTimer.current = null;
      setSignalCard((current) => current ?? DEMO_RECEIVED_SIGNAL);
    }, RECEIVED_SIGNAL_DELAY_MS);
  }, [clearReceivedSignalTimer]);

  const openInbox = useCallback(() => {
    setPhase("inbox");
    setMenuOpen(false);
    setOnboardingOpen(false);
    setNotificationsOpen(true);
  }, []);

  const openSignal = useCallback((user: UserProfile) => {
    setActiveMatch(user);
    setMenuOpen(false);
  }, []);

  const declineSignal = useCallback((_userId: string) => {
    setActiveMatch(null);
  }, []);

  const acceptSignal = useCallback((userId: string) => {
    setActiveMatch(null);
    setMenuOpen(false);
    const matched =
      MOCK_CONVERSATIONS.find((c) =>
        userId === "conn-serena" ? c.id === "chat-serena" : c.id === "chat-jordan",
      ) ?? MOCK_CONVERSATIONS[0];
    setActiveConversation(matched);
    setDraft("");
    setLocusOpen(false);
    setAttachOpen(false);
    setLocusDraft(null);
    setSignalCard(null);
    setPhase("chat");
  }, []);

  const openConversation = useCallback((conversationId: string) => {
    const found = MOCK_CONVERSATIONS.find((c) => c.id === conversationId) ?? null;
    setActiveConversation(found);
    setDraft("");
    setMenuOpen(false);
    setLocusOpen(false);
    setAttachOpen(false);
    setLocusDraft(null);
    setSignalCard(null);
    setPhase("chat");
  }, []);

  const dismissOnboarding = useCallback(() => {
    setOnboardingOpen(false);
    setPhase("inbox");
    setNotificationsOpen(true);
    setMenuOpen(false);
  }, []);

  const continueFromOnboarding = useCallback(() => {
    dismissOnboarding();
  }, [dismissOnboarding]);

  const goProfile = useCallback(() => {
    if (onGoToProfile) {
      onGoToProfile();
      return;
    }
    setOnboardingOpen(false);
    setActiveMatch(null);
    setMenuOpen(false);
    setPhase("inbox");
  }, [onGoToProfile]);

  const goHome = useCallback(() => {
    if (onGoToSignalHome) {
      onGoToSignalHome();
      return;
    }
    setOnboardingOpen(false);
    setActiveMatch(null);
    setMenuOpen(false);
    setPhase("inbox");
  }, [onGoToSignalHome]);

  const goRadar = useCallback(() => {
    if (onGoToRadar) {
      onGoToRadar();
      return;
    }
    openInbox();
  }, [onGoToRadar, openInbox]);

  const handleSendSignal = useCallback(
    (payload: LocusSignalPayload) => {
      clearReceivedSignalTimer();
      setLocusOpen(false);
      setAttachOpen(false);
      setLocusDraft(null);
      setSignalCard({
        ...payload,
        id: `signal-${Date.now()}`,
        status: "pending",
        direction: "sent",
      });
    },
    [clearReceivedSignalTimer],
  );

  const openComposer = useCallback(() => {
    setLocusDraft(null);
    setAttachOpen(true);
    setLocusOpen(true);
  }, []);

  const closeComposer = useCallback(() => {
    setAttachOpen(false);
    setLocusOpen(false);
    setLocusDraft(null);
  }, []);

  const deleteSignal = useCallback(() => {
    clearReceivedSignalTimer();
    setLocusDraft(null);
    setLocusOpen(false);
    setSignalCard(null);
  }, [clearReceivedSignalTimer]);

  const editSignal = useCallback(() => {
    if (!signalCard || signalCard.direction !== "sent") return;
    setLocusDraft({
      activityId: signalCard.activityId,
      activityLabel: signalCard.activityLabel,
      when: signalCard.when,
      timeOfDay: signalCard.timeOfDay,
      location: signalCard.location,
    });
    setAttachOpen(true);
    setLocusOpen(true);
  }, [signalCard]);

  useEffect(() => {
    if (phase === "chat") {
      scheduleReceivedDemo();
    } else {
      clearReceivedSignalTimer();
      setAttachOpen(false);
    }
    return () => clearReceivedSignalTimer();
  }, [phase, activeConversation?.id, scheduleReceivedDemo, clearReceivedSignalTimer]);

  useEffect(() => {
    if (broadcastMood !== "in_the_area") {
      setAreaPhase("off");
      setNearbyStep(null);
      setNotifyOverlayOpen(false);
      return;
    }
    setOnboardingOpen(false);
    setNotificationsOpen(false);
    setPhase("inbox");
    setNearbyStep(null);
    setAreaPhase("screen");
    const expand = window.setTimeout(() => setAreaPhase("drawer"), 420);
    areaConnectedTimer.current = window.setTimeout(() => {
      setNotifyOverlayOpen(false);
      setAreaPhase("off");
      setNotificationsOpen(true);
      setNearbyStep("prompt");
    }, AREA_CONNECTED_DELAY_MS);
    return () => {
      window.clearTimeout(expand);
      if (areaConnectedTimer.current != null) {
        window.clearTimeout(areaConnectedTimer.current);
        areaConnectedTimer.current = null;
      }
    };
  }, [broadcastMood]);

  const openNearbyPrompt = useCallback(() => {
    if (areaConnectedTimer.current != null) {
      window.clearTimeout(areaConnectedTimer.current);
      areaConnectedTimer.current = null;
    }
    setNotifyOverlayOpen(false);
    setAreaPhase("off");
    setNotificationsOpen(true);
    setNearbyStep("prompt");
  }, []);

  const openNotifyCenter = useCallback(() => {
    setNotificationsOpen(false);
    setNotifyOverlayOpen(true);
    setAreaPhase("drawer");
  }, []);

  const closeNotifyCenter = useCallback(() => {
    setNotifyOverlayOpen(false);
    setAreaPhase("off");
    setNotificationsOpen(true);
  }, []);

  useEffect(() => {
    if (demoPaused) return;
    const gen = ++demoGen.current;
    let cancelled = false;
    const alive = () => !cancelled && demoGen.current === gen && !demoPausedRef.current;
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const find = (selector: string) =>
      rootRef.current?.querySelector<HTMLElement>(selector) ?? null;
    const findButton = (label: string) =>
      [...(rootRef.current?.querySelectorAll<HTMLElement>("button") ?? [])].find(
        (button) => button.textContent?.trim() === label,
      ) ?? null;

    const pointAt = async (el: HTMLElement) => {
      await wait(280);
      if (!alive()) return false;
      const rect = el.getBoundingClientRect();
      setTouch({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        pressing: false,
      });
      /* Follow the target while it settles (sheets/chips spring in) before pressing. */
      await followCursor(
        () => {
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        },
        420,
        (p) => setTouch({ ...p, pressing: false }),
        alive,
      );
      if (!alive()) return false;
      const settled = el.getBoundingClientRect();
      setTouch({
        x: settled.left + settled.width / 2,
        y: settled.top + settled.height / 2,
        pressing: true,
      });
      await wait(160);
      if (!alive()) return false;
      setTouch((current) => (current ? { ...current, pressing: false } : current));
      return true;
    };

    const until = async (selector: string, timeout = 5000) => {
      const start = Date.now();
      while (alive() && Date.now() - start < timeout) {
        const el = find(selector);
        if (el) return el;
        await wait(120);
      }
      return null;
    };

    const run = async () => {
      while (alive()) {
        setPhase("inbox");
        setOnboardingOpen(true);
        setNotificationsOpen(true);
        setActiveMatch(null);
        setActiveConversation(null);
        setMenuOpen(false);
        setLocusOpen(false);
        setAttachOpen(false);
        setLocusDraft(null);
        setSignalCard(null);
        await wait(560);
        if (!alive()) return;

        const close = await until('[aria-label="Close onboarding"]');
        if (close && (await pointAt(close)) && alive()) {
          setOnboardingOpen(false);
          setNotificationsOpen(true);
          await wait(700);
        }
        if (!alive()) return;

        const person = find('[aria-label^="Open signal for"]');
        if (person && (await pointAt(person)) && alive()) {
          openSignal(CONNECTION_PROFILES[0]);
          await wait(820);
        }
        if (!alive()) return;

        for (let swipe = 0; swipe < 2; swipe += 1) {
          const next = find('[aria-label="Next category"]');
          if (next && (await pointAt(next)) && alive()) {
            next.click();
            await wait(520);
          }
        }
        if (!alive()) return;

        const accept = findButton("Accept");
        if (accept && (await pointAt(accept)) && alive()) {
          acceptSignal(CONNECTION_PROFILES[0].id);
          await wait(700);
        }
        if (!alive()) return;

        const respond = await until('[aria-label="Show response options"]', 4500);
        if (respond && (await pointAt(respond)) && alive()) {
          respond.click();
          await wait(420);
        }
        if (!alive()) return;
        const down = await until('[aria-label="I\'m down"]', 1200);
        if (down && (await pointAt(down)) && alive()) {
          down.click();
          await wait(900);
        }
        if (!alive()) return;

        const plus = find('[aria-label="Open attach menu"]');
        if (plus && (await pointAt(plus)) && alive()) {
          setAttachOpen(true);
          setLocusOpen(false);
          await wait(420);
        }
        if (!alive()) return;
        const locus = await until('[aria-label="Signal an activity"]');
        if (locus && (await pointAt(locus)) && alive()) {
          setLocusOpen(true);
          await wait(520);
        }
        if (!alive()) return;

        const activity = await until('[aria-label="Coffee"]');
        if (activity && (await pointAt(activity)) && alive()) {
          activity.click();
          await wait(420);
        }
        const venue = findButton("Venue");
        if (venue && (await pointAt(venue)) && alive()) {
          venue.click();
          await wait(420);
        }
        const tomorrow = findButton("Tomorrow");
        if (tomorrow && (await pointAt(tomorrow)) && alive()) {
          tomorrow.click();
          await wait(320);
        }
        const morning = find('[aria-label="Morning"]');
        if (morning && (await pointAt(morning)) && alive()) {
          morning.click();
          await wait(320);
        }
        const send = find('[aria-label="Send Signal"]');
        if (send && (await pointAt(send)) && alive()) {
          send.click();
          await wait(800);
        }
        if (!alive()) return;

        const edit = await until('[aria-label="Edit signal"]');
        if (edit && (await pointAt(edit)) && alive()) {
          edit.click();
          await wait(420);
        }
        const trash = await until('[aria-label="Delete signal"]', 1200);
        if (trash && (await pointAt(trash)) && alive()) {
          trash.click();
          await wait(900);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
      setTouch(null);
    };
  }, [acceptSignal, demoPaused, demoRun, openSignal]);

  const areaDropdownOpen =
    nearbyStep === null && (notifyOverlayOpen || areaPhase === "screen" || areaPhase === "drawer");

  const closeNearbySheet = useCallback(() => {
    setNearbyStep(null);
  }, []);

  return (
    <div ref={rootRef} className="relative mx-auto flex w-fit flex-col items-center">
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
          setOnboardingOpen(false);
          setPhase("inbox");
          setActiveMatch(null);
          setLocusOpen(false);
          setAttachOpen(false);
        }}
      />

      <div
        className="relative"
        onPointerDownCapture={() => {
          if (demoPausedRef.current) return;
          pauseDemo();
        }}
      >
      <CrclePhoneFrame
        light={isLightMode}
        caseStudyDemoSurface={caseStudyAppearance.caseStudy}
        overlay={
          <>
            {caseStudyAppearance.phoneOverlay}
            <AnimatePresence>
            {activeMatch ? (
              <SignalInterceptModal
                key={activeMatch.id}
                user={activeMatch}
                isLight={isLightMode}
                onDecline={declineSignal}
                onAccept={acceptSignal}
              />
            ) : null}
          </AnimatePresence>
          </>
        }
      >
        <div ref={screenRef} className="relative h-full min-h-0 w-full">
        <AnimatePresence mode="wait">
          {phase === "chat" ? (
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.32, ease: EASE }}
              transformTemplate={() => ""}
              className="absolute inset-0 z-10 flex flex-col bg-[var(--crcle-bg-deep)] transition-colors duration-300"
            >
              <ChatHeader
                conversation={activeConversation}
                onBack={() => {
                  setLocusOpen(false);
                  setAttachOpen(false);
                  setLocusDraft(null);
                  setPhase("inbox");
                }}
                onMenu={() => setMenuOpen((v) => !v)}
              />
              <ChatThread
                conversation={activeConversation}
                signal={signalCard}
                isLight={isLightMode}
                onAcceptSignal={() =>
                  setSignalCard((s) => (s ? { ...s, status: "accepted" } : s))
                }
                onRaincheckSignal={() =>
                  setSignalCard((s) => (s ? { ...s, status: "raincheck" } : s))
                }
                onCounterPropose={() =>
                  setSignalCard((s) =>
                    s
                      ? {
                          ...s,
                          status: "pending",
                          when: "Tomorrow",
                          activityLabel: s.activityLabel,
                        }
                      : s,
                  )
                }
                onDeleteSignal={deleteSignal}
                onEditSignal={editSignal}
              />
              <TheLocusDrawer
                open={locusOpen}
                onClose={() => {
                  setLocusOpen(false);
                  setLocusDraft(null);
                }}
                onSendSignal={handleSendSignal}
                presetActivityId={locusDraft ? undefined : "icecream"}
                draft={locusDraft}
              />
              <ChatComposer
                draft={draft}
                onDraftChange={setDraft}
                attachOpen={attachOpen}
                locusOpen={locusOpen}
                onOpenComposer={openComposer}
                onCloseComposer={closeComposer}
                onToggleLocus={() => setLocusOpen((v) => !v)}
              />
            </motion.div>
          ) : (
            <div key="hub" className="relative flex h-full min-h-0 flex-col">
              {/* Header stack — status always; Messages hides while In The Area is up */}
              <div className={`relative shrink-0 ${areaDropdownOpen ? "z-[64]" : "z-30"}`}>
                <div className={areaPhase === "off" && !notifyOverlayOpen ? "" : "bg-[#02031d]"}>
                  <StatusBar onAccent={areaPhase !== "off" || notifyOverlayOpen} />
                </div>
                {areaPhase === "off" && !notifyOverlayOpen ? (
                  <MessagesHeader
                    onBack={goProfile}
                    menuOpen={menuOpen}
                    onToggleMenu={() => setMenuOpen((v) => !v)}
                  />
                ) : null}
              </div>

              {/* Content below header */}
              <div
                className="relative z-10 min-h-0 flex-1"
                onClick={() => menuOpen && setMenuOpen(false)}
              >
                <div className="absolute inset-x-3 top-0 bottom-[100px] overflow-hidden">
                  {/* Chat list under overlay — fixed offset for Closed header (Figma ~95px) */}
                  <div
                    className={`absolute inset-0 z-0 overflow-y-auto overflow-x-hidden pb-6 ${
                      areaPhase === "off" || nearbyStep ? "pt-[155px]" : "pt-[210px]"
                    }`}
                  >
                    <ActiveChatList
                      conversations={MOCK_CONVERSATIONS}
                      onSelectConversation={openConversation}
                    />
                  </div>

                  {(areaPhase === "off" || nearbyStep) && !notifyOverlayOpen ? (
                    <NotificationCenter
                      expanded={notificationsOpen}
                      onExpandedChange={setNotificationsOpen}
                      tab={tab}
                      onTabChange={setTab}
                      profiles={CONNECTION_PROFILES}
                      onViewSignal={openSignal}
                      onViewDailyDrop={goRadar}
                    />
                  ) : null}
                </div>
              </div>

              {!onboardingOpen ? (
                <CrclePrimaryDock
                  active="messages"
                  onProfile={goProfile}
                  onMessages={openInbox}
                  onRadar={goRadar}
                  onSignalHome={goHome}
                />
              ) : null}
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {menuOpen && (
            <ContextMenu onClose={() => setMenuOpen(false)} top={phase === "chat" ? 100 : 132} />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {phase === "inbox" && onboardingOpen && (
            <MessagingOnboarding onClose={dismissOnboarding} onContinue={continueFromOnboarding} />
          )}
        </AnimatePresence>

        {/* Inside the screen so backdrop-filter can sample the chat. The overlay
            slot sits in a clip-path stacking context that only contains the modal. */}
        <AnimatePresence>
          {phase === "inbox" && !onboardingOpen && nearbyStep === null && !areaDropdownOpen && broadcastMood === "in_the_area" ? (
            <AreaNotificationsButton key="area-notify" onClick={openNotifyCenter} />
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {phase === "inbox" && !onboardingOpen && areaDropdownOpen ? (
            <div
              key="notify-overlay"
              className="pointer-events-auto absolute inset-0 z-[63] overflow-hidden rounded-[53px]"
              role="dialog"
              aria-modal="true"
              aria-label="In The Area"
            >
              <button
                type="button"
                aria-label="Dismiss In The Area"
                className={`crcle-nc-overlay-frost pointer-events-auto absolute inset-0 z-0 ${
                  isLightMode ? "crcle-nc-overlay-frost--light" : ""
                }`}
                onClick={closeNotifyCenter}
              />
              <InTheAreaDropdown
                phase={areaPhase === "screen" ? "screen" : "drawer"}
                isLight={isLightMode}
                onExpand={() => setAreaPhase("drawer")}
                onCollapse={() => setAreaPhase("screen")}
                onConnect={openNearbyPrompt}
                onMarkRead={() => {
                  closeNotifyCenter();
                }}
              />
            </div>
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {nearbyStep ? (
            <NearbyConnectionModal
              key="nearby"
              step={nearbyStep}
              isLight={isLightMode}
              onDismiss={closeNearbySheet}
              onAccept={() => setNearbyStep("request_sent")}
              onAdvance={() => setNearbyStep("connected")}
              onDone={() => {
                closeNearbySheet();
                setAreaPhase("screen");
              }}
            />
          ) : null}
        </AnimatePresence>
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
      <PhoneDevInspection active={codeOn} screenRef={screenRef} />
      {touch && !demoPaused ? (
        <>
          <span
            aria-hidden
            className="pointer-events-none fixed z-[89] size-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(120,120,120,0.35)] animate-ping"
            style={{ left: touch.x, top: touch.y }}
          />
          <motion.div
            aria-hidden
            className="crcle-touch-glass pointer-events-none fixed z-[90] rounded-full"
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
  );
}

/* ——— Shared chrome ——— */

function StatusBar({ onAccent = false }: { onAccent?: boolean }) {
  return (
    <div
      className={`relative z-20 mx-auto flex h-[62px] w-[84%] shrink-0 items-end justify-between px-2 pb-[10px] transition-colors duration-300 ${
        onAccent ? "text-[#f7f6f2]" : "text-[var(--crcle-fg)]"
      }`}
    >
      <span
        className="text-[17px] font-semibold leading-[22px]"
        style={{ fontFamily: "SF Pro, system-ui, -apple-system, sans-serif" }}
      >
        9:41
      </span>
      <div className={`flex items-center gap-[7px] pb-0.5 ${onAccent ? "" : "crcle-theme-icon"}`}>
        <IconImg src={cellularIcon} className="h-[12.226px] w-[19.2px]" />
        <IconImg src={wifiIcon} className="h-[12.328px] w-[17.142px]" />
        <IconImg src={batteryIcon} className="h-[13px] w-[27.328px]" />
      </div>
    </div>
  );
}

function MessagesHeader({
  onBack,
  menuOpen,
  onToggleMenu,
}: {
  onBack?: () => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
}) {
  return (
    <div className="relative z-20 mt-[4px] flex h-10 shrink-0 items-center justify-between px-3">
      <CrcleBackButton onClick={onBack} disabled={!onBack} />

      <h1
        className="pointer-events-none absolute inset-x-14 top-0 flex h-10 items-center justify-center text-center text-[19px] font-normal leading-none text-[var(--crcle-fg)] transition-colors duration-300"
        style={{ fontFamily: FONT }}
      >
        Messages
      </h1>

      <CrcleMoreButton onClick={onToggleMenu} expanded={menuOpen} />
    </div>
  );
}

function ChatHeader({
  conversation,
  onBack,
  onMenu,
}: {
  conversation: ChatConversation | null;
  onBack: () => void;
  onMenu: () => void;
}) {
  const name = conversation?.userName ?? "Conversation";
  const avatar = conversation?.userAvatarUrl ?? avatarImg;
  const online = conversation?.isOnline ?? false;

  return (
    <div className="relative z-20 w-full shrink-0 overflow-hidden">
      {/* Light — Figma 257:63596 cyan wash */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden [.crcle-phone:not(.crcle-phone--light)_&]:hidden"
        aria-hidden
      >
        <img
          alt=""
          src={chatHeaderPattern}
          className="absolute inset-0 size-full max-w-none object-cover object-center"
        />
      </div>

      {/* Dark — Figma 769:205653 soft teal wash (blobs/orbs heavily feathered) */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#1e2939] [.crcle-phone--light_&]:hidden"
        aria-hidden
      >
        {/* Soft organic blobs — 6–8px blur so edges read as glow, not hard shapes */}
        <div className="absolute left-[169px] top-[10px] flex h-[117.246px] w-[119.076px] items-center justify-center">
          <img
            alt=""
            src={chatHeaderBlobA}
            className="h-[89px] w-[84px] max-w-none rotate-[120deg] opacity-70 blur-[8px]"
          />
        </div>
        <div className="absolute left-[110.42px] top-[107.58px] flex h-[75.513px] w-[76.759px] items-center justify-center">
          <img
            alt=""
            src={chatHeaderBlobB}
            className="h-[57.438px] w-[54.033px] max-w-none rotate-[120deg] opacity-65 blur-[7px]"
          />
        </div>
        <div className="absolute left-[14px] top-[-36px] flex h-[134.936px] w-[137.163px] items-center justify-center">
          <img
            alt=""
            src={chatHeaderBlobC}
            className="h-[102.638px] w-[96.553px] max-w-none rotate-[120deg] opacity-70 blur-[8px]"
          />
        </div>
        <img
          alt=""
          src={chatHeaderBlobD}
          className="absolute left-[-10px] top-[52px] h-[89px] w-[84px] max-w-none opacity-65 blur-[7px]"
        />

        {/* Ellipse rings → soft bokeh */}
        <img
          alt=""
          src={chatHeaderOrbSm}
          className="absolute left-[206px] top-[83px] size-[50px] max-w-none opacity-70 blur-[6px]"
        />
        <img
          alt=""
          src={chatHeaderOrbSm}
          className="absolute left-[115px] top-[-18px] size-[50px] max-w-none opacity-70 blur-[6px]"
        />
        <img
          alt=""
          src={chatHeaderOrbLg}
          className="absolute left-[303px] top-[-19px] size-[132px] max-w-none opacity-75 blur-[8px]"
        />

        {/* Cyan wash + top-right highlight */}
        <img
          alt=""
          src={chatHeaderGlowDark}
          className="absolute left-[-8px] top-[-7px] h-[201px] w-[486px] max-w-none opacity-85 blur-[4px]"
        />
        <div className="absolute right-[-12px] top-[-8px] size-[120px] rounded-full bg-[radial-gradient(circle,rgba(254,254,254,0.22)_0%,transparent_70%)] blur-[8px]" />
      </div>

      <div className="relative z-[1] flex flex-col gap-1">
        <div
          data-crcle-case-study-settings-surface
          data-crcle-case-study-settings-trigger
          className="relative z-[2] shrink-0"
        >
          <StatusBar />
        </div>
        <div className="relative flex flex-col items-center px-3 pb-3 pt-0" data-crcle-demo-interactive>
          {/* Centered avatar + name (overlaps action row) — Figma 769:205669 */}
          <div className="pointer-events-none relative z-[1] mb-[-40px] flex h-[42px] w-[141px] items-center gap-3">
            <div className="relative size-[42px] shrink-0 overflow-hidden rounded-full border border-[rgba(2,3,29,0.2)] [.crcle-phone:not(.crcle-phone--light)_&]:border-[#f7f6f2]">
              <img alt="" src={avatar} className="absolute inset-0 size-full object-cover object-center" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col items-start">
              <p
                className="truncate text-[16px] font-medium leading-6 tracking-[-0.3125px] text-[#02031d] [.crcle-phone:not(.crcle-phone--light)_&]:text-white"
                style={{ fontFamily: FONT }}
              >
                {name}
              </p>
              <p
                className="text-[12px] leading-4 text-[rgba(2,3,29,0.55)] [.crcle-phone:not(.crcle-phone--light)_&]:text-white/60"
                style={{ fontFamily: FONT }}
              >
                {online ? "Online" : "Offline"}
              </p>
            </div>
          </div>

          <div className="relative flex h-10 w-full items-center justify-between">
            <CrcleBackButton onClick={onBack} />
            <CrcleMoreButton onClick={onMenu} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ——— Messaging Onboarding (Figma 385:135261) ——— */

function MessagingOnboarding({
  onClose,
  onContinue,
}: {
  onClose: () => void;
  onContinue: () => void;
}) {
  return (
    <CrclePhoneOverlay
      zClass="z-[55]"
      scrim="heavy"
      aria-modal="true"
      aria-labelledby="messaging-onboarding-title"
    >
      {/* Figma 385:135317 — clipped to screen curve; dense scrim so dock/list don’t bleed through */}
      <div className="flex min-h-0 flex-1 flex-col px-3.5 pb-11 pt-[112px]">
        <div className="flex min-h-0 flex-1 flex-col items-center gap-[39px]">
          <div className="flex w-full shrink-0 flex-col items-center gap-9">
            <div className="flex w-full flex-col items-end">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close onboarding"
                className="crcle-glass-btn relative flex h-10 shrink-0 items-center justify-center overflow-hidden rounded-[24px] px-2 py-0.5"
              >
                <div className="dock-glass-lens opacity-40" aria-hidden />
                <IconImg src={closeAddIcon} className="relative z-[1] size-6" />
              </button>
            </div>

            <IconImg src={message2Icon} className="size-9 shrink-0" />

            <div className="flex w-full flex-col items-center gap-2 text-center">
              <p
                id="messaging-onboarding-title"
                className="w-full text-[14px] font-medium leading-[21px] text-[#f7f6f2]"
                style={{ fontFamily: FONT }}
              >
                Your connection nerve center.
              </p>
              <p
                className="w-full text-[13px] font-light leading-[1.4] text-[rgba(247,246,242,0.6)]"
                style={{ fontFamily: FONT }}
              >
                One simple list for everything. Your ongoing chats and your new invites live together here, so you
                never miss a connection.
              </p>
            </div>
          </div>

          <div className="flex w-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
            <OnboardingFeature
              icon={<IconImg src={listIcon} className="size-4" />}
              title="Unified Feed"
              body="Incoming invites appear directly at the top of your chat list as clickable preview cards."
            />
            <OnboardingFeature
              icon={<SignalGateIcon />}
              title={'The "Signal Intercepted" Gate'}
              body="Tapping a preview opens the profile view. Here, you review their intent tags and choose to accept or decline."
            />
            <OnboardingFeature
              icon={<IconImg src={chatDotsIcon} className="size-4" />}
              title="Seamless Transition"
              body="Hitting Accept unlocks the profile and instantly opens your live chat thread."
              showDivider={false}
            />
          </div>
        </div>

        <div className="mt-auto flex shrink-0 flex-col items-center gap-[18px] pt-6">
          <p
            className="w-full text-center text-[14px] font-medium leading-[21px] text-[#f7f6f2]"
            style={{ fontFamily: FONT }}
          >
            Messaging Hub features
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

function OnboardingFeature({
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
        className="text-[13px] font-light leading-[1.35] text-[rgba(247,246,242,0.6)]"
        style={{ fontFamily: FONT }}
      >
        {body}
      </p>
      {showDivider ? <div className="h-px w-[168px] bg-[rgba(247,246,242,0.18)]" /> : null}
    </div>
  );
}

function SignalGateIcon() {
  return (
    <div className="relative size-4 shrink-0 rounded-[12.5px] border-[0.5px] border-[#11df59] bg-[rgba(253,252,251,0.3)] p-px">
      <div className="relative flex size-full items-center justify-center overflow-hidden rounded-full">
        <IconImg src={userFilledIcon} className="size-[11px]" />
        <div className="absolute inset-0 flex items-center justify-center gap-[0.7px] rounded-full bg-[rgba(255,255,255,0.05)] backdrop-blur-[0.25px]">
          <span className="h-[2.7px] w-[1.4px] rounded-full bg-[#f7f6f2]" />
          <span className="h-[4.5px] w-[1.4px] rounded-full bg-[#f7f6f2]" />
          <span className="h-[2.7px] w-[1.4px] rounded-full bg-[#f7f6f2]" />
        </div>
      </div>
      <div className="absolute -left-[2px] -top-px flex size-2 items-center justify-center rounded-full border border-[#f7f6f2] bg-[rgba(253,252,251,0.4)] p-0.5">
        <IconImg src={onboardLaptopIcon} className="size-[4px]" />
      </div>
    </div>
  );
}

/* ——— Notification Center (Figma 350:22916 — Opened / Closed) ——— */

function NotificationCenter({
  expanded,
  onExpandedChange,
  tab,
  onTabChange,
  profiles,
  onViewSignal,
  onViewDailyDrop,
}: {
  expanded: boolean;
  onExpandedChange: (open: boolean) => void;
  tab: "sent" | "received";
  onTabChange: (t: "sent" | "received") => void;
  profiles: UserProfile[];
  onViewSignal: (user: UserProfile) => void;
  onViewDailyDrop: () => void;
}) {
  const dragStartY = useRef<number | null>(null);

  const onHandlePointerDown = (clientY: number) => {
    dragStartY.current = clientY;
  };

  const onHandlePointerMove = (clientY: number) => {
    if (dragStartY.current == null) return;
    const delta = dragStartY.current - clientY;
    if (!expanded && delta > 28) {
      onExpandedChange(true);
      dragStartY.current = null;
    } else if (expanded && delta < -28) {
      onExpandedChange(false);
      dragStartY.current = null;
    }
  };

  const onHandlePointerUp = () => {
    dragStartY.current = null;
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 top-10 z-10 flex w-full flex-col items-start">
      {/* Property 1=Closed: header only · Property 1=Opened: header + body */}
      <div
        className={`pointer-events-auto relative flex w-full flex-col items-start ${
          expanded ? "" : "overflow-hidden rounded-[16px] shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
        }`}
      >
        {/* Header — Figma 257:63418 (Default / Variant2) */}
        <div
          className={`relative flex w-full flex-col items-center overflow-hidden bg-[var(--crcle-nc-header-bg)] transition-colors duration-300 ${
            expanded ? "rounded-tl-[16px] rounded-tr-[16px]" : "rounded-[16px]"
          }`}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              alt=""
              src={notificationBg}
              className="absolute left-[-8px] top-[-7px] h-[201px] w-[486px] max-w-none object-contain"
            />
          </div>

          <div
            className="relative flex w-full cursor-pointer items-start justify-between p-2 text-left"
            onClick={() => {
              if (!expanded) onExpandedChange(true);
            }}
            onPointerDown={(e) => {
              if (!expanded) onHandlePointerDown(e.clientY);
            }}
            onPointerMove={(e) => {
              if (!expanded) onHandlePointerMove(e.clientY);
            }}
            onPointerUp={onHandlePointerUp}
            onPointerCancel={onHandlePointerUp}
            role={expanded ? undefined : "button"}
            tabIndex={expanded ? undefined : 0}
            onKeyDown={(e) => {
              if (!expanded && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onExpandedChange(true);
              }
            }}
            aria-expanded={expanded}
            aria-label={expanded ? undefined : "Expand notifications"}
          >
            <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3">
              <p
                className="w-full text-left text-[15px] leading-[21px] text-[var(--crcle-nc-title)] transition-colors duration-300"
                style={{ fontFamily: FONT }}
              >
                Notifications
              </p>
              <div role="presentation" onClick={(e) => e.stopPropagation()}>
                <SentReceivedToggle tab={tab} onChange={onTabChange} />
              </div>
            </div>
            <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--crcle-nc-badge)] transition-colors duration-300">
              <span className="text-[13px] leading-[18.2px] text-white" style={{ fontFamily: FONT }}>
                {profiles.length}
              </span>
            </div>
          </div>
        </div>

        {/* Opened body — Figma 257:63476. CSS grid expand (no Framer) + static
            frost plate so overlay blur can sample the inbox. */}
        <div
          className={`crcle-nc-expand w-full ${expanded ? "is-open" : ""}`}
          aria-hidden={!expanded}
          style={{ pointerEvents: expanded ? "auto" : "none" }}
        >
          <div className="crcle-nc-expand-clip">
            <div className="crcle-nc-body relative flex w-full flex-col items-start rounded-bl-[28px] rounded-br-[28px] border-x border-b border-[var(--crcle-panel-border)] px-[9px] pb-[11px] pt-[10px] shadow-[0_12px_40px_rgba(0,0,0,0.18)]">
              <div aria-hidden className="crcle-nc-body-frost absolute inset-0 rounded-[inherit]" />
              <div className="relative z-[1] flex w-full flex-col items-start gap-4">
                <DailyDropBanner onView={onViewDailyDrop} />
                <div className="flex items-start gap-4">
                  {profiles.map((profile) => (
                    <ConnectionAvatar
                      key={profile.id}
                      badge="laptop"
                      photoUrl={profile.photoUrl}
                      name={profile.name}
                      onClick={() => onViewSignal(profile)}
                    />
                  ))}
                </div>
                <SwipeHandle
                  label="Collapse notifications"
                  onToggle={() => onExpandedChange(false)}
                  onPointerDown={onHandlePointerDown}
                  onPointerMove={onHandlePointerMove}
                  onPointerUp={onHandlePointerUp}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SwipeHandle({
  label,
  onToggle,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: {
  label: string;
  onToggle: () => void;
  onPointerDown: (y: number) => void;
  onPointerMove: (y: number) => void;
  onPointerUp: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onToggle}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onPointerDown(e.clientY);
      }}
      onPointerMove={(e) => {
        onPointerMove(e.clientY);
      }}
      onPointerUp={() => onPointerUp()}
      onPointerCancel={() => onPointerUp()}
      className="mx-auto flex h-3 w-9 touch-none items-center justify-center opacity-80 transition-opacity hover:opacity-100"
    >
      <span className="block h-[3px] w-9 rounded-full bg-[var(--crcle-handle)] transition-colors duration-300" />
    </button>
  );
}

function SentReceivedToggle({
  tab,
  onChange,
}: {
  tab: "sent" | "received";
  onChange: (tab: "sent" | "received") => void;
}) {
  return (
    <div className="crcle-glass-btn flex w-[178px] items-center gap-1 rounded-[24px] bg-transparent p-1 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.05)] backdrop-blur-[8px]">
      {(["sent", "received"] as const).map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          className={`relative z-[1] flex flex-1 items-center justify-center px-2.5 py-1 text-[13px] capitalize transition-colors duration-300 ${
            tab === key
              ? "rounded-[20px] bg-[rgba(2,3,29,0.2)] text-white"
              : "text-[var(--crcle-toggle-idle)]"
          }`}
          style={{ fontFamily: FONT }}
        >
          {key}
        </button>
      ))}
    </div>
  );
}

function DailyDropBanner({ onView }: { onView: () => void }) {
  return (
    <div className="relative w-full overflow-hidden rounded-[64px] py-1.5 pl-4 pr-2">
      <div aria-hidden className="crcle-nc-drop-frost absolute inset-0 rounded-[inherit]" />
      <div className="relative z-[1] flex items-center justify-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-[1.4] text-[#030426]" style={{ fontFamily: FONT }}>
            Daily Drop is ready
          </p>
          <p className="truncate text-[13px] font-light leading-[1.4] text-[#6b7280]" style={{ fontFamily: FONT }}>
            3 new people to discover.
          </p>
        </div>
        <button
          type="button"
          onClick={onView}
          className="flex h-full shrink-0 items-center justify-center overflow-hidden rounded-[36px] bg-[#02031d] px-4 py-2"
        >
          <span className="text-[11px] leading-[1.4] whitespace-nowrap text-[#fefefe]" style={{ fontFamily: FONT }}>
            View
          </span>
        </button>
      </div>
    </div>
  );
}

function ActiveChatList({
  conversations,
  onSelectConversation,
}: {
  conversations: ChatConversation[];
  onSelectConversation: (conversationId: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3 pb-4">
      <div className="flex items-center justify-between px-0.5">
        <p
          className="text-[15px] leading-[21px] text-[var(--crcle-section-title)] transition-colors duration-300"
          style={{ fontFamily: FONT }}
        >
          Active Chats
        </p>
        <p
          className="text-[13px] font-light leading-[18.2px] text-[var(--crcle-fg-muted)] transition-colors duration-300"
          style={{ fontFamily: FONT }}
        >
          {conversations.length} conversations
        </p>
      </div>
      <div className="flex flex-col">
        {conversations.map((conversation) => (
          <ChatListItem
            key={conversation.id}
            conversation={conversation}
            onSelect={onSelectConversation}
          />
        ))}
      </div>
    </div>
  );
}

/* ——— State 3: Context menu ——— */

function ContextMenu({ onClose, top }: { onClose: () => void; top: number }) {
  const items: { label: string; danger?: boolean }[] = [
    { label: "Report User", danger: true },
    { label: "Block User", danger: true },
    { label: "Edit profile" },
    { label: "Verification" },
    { label: "Settings" },
    { label: "User Sharecode" },
  ];

  return (
    <>
      <button
        type="button"
        aria-label="Close menu"
        className="absolute inset-0 z-40 overflow-hidden rounded-[53px]"
        onClick={onClose}
      >
        <span className="crcle-phone-scrim crcle-phone-scrim--menu" aria-hidden />
      </button>
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.96 }}
        transition={{ duration: 0.22, ease: EASE }}
        style={{ top }}
        className={`absolute right-4 z-50 w-[168px] rounded-[24px] p-3 flex flex-col gap-2.5 shadow-2xl ${GLASS}`}
      >
        {items.map((item, i) => (
          <div key={item.label}>
            {i === 2 || i === 4 ? <div className="mb-2 h-px bg-[rgba(247,246,242,0.15)]" /> : null}
            <button
              type="button"
              className={`w-full text-left text-[11px] font-medium ${
                item.danger ? "text-[#ff6b6b]" : "text-[#f7f6f2]"
              }`}
              style={{ fontFamily: FONT }}
            >
              {item.label}
            </button>
          </div>
        ))}
      </motion.div>
    </>
  );
}

/* ——— State 5: Chat (Figma 415:410931) ——— */

function ChatThread({
  conversation,
  signal,
  isLight = false,
  onAcceptSignal,
  onRaincheckSignal,
  onCounterPropose,
  onDeleteSignal,
  onEditSignal,
}: {
  conversation: ChatConversation | null;
  signal: SignalCardModel | null;
  isLight?: boolean;
  onAcceptSignal: () => void;
  onRaincheckSignal: () => void;
  onCounterPropose: () => void;
  onDeleteSignal: () => void;
  onEditSignal: () => void;
}) {
  const messages = conversation?.messages ?? [];
  const counterpartyName = conversation?.userName.split(" ")[0] ?? "Jane";

  return (
    <div className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-[var(--crcle-bg-deep)] px-4 pb-24 pt-6 transition-colors duration-300 [.crcle-phone--light_&]:bg-[#fdfcfb]">
      <div className="flex items-center justify-center gap-3">
        <span className="h-px w-12 bg-[#d9d9de]" />
        <p className="shrink-0 text-[11px] leading-[1.4] text-[#d9d9de]" style={{ fontFamily: FONT }}>
          Connected via Purpose
        </p>
        <span className="h-px w-12 bg-[#d9d9de]" />
      </div>

      {messages.map((message) =>
        message.fromMe ? (
          <div key={message.id} className="flex w-full justify-end">
            <div className="flex max-w-[278px] flex-col gap-1 rounded-tl-[20px] rounded-tr-[20px] rounded-bl-[20px] rounded-br-[4px] bg-[#f7f6f2] px-4 pb-3 pt-3">
              <p className="text-[13px] leading-[1.4] text-[#02031d]" style={{ fontFamily: FONT }}>
                {message.text}
              </p>
              <p className="text-[11px] leading-[1.4] text-[rgba(3,4,38,0.3)]" style={{ fontFamily: FONT }}>
                {message.sentAt}
              </p>
            </div>
          </div>
        ) : (
          <div key={message.id} className="flex w-full justify-start">
            <div className="flex max-w-[278px] flex-col gap-1 rounded-tl-[4px] rounded-tr-[20px] rounded-bl-[20px] rounded-br-[20px] border-[0.5px] border-[var(--crcle-border)] bg-[rgba(255,255,255,0.1)] px-4 pb-3 pt-3 transition-colors duration-300 [.crcle-phone--light_&]:bg-white [.crcle-phone--light_&]:shadow-sm">
              <p className="text-[13px] leading-[1.4] text-[var(--crcle-fg)] transition-colors duration-300" style={{ fontFamily: FONT }}>
                {message.text}
              </p>
              <p className="text-[11px] leading-[1.4] text-[var(--crcle-fg-ghost)] transition-colors duration-300" style={{ fontFamily: FONT }}>
                {message.sentAt}
              </p>
            </div>
          </div>
        ),
      )}

      <AnimatePresence>
        {signal ? (
          <motion.div
            key={signal.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.32, ease: EASE }}
            className={`flex w-full ${signal.direction === "sent" ? "justify-end" : "justify-start"}`}
          >
            <SignalCard
              signal={signal}
              isLight={isLight}
              counterpartyName={counterpartyName}
              onAccept={onAcceptSignal}
              onRaincheck={onRaincheckSignal}
              onCounterPropose={onCounterPropose}
              onDelete={onDeleteSignal}
              onEdit={onEditSignal}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="text-center text-[11px] leading-[1.4] text-[#b1b1bc]" style={{ fontFamily: FONT }}>
        End-to-end encrypted
      </p>
    </div>
  );
}

function ChatComposer({
  draft,
  onDraftChange,
  attachOpen,
  locusOpen,
  onOpenComposer,
  onCloseComposer,
  onToggleLocus,
}: {
  draft: string;
  onDraftChange: (v: string) => void;
  attachOpen: boolean;
  locusOpen: boolean;
  onOpenComposer: () => void;
  onCloseComposer: () => void;
  onToggleLocus: () => void;
}) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-20">
      {/* Attach toolbar — Figma 769:207143 */}
      <AnimatePresence>
        {attachOpen ? (
          <motion.div
            key="attach-toolbar"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="absolute bottom-[96px] left-4 flex items-start rounded-[64px] border border-[rgba(0,0,0,0.25)] bg-transparent p-1.5 [.crcle-phone:not(.crcle-phone--light)_&]:border-[rgba(247,246,242,0.25)]"
          >
            <div className="flex items-center gap-[12px]">
              <button
                type="button"
                aria-label="Camera"
                className="box-border flex size-9 items-center justify-center rounded-[36px] bg-[rgba(2,3,29,0.1)] p-[11px] [.crcle-phone:not(.crcle-phone--light)_&]:bg-[rgba(255,255,255,0.1)]"
              >
                <IconImg src={chatCameraIcon} className="crcle-theme-icon size-[22px]" />
              </button>
              <button
                type="button"
                aria-label="Photo"
                className="box-border flex size-9 items-center justify-center rounded-[36px] bg-[rgba(2,3,29,0.1)] p-[11px] [.crcle-phone:not(.crcle-phone--light)_&]:bg-[rgba(255,255,255,0.1)]"
              >
                <IconImg src={chatPhotoIcon} className="crcle-theme-icon size-[22px]" />
              </button>
              <button
                type="button"
                aria-label={locusOpen ? "The Locus active" : "Signal an activity"}
                aria-pressed={locusOpen}
                onClick={onToggleLocus}
                className={`box-border flex size-9 items-center justify-center rounded-[26px] p-[11px] transition ${
                  locusOpen
                    ? "bg-[#02031d] [.crcle-phone:not(.crcle-phone--light)_&]:bg-[#f7f6f2]"
                    : "bg-[rgba(2,3,29,0.1)] [.crcle-phone:not(.crcle-phone--light)_&]:bg-[rgba(255,255,255,0.1)]"
                }`}
              >
                <IconImg
                  src={chatCrosshairIcon}
                  className={`size-[22px] ${
                    locusOpen
                      ? "brightness-0 invert [.crcle-phone:not(.crcle-phone--light)_&]:brightness-0 [.crcle-phone:not(.crcle-phone--light)_&]:invert-0"
                      : "crcle-theme-icon"
                  }`}
                />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="border-t border-[var(--crcle-border)] bg-[rgba(253,252,251,0.05)] px-5 pb-5 pt-[17px] transition-colors duration-300 [.crcle-phone--light_&]:bg-white/70">
        <div className="flex h-[42.5px] items-center gap-2">
          <motion.button
            type="button"
            aria-label={attachOpen ? "Close attach menu" : "Open attach menu"}
            aria-pressed={attachOpen}
            onClick={() => (attachOpen ? onCloseComposer() : onOpenComposer())}
            animate={{ rotate: attachOpen ? 45 : 0 }}
            transition={{ duration: 0.22, ease: EASE }}
            className={`flex size-9 shrink-0 items-center justify-center rounded-full transition ${
              attachOpen
                ? "bg-[#02031d] text-[#f7f6f2] [.crcle-phone:not(.crcle-phone--light)_&]:bg-[#f7f6f2] [.crcle-phone:not(.crcle-phone--light)_&]:text-[#02031d]"
                : "bg-[rgba(247,246,242,0.1)] [.crcle-phone--light_&]:bg-[rgba(2,4,38,0.06)]"
            }`}
          >
            {attachOpen ? (
              <span className="text-[22px] font-light leading-none">+</span>
            ) : (
              <IconImg src={chatPlusIcon} className="crcle-theme-icon size-5" />
            )}
          </motion.button>
          <div className="flex h-[42.5px] min-w-0 flex-1 items-center rounded-full bg-[rgba(222,221,218,0.2)] px-4 [.crcle-phone--light_&]:bg-[rgba(2,4,38,0.06)]">
            <input
              value={draft}
              onChange={(e) => onDraftChange(e.target.value)}
              placeholder="Message..."
              className="h-[22.5px] w-full bg-transparent text-[15px] tracking-[-0.23px] text-[var(--crcle-fg)] outline-none placeholder:text-[var(--crcle-fg-muted)] transition-colors duration-300"
              style={{ fontFamily: FONT }}
            />
          </div>
          <button type="button" aria-label="Voice message" className="flex size-9 shrink-0 items-center justify-center">
            <IconImg src={chatMicIcon} className="crcle-theme-icon size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ——— Primitives ——— */

function IconImg({
  src,
  className = "size-6",
  children,
}: {
  src: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`relative shrink-0 overflow-hidden ${className}`}>
      <img alt="" src={src} className="absolute inset-0 size-full max-w-none object-contain" />
      {children}
    </div>
  );
}

function ConnectionAvatar({
  badge,
  photoUrl,
  name,
  showWaveform = false,
  onClick,
}: {
  badge: "laptop" | "heart";
  photoUrl: string;
  name: string;
  showWaveform?: boolean;
  onClick?: () => void;
}) {
  const badgeSrc = badge === "laptop" ? laptopBadgeIcon : heartIcon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open signal for ${name}`}
      className="group relative flex size-[53px] shrink-0 items-center justify-center rounded-[26.5px] border border-[#11df59] bg-[rgba(253,252,251,0.3)] p-0.5 aspect-square transition-transform duration-200 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11df59]/40"
    >
      <div className="relative size-[46px] overflow-hidden rounded-full aspect-square">
        <img alt="" src={photoUrl} className="absolute inset-0 size-full object-cover object-center" />
        <div
          className={`absolute inset-0 bg-black/60 transition-opacity duration-200 ease-out ${
            showWaveform ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
          }`}
        />
      </div>
      {/* Purpose badge — Figma 350:22979 stroke laptop */}
      <div className="absolute -left-[3px] -top-[4px] z-[1] flex w-5 flex-col items-center justify-center rounded-[64px] border-[0.5px] border-[#f7f6f2] bg-[rgba(253,252,251,0.8)] p-1 backdrop-blur-[0.5px]">
        <IconImg src={badgeSrc} className="h-3 w-3.5" />
      </div>
      <div
        className={`pointer-events-none absolute inset-0 z-[1] flex items-center justify-center gap-[2.3px] transition-opacity duration-200 ease-out ${
          showWaveform ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        }`}
      >
        <span className="h-[9px] w-[4.5px] rounded-full bg-[#f7f6f2]" />
        <span className="h-[15px] w-[4.5px] rounded-full bg-[#f7f6f2]" />
        <span className="h-[9px] w-[4.5px] rounded-full bg-[#f7f6f2]" />
      </div>
    </button>
  );
}

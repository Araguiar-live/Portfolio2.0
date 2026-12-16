import { createContext, useContext, type ReactNode } from "react";
import workspaceAtmosphere from "@/assets/odicci/workspace-atmosphere.png";

export type OdicciMobileLayoutValue = {
  embed: boolean;
  toolbarBelow: boolean;
};

const OdicciMobileLayoutContext = createContext<OdicciMobileLayoutValue | null>(null);

export function OdicciMobileLayoutProvider({
  children,
  value = { embed: true, toolbarBelow: true },
}: {
  children: ReactNode;
  value?: OdicciMobileLayoutValue;
}) {
  return (
    <OdicciMobileLayoutContext.Provider value={value}>{children}</OdicciMobileLayoutContext.Provider>
  );
}

export function useOdicciMobileLayout() {
  return useContext(OdicciMobileLayoutContext);
}

/** Desktop-only. On mobile the grid is baked into the atmosphere PNG. */
export function OdicciLiveMesh({ svg }: { svg: string }) {
  if (useOdicciMobileLayout()?.embed) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 h-[1176px] w-[1565px] -translate-x-1/2 -translate-y-1/2 [&_svg]:block [&_svg]:size-full [&_svg]:max-w-none"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export function OdicciAtmosphereGlow() {
  if (!useOdicciMobileLayout()?.embed) return null;
  return (
    <img
      src={workspaceAtmosphere}
      alt=""
      decoding="async"
      draggable={false}
      className="pointer-events-none absolute inset-0 size-full max-w-none object-cover"
    />
  );
}
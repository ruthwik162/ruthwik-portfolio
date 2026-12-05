"use client";

import * as React from "react";

const PortalContainerContext = React.createContext<HTMLElement | null>(null);

export function ManagePortalProvider({
  container,
  children,
}: {
  container: HTMLElement | null;
  children: React.ReactNode;
}) {
  return (
    <PortalContainerContext.Provider value={container}>
      {children}
    </PortalContainerContext.Provider>
  );
}

export function useManagePortalContainer(): HTMLElement | null {
  return React.useContext(PortalContainerContext);
}

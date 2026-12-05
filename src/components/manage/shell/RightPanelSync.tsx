"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useManageShell, type RightPanelContextData } from "./ManageShellContext";

export function RightPanelSync({ data }: { data: RightPanelContextData }) {
  const { setRightPanelOverride } = useManageShell();
  const serialized = JSON.stringify(data);

  React.useEffect(() => {
    setRightPanelOverride(JSON.parse(serialized) as RightPanelContextData);
  }, [serialized, setRightPanelOverride]);

  React.useEffect(() => {
    return () => setRightPanelOverride(null);
  }, [setRightPanelOverride]);

  return null;
}

export function TopBarViewSwitcher({ children }: { children: React.ReactNode }) {
  const { viewSwitcherSlot } = useManageShell();
  if (!viewSwitcherSlot) return null;
  return createPortal(children, viewSwitcherSlot);
}

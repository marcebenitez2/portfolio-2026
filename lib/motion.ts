"use client";

import { useSyncExternalStore } from "react";
import { STORAGE_KEY } from "./motion-script";

const CHANGE = "motionchange";

export function setMotion(on: boolean, remember = true) {
  document.documentElement.dataset.motion = on ? "on" : "off";
  if (remember) {
    try {
      localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    } catch {
      // Private windows may refuse storage; the choice then lasts for this visit.
    }
  }
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  return () => window.removeEventListener(CHANGE, onChange);
}

export function useMotion() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.motion === "on",
    () => false,
  );
}

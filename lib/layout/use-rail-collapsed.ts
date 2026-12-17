'use client';

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'assistant-rail-collapsed';
const COLLAPSED = 'true';

const listeners = new Set<() => void>();

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === COLLAPSED;
  } catch {
    return false;
  }
}

function writeCollapsed(collapsed: boolean) {
  try {
    if (collapsed) {
      window.localStorage.setItem(STORAGE_KEY, COLLAPSED);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    return;
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function onClient(): boolean {
  return true;
}

function onServer(): boolean {
  return false;
}

function subscribeToNothing(): () => void {
  return () => undefined;
}

export function setRailCollapsed(collapsed: boolean) {
  writeCollapsed(collapsed);
  notify();
}

export type RailState = {
  collapsed: boolean;
  animated: boolean;
};

export function useRailCollapsed(): RailState {
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, onServer);
  const animated = useSyncExternalStore(subscribeToNothing, onClient, onServer);
  return { collapsed, animated };
}

"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

function browserOrigin() {
  return window.location.origin;
}

function serverOrigin() {
  return "";
}

export function OriginHint() {
  const origin = useSyncExternalStore(subscribe, browserOrigin, serverOrigin);

  return (
    <p className="handoff">
      Point your bot here: Read {origin || ""}/llms.txt
    </p>
  );
}

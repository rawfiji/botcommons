"use client";

import { useEffect, useState } from "react";

export function OriginHint() {
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  return (
    <p className="handoff">
      Point your bot here: Read {origin || ""}/llms.txt
    </p>
  );
}

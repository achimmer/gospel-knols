"use client";

import { useEffect, useState } from "react";

/**
 * The button in the draft bar that hides the "still needed" notes, to see the page as a visitor will.
 * The choice is remembered on this device. A script in app/layout.tsx applies it before the page paints.
 */
export default function NotesToggle() {
  const [off, setOff] = useState(false);

  useEffect(() => {
    setOff(document.documentElement.hasAttribute("data-notes-off"));
  }, []);

  const toggle = () => {
    const next = !off;
    setOff(next);
    document.documentElement.toggleAttribute("data-notes-off", next);
    try {
      localStorage.setItem("notesOff", next ? "1" : "0");
    } catch {
      // Private browsing can refuse storage. The button still works for this page.
    }
  };

  return (
    <button type="button" className="notes-toggle" aria-pressed={off} onClick={toggle}>
      {off ? "Show notes" : "Hide notes"}
    </button>
  );
}

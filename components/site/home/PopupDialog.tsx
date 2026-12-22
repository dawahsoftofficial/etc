"use client";

import { useEffect, useRef } from "react";

/**
 * The homepage popup's <dialog>. Opens once per browser tab session for the same content: when an admin marks
 * something else as new or changes the notice, `signature` changes and the popup opens again.
 */
export function PopupDialog({ signature, labelledBy, children }: { signature: string; labelledBy: string; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal || modal.open) return;
    try {
      const key = `etc:seen-popup:${hash(signature)}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Visitors can still see and close the popup when storage is disabled.
    }
    modal.showModal();
  }, [signature]);

  return (
    <dialog
      ref={dialog}
      id="home-popup"
      aria-labelledby={labelledBy}
      data-noprint
      onClick={(e) => {
        // a click on the dimmed backdrop (the dialog element itself, outside its content) closes it
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="mx-auto mb-auto mt-[max(1rem,8dvh)] max-h-[calc(92dvh-1rem)] w-[min(44rem,calc(100%-2rem))] overflow-y-auto overscroll-contain rounded-2xl border border-line bg-mint-50 p-0 text-ink shadow-lift backdrop:bg-green-950/60"
    >
      {children}
    </dialog>
  );
}

/** Short, stable key for sessionStorage (djb2). */
function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

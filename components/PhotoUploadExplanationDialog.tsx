"use client";

import {
  PHOTO_UPLOAD_EXPLANATION_BODY,
  PHOTO_UPLOAD_EXPLANATION_CANCEL,
  PHOTO_UPLOAD_EXPLANATION_CONFIRM,
  PHOTO_UPLOAD_EXPLANATION_TITLE,
} from "@/lib/device-permissions";
import { useEffect, useId, useRef, type RefObject } from "react";

type PhotoUploadExplanationDialogProps = {
  open: boolean;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  restoreFocusOnCloseRef: RefObject<boolean>;
  onCancel: () => void;
  onSelect: () => void;
};

export function PhotoUploadExplanationDialog({
  open,
  returnFocusRef,
  restoreFocusOnCloseRef,
  onCancel,
  onSelect,
}: PhotoUploadExplanationDialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCancelRef = useRef(onCancel);
  const [lead, rest] = PHOTO_UPLOAD_EXPLANATION_BODY.split("\n");
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!open) {
      return;
    }

    const dialog = dialogRef.current;
    const returnFocus = returnFocusRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancelRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) {
        return;
      }

      const nodes = [
        ...dialog.querySelectorAll<HTMLElement>("button:not([disabled])"),
      ];
      if (nodes.length === 0) {
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      const inside = active === dialog || dialog.contains(active);

      if (!inside) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
        return;
      }
      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      if (restoreFocusOnCloseRef.current) {
        returnFocus?.focus();
      }
      restoreFocusOnCloseRef.current = true;
    };
  }, [open, returnFocusRef, restoreFocusOnCloseRef]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-5">
      <button
        type="button"
        tabIndex={-1}
        aria-label="닫기"
        className="absolute inset-0 bg-black/30"
        onClick={onCancel}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        className="app-sheet-panel relative z-10 border border-foreground/10 bg-[hsl(var(--background))] px-5 py-5 shadow-[0_8px_24px_hsl(28_16%_16%/0.08)] outline-none"
      >
        <h2
          id={titleId}
          className="break-keep font-medium text-[1.15rem] leading-snug"
        >
          {PHOTO_UPLOAD_EXPLANATION_TITLE}
        </h2>
        <p
          id={bodyId}
          className="mt-3 text-[13px] leading-relaxed text-muted-foreground"
        >
          {lead}
          <br />
          {rest}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button type="button" className="btn-primary" onClick={onSelect}>
            {PHOTO_UPLOAD_EXPLANATION_CONFIRM}
          </button>
          <button type="button" className="btn-ghost" onClick={onCancel}>
            {PHOTO_UPLOAD_EXPLANATION_CANCEL}
          </button>
        </div>
      </div>
    </div>
  );
}

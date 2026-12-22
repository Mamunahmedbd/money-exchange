"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

interface ModalProps {
  title: string;
  trigger: React.ReactNode;
  triggerClassName: string;
  triggerLabel?: string;
  children: (close: () => void) => React.ReactNode;
}

export function Modal({ title, trigger, triggerClassName, triggerLabel, children }: ModalProps) {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => setOpen(false);

  useEffect(() => {
    if (open) ref.current?.showModal();
  }, [open]);

  // Next.js hides pages instead of unmounting them, so close on the way out.
  useLayoutEffect(() => () => setOpen(false), []);

  return (
    <>
      <button type="button" className={triggerClassName} aria-label={triggerLabel} onClick={() => setOpen(true)}>
        {trigger}
      </button>
      {open && (
        <dialog
          ref={ref}
          aria-labelledby={titleId}
          onClose={close}
          className="panel m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain p-4 text-start whitespace-normal text-white backdrop:bg-black/70 sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-base font-bold sm:text-lg">
              {title}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label={t("close")}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-white/10 hover:text-white"
            >
              <X className="size-5" />
            </button>
          </div>
          {children(close)}
        </dialog>
      )}
    </>
  );
}

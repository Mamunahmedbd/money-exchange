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
          className="panel m-auto w-[min(32rem,calc(100vw-2rem))] p-6 text-start whitespace-normal text-white backdrop:bg-black/70"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 id={titleId} className="text-lg font-bold">
              {title}
            </h2>
            <button type="button" onClick={close} aria-label={t("close")} className="cursor-pointer text-muted hover:text-white">
              <X className="size-5" />
            </button>
          </div>
          {children(close)}
        </dialog>
      )}
    </>
  );
}

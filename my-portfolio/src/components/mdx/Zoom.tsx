'use client';

import { Maximize2, X } from 'lucide-react';
import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

/**
 * Click-to-zoom for a figure. The figure itself stays a normal element; a
 * transparent button sits on top of it and opens a native <dialog>, which
 * gives focus trapping and Esc-to-close for free. Images close on any click;
 * diagrams only close from the backdrop or the button, so they can be
 * scrolled sideways on a phone.
 */
export function Zoom({
  label,
  kind,
  children,
  zoomed,
}: {
  /** What the figure shows, for the button and the dialog. */
  label: string;
  kind: 'image' | 'diagram';
  children: ReactNode;
  /** What to show enlarged. Defaults to `children`. */
  zoomed?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Leaving the page with the dialog open (Back, a link) unmounts it without a
  // close event, so drop the scroll lock here too.
  useEffect(
    () => () => document.documentElement.classList.remove('zoom-open'),
    []
  );

  function open() {
    dialog.current?.showModal();
    document.documentElement.classList.add('zoom-open');
  }

  function maybeClose(e: MouseEvent<HTMLDialogElement>) {
    const target = e.target as HTMLElement;
    if (
      target === e.currentTarget ||
      target.dataset.zoomDismiss !== undefined ||
      (kind === 'image' && target.tagName === 'IMG')
    ) {
      dialog.current?.close();
    }
  }

  return (
    <div className="group/zoom relative">
      {children}
      <button
        type="button"
        onClick={open}
        aria-label={`Enlarge: ${label}`}
        aria-haspopup="dialog"
        className="absolute inset-0 cursor-zoom-in rounded-[inherit]"
      >
        <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface/90 text-muted opacity-0 shadow-sm backdrop-blur transition-opacity group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100 [@media(hover:none)]:opacity-100">
          <Maximize2 className="h-3.5 w-3.5" aria-hidden />
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={label}
        className="zoom-dialog"
        onClick={maybeClose}
        onClose={() => document.documentElement.classList.remove('zoom-open')}
      >
        {kind === 'image' ? (
          <div
            data-zoom-dismiss
            className="flex h-full w-full items-center justify-center p-3 sm:p-10"
          >
            {zoomed ?? children}
          </div>
        ) : (
          <div
            data-zoom-dismiss
            className="flex h-full w-full overflow-auto p-3 sm:p-10"
          >
            <div className="zoom-diagram m-auto w-full max-w-6xl rounded-2xl border border-line bg-surface p-5 shadow-xl sm:p-8">
              {zoomed ?? children}
            </div>
          </div>
        )}
        <button
          type="button"
          autoFocus
          onClick={() => dialog.current?.close()}
          className="fixed right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-fg shadow-md sm:right-5 sm:top-5"
          aria-label="Close"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </dialog>
    </div>
  );
}

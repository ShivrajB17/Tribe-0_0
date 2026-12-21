'use client';

import { useEffect, useRef, type ReactNode } from 'react';

interface NativeDialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  variant?: 'modal' | 'drawer' | 'fullscreen';
  children: ReactNode;
}

/**
 * Accessible native <dialog> wrapper following Modern Web Guidance:
 * - Uses showModal() for top-layer rendering, inert page, focus containment,
 *   Escape dismissal, and automatic focus return.
 * - Uses closedby="any" with a pointer-bounds fallback for Safari.
 */
export function NativeDialog({
  open,
  onClose,
  ariaLabel,
  ariaLabelledBy,
  variant = 'modal',
  children,
}: NativeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isInsidePanel = (target: EventTarget | null, clientX: number, clientY: number) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const panel = dialog.querySelector('[data-dialog-panel]');
    if (!panel) return target !== dialog;
    const rect = panel.getBoundingClientRect();
    return (
      clientX >= rect.left &&
      clientX <= rect.right &&
      clientY >= rect.top &&
      clientY <= rect.bottom
    );
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDialogElement>) => {
    pressedOutsideRef.current = !isInsidePanel(event.target, event.clientX, event.clientY);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDialogElement>) => {
    if (
      variant !== 'fullscreen' &&
      pressedOutsideRef.current &&
      !isInsidePanel(event.target, event.clientX, event.clientY)
    ) {
      onClose();
    }
    pressedOutsideRef.current = false;
  };

  const handleCancel = (event: React.SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onClose();
  };

  const alignmentClasses =
    variant === 'drawer'
      ? 'items-stretch justify-end'
      : variant === 'fullscreen'
        ? 'items-stretch justify-stretch'
        : 'items-end justify-center p-0 sm:items-center sm:p-6';

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      onCancel={handleCancel}
      onClose={() => {
        if (open) onClose();
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className={`tribe-dialog ${alignmentClasses}`}
    >
      {open ? children : null}
    </dialog>
  );
}

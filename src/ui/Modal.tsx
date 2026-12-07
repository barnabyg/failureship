import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  testId: string;
  title: string;
  wide?: boolean;
  focusTitle?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** A dialog over everything. Nothing behind it can be used until it closes. */
export function Modal({
  testId,
  title,
  wide,
  focusTitle,
  onClose,
  children,
}: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    if (focusTitle) heading.current?.focus();
    return () => {
      element?.close();
    };
  }, [focusTitle]);
  return (
    <dialog
      ref={dialog}
      className={wide ? "modal modal-wide" : "modal"}
      data-testid={testId}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 ref={heading} tabIndex={focusTitle ? -1 : undefined}>
        {title}
      </h2>
      {children}
    </dialog>
  );
}

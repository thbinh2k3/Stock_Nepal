import { useEffect, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onOpenChange(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return createPortal(
    <div
      className="fs-dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onOpenChange(false);
        }
      }}
    >
      <div className="fs-dialog-positioner">
        <DialogCloseContext.Provider value={() => onOpenChange(false)}>
          {children}
        </DialogCloseContext.Provider>
      </div>
    </div>,
    document.body,
  );
}

import { createContext, useContext } from 'react';

const DialogCloseContext = createContext<(() => void) | null>(null);

export function DialogContent({
  className = '',
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const close = useContext(DialogCloseContext);
  return (
    <div
      role="dialog"
      aria-modal="true"
      className={`fs-dialog-content ${className}`.trim()}
      {...props}
    >
      {close && (
        <button
          type="button"
          className="fs-dialog-close"
          onClick={close}
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>
      )}
      {children}
    </div>
  );
}

export function DialogHeader({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`fs-dialog-header ${className}`.trim()} {...props} />;
}

export function DialogTitle({ className = '', ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={`fs-dialog-title ${className}`.trim()} {...props} />;
}

export function DialogDescription({
  className = '',
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={`fs-dialog-description ${className}`.trim()} {...props} />;
}

export function DialogFooter({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`fs-dialog-footer ${className}`.trim()} {...props} />;
}

import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';

const ModalContext = createContext(undefined);

export const ModalProvider = ({ children }) => {
  const [open, setOpen] = useState(false);
  // `settled` flips once the open animation has finished. Heavy children hang
  // off it so their mount cost never lands mid-animation.
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (open) return undefined;
    setSettled(false);
    return undefined;
  }, [open]);

  return (
    <ModalContext.Provider value={{ open, setOpen, settled, setSettled }}>
      {children}
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};

export function Modal({ children }) {
  return <ModalProvider>{children}</ModalProvider>;
}

export const ModalTrigger = ({ children, className, onClick, ...props }) => {
  const { setOpen } = useModal();
  return (
    <button
      type="button"
      className={cn('relative overflow-hidden', className)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        setOpen(true);
      }}
    >
      {children}
    </button>
  );
};

export const ModalClose = ({ children, className, onClick, ...props }) => {
  const { setOpen } = useModal();
  return (
    <button
      type="button"
      className={className}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        setOpen(false);
      }}
    >
      {children}
    </button>
  );
};

export const ModalBody = ({ children, className }) => {
  const { open, setOpen, setSettled } = useModal();

  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    // Runs on closing, and also if the page changes while the pop-up is open.
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  // Fallback in case onAnimationComplete never fires (interrupted animation,
  // reduced motion, tab backgrounded). Whichever wins, `settled` gets set once.
  useEffect(() => {
    if (!open) return undefined;
    const timer = window.setTimeout(() => setSettled(true), 400);
    return () => window.clearTimeout(timer);
  }, [open, setSettled]);

  const modalRef = useRef(null);
  useOutsideClick(modalRef, () => setOpen(false), open);
  useDialogKeys(modalRef, () => setOpen(false), open);

  return ReactDOM.createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="fixed inset-0 h-full w-full flex items-center justify-center z-50"
        >
          <Overlay />
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            className={cn(
              'min-h-[50%] max-h-[90%] md:max-w-[40%] bg-white border border-gray-100 md:rounded-2xl relative z-50 flex flex-col flex-1 overflow-hidden outline-none',
              className
            )}
            style={{ willChange: 'transform, opacity' }}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() => {
              // Also fires for the exit animation; without the guard `settled`
              // would stay true and the next open would mount heavy content
              // mid-transition again.
              if (open) setSettled(true);
            }}
          >
            <CloseIcon />
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

/**
 * Renders `children` only once the modal's open animation has finished, so an
 * expensive subtree (a lazy chart, a simulator) cannot stall the transition.
 */
export const ModalDeferred = ({ children, fallback = null }) => {
  const { settled } = useModal();
  return settled ? children : fallback;
};

export const ModalContent = ({ children, className }) => {
  return (
    <div className={cn('flex flex-col flex-1 p-8 md:p-10', className)}>
      {children}
    </div>
  );
};

export const ModalFooter = ({ children, className }) => {
  return (
    <div className={cn('flex justify-end p-4 bg-white', className)}>
      {children}
    </div>
  );
};

const Overlay = ({ className }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className={cn('fixed inset-0 h-full w-full bg-black bg-opacity-50 z-50', className)}
    />
  );
};

const CloseIcon = () => {
  const { setOpen } = useModal();
  return (
    <button
      type="button"
      onClick={() => setOpen(false)}
      aria-label="Close"
      className="absolute top-2 right-2 z-10 p-2.5 rounded-full bg-white/80 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
    >
      <svg
        aria-hidden="true"
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-gray-700 h-4 w-4 group-hover:scale-125 group-hover:rotate-3 transition duration-200"
      >
        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
        <path d="M18 6l-12 12" />
        <path d="M6 6l12 12" />
      </svg>
    </button>
  );
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

/** Escape closes, Tab stays inside, and focus goes back to the button that opened it. */
const useDialogKeys = (ref, close, open) => {
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (!open) return undefined;
    const box = ref.current;
    const before = document.activeElement;
    const title = box?.querySelector('h3, h4');
    if (title) box.setAttribute('aria-label', title.textContent);
    box?.focus({ preventScroll: true });
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        latest.current();
        return;
      }
      if (event.key !== 'Tab' || !box) return;
      const items = [...box.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (event.shiftKey ? at === first || at === box || !box.contains(at) : at === last || !box.contains(at)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    // The 3D room asks an open pop-up to close before it opens another project.
    const onAsk = () => latest.current();
    document.addEventListener('keydown', onKey);
    document.addEventListener('kj-close', onAsk);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('kj-close', onAsk);
      if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
    };
  }, [ref, open]);
};

export const useOutsideClick = (ref, callback, enabled = true) => {
  useEffect(() => {
    if (!enabled) return;
    const listener = (event) => {
      if (!ref.current || ref.current.contains(event.target)) return;
      callback(event);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, callback, enabled]);
};

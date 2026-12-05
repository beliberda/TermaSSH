import { useEffect, useRef } from 'react';

type Handler = () => void;

const stack: Handler[] = [];
let listening = false;

function onKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  const top = stack[stack.length - 1];
  if (!top) return;
  e.preventDefault();
  top();
}

function ensureListener() {
  if (listening) return;
  window.addEventListener('keydown', onKeyDown);
  listening = true;
}

/** Closes only the topmost layer (modal/popup) on Escape. */
export function useEscapeClose(onClose: () => void, enabled = true) {
  const ref = useRef(onClose);
  ref.current = onClose;

  useEffect(() => {
    if (!enabled) return;
    ensureListener();
    const handler: Handler = () => ref.current();
    stack.push(handler);
    return () => {
      const idx = stack.indexOf(handler);
      if (idx >= 0) stack.splice(idx, 1);
    };
  }, [enabled]);
}

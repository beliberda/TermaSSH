import { makeAutoObservable } from 'mobx';

export interface ConfirmAnchor {
  x: number;
  y: number;
}

export interface ConfirmRequest {
  anchor: ConfirmAnchor;
  message: string;
  confirmLabel?: string;
}

class ConfirmStore {
  current: (ConfirmRequest & { resolve: (ok: boolean) => void }) | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  ask(request: ConfirmRequest): Promise<boolean> {
    this.current?.resolve(false);
    return new Promise<boolean>((resolve) => {
      this.current = { ...request, resolve };
    });
  }

  settle(ok: boolean) {
    const cur = this.current;
    this.current = null;
    cur?.resolve(ok);
  }
}

export const confirmStore = new ConfirmStore();

/** Anchor just below the left edge of an element (e.g. the clicked button). */
export function anchorFromElement(el: Element): ConfirmAnchor {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.bottom + 4 };
}

export function confirmAt(request: ConfirmRequest): Promise<boolean> {
  return confirmStore.ask(request);
}

export function confirmDelete(
  message: string,
  anchor?: ConfirmAnchor,
): Promise<boolean> {
  return confirmAt({
    message,
    anchor: anchor ?? { x: window.innerWidth / 2 - 140, y: window.innerHeight / 3 },
  });
}

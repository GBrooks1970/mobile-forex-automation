import { describe, expect, it, vi } from 'vitest';
import { bindResizeLayout, layoutFor, type ResizeWindowLike } from '../../src/ui/layout.js';

describe('layoutFor (PRS §2.2 breakpoints)', () => {
  it('maps widths to the three layouts', () => {
    expect(layoutFor(375)).toBe('mobile');
    expect(layoutFor(768)).toBe('tablet');
    expect(layoutFor(1280)).toBe('desktop');
  });

  it('is correct on the exact boundaries', () => {
    expect(layoutFor(599)).toBe('mobile');
    expect(layoutFor(600)).toBe('tablet'); // 600-1024 inclusive is tablet
    expect(layoutFor(1024)).toBe('tablet');
    expect(layoutFor(1025)).toBe('desktop'); // > 1024 is desktop
  });
});

describe('bindResizeLayout (rAF resize throttling and cleanup)', () => {
  function fakeWindow(): {
    win: ResizeWindowLike;
    fireResize: () => void;
    flushFrames: () => void;
    pendingFrameCount: () => number;
    listenerCount: () => number;
  } {
    const listeners = new Set<() => void>();
    const frames = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    return {
      win: {
        addEventListener: (_type, listener) => {
          listeners.add(listener);
        },
        removeEventListener: (_type, listener) => {
          listeners.delete(listener);
        },
        requestAnimationFrame: (callback) => {
          const id = nextId++;
          frames.set(id, callback);
          return id;
        },
        cancelAnimationFrame: (handle) => {
          frames.delete(handle);
        },
      },
      fireResize: () => {
        for (const listener of [...listeners]) listener();
      },
      flushFrames: () => {
        const queued = [...frames.entries()];
        frames.clear();
        for (const [, cb] of queued) cb(0);
      },
      pendingFrameCount: () => frames.size,
      listenerCount: () => listeners.size,
    };
  }

  it('coalesces rapid resize bursts into one layout callback per frame', () => {
    const { win, fireResize, flushFrames, pendingFrameCount } = fakeWindow();
    const onLayout = vi.fn();
    const detach = bindResizeLayout(win, onLayout);

    fireResize();
    fireResize();
    fireResize();
    expect(onLayout).not.toHaveBeenCalled();
    expect(pendingFrameCount()).toBe(1);

    flushFrames();
    expect(onLayout).toHaveBeenCalledTimes(1);
    expect(pendingFrameCount()).toBe(0);

    detach();
  });

  it('cancels pending frames and removes the listener on detach', () => {
    const { win, fireResize, flushFrames, pendingFrameCount, listenerCount } = fakeWindow();
    const onLayout = vi.fn();
    const detach = bindResizeLayout(win, onLayout);

    expect(listenerCount()).toBe(1);
    fireResize();
    expect(pendingFrameCount()).toBe(1);

    detach();
    expect(listenerCount()).toBe(0);
    expect(pendingFrameCount()).toBe(0);

    flushFrames();
    fireResize();
    flushFrames();
    expect(onLayout).not.toHaveBeenCalled();
  });
});

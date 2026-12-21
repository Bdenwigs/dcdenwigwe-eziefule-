'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const REVEAL_SELECTOR =
  '.reveal-up, .reveal-left, .reveal-right, .reveal-scale, [data-aos]';

function applyAosDelayIfPresent(el) {
  const rawDelay = el.getAttribute('data-aos-delay');
  if (!rawDelay) return;
  const parsedDelay = Number(rawDelay);
  if (!Number.isFinite(parsedDelay) || parsedDelay <= 0) return;
  el.style.transitionDelay = `${Math.min(parsedDelay, 400)}ms`;
}

function markVisible(el) {
  el.classList.add('is-visible');
  if (el.hasAttribute('data-aos')) {
    el.classList.add('aos-animate');
  }
  if (el.style.transitionDelay) {
    window.setTimeout(() => {
      el.style.transitionDelay = '';
    }, 800);
  }
}

export default function MotionInit() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const root = document.documentElement;
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (reducedMotionQuery.matches || typeof IntersectionObserver === 'undefined') {
      root.classList.remove('motion-ready');
      document.querySelectorAll(REVEAL_SELECTOR).forEach(markVisible);
      return undefined;
    }

    root.classList.add('motion-ready');

    const observed = new WeakSet();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (!entry.isIntersecting) return;

          const isTallElement =
            entry.boundingClientRect.height > window.innerHeight * 0.7;
          if (entry.intersectionRatio >= 0.12 || isTallElement) {
            markVisible(el);
            observer.unobserve(el);
          }
        });
      },
      {
        threshold: [0, 0.12],
        rootMargin: '0px 0px -36px 0px',
      }
    );

    const registerElement = (el) => {
      if (!(el instanceof Element)) return;
      if (observed.has(el) || el.classList.contains('is-visible')) return;
      observed.add(el);
      applyAosDelayIfPresent(el);

      const rect = el.getBoundingClientRect();
      // Reveal elements already scrolled past or comfortably inside the initial viewport
      if (rect.bottom <= window.innerHeight * 0.96 && rect.top < window.innerHeight) {
        markVisible(el);
        return;
      }

      observer.observe(el);
    };

    const scanAll = () => {
      document.querySelectorAll(REVEAL_SELECTOR).forEach(registerElement);
    };

    const frameId = window.requestAnimationFrame(scanAll);

    const mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches(REVEAL_SELECTOR)) {
            registerElement(node);
          }
          node.querySelectorAll?.(REVEAL_SELECTOR).forEach(registerElement);
        }
      }
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    const handleMotionPreferenceChange = (event) => {
      if (event.matches) {
        root.classList.remove('motion-ready');
        document.querySelectorAll(REVEAL_SELECTOR).forEach(markVisible);
        observer.disconnect();
      }
    };

    reducedMotionQuery.addEventListener?.('change', handleMotionPreferenceChange);

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
      mutationObserver.disconnect();
      reducedMotionQuery.removeEventListener?.('change', handleMotionPreferenceChange);
    };
  }, [pathname]);

  return null;
}

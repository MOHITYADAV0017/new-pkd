import { useEffect, useRef } from "react";

const TRAIL_LENGTH = 6;
const INTERACTIVE =
  "a, button, [role='button'], input, select, textarea, label, summary, [data-cursor]";

/**
 * A smooth, magnetic-feeling custom cursor:
 * - a crisp core dot that tracks the pointer almost instantly
 * - a lagging ring that "drifts" behind it (the moving trail)
 * - a soft glow + comet trail dots for depth
 * - grows and changes colour over interactive elements
 * - click ripples
 *
 * Only activates on fine pointers and when reduced motion is not requested.
 */
export function Cursor() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const trailRef = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const glow = glowRef.current;
    const label = labelRef.current;
    if (!root || !dot || !ring || !glow) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    document.documentElement.classList.add("ks-cursor-active");

    const points = trailRef.current.filter((el): el is HTMLDivElement => el !== null);
    const state = {
      tx: window.innerWidth / 2,
      ty: window.innerHeight / 2,
      dotX: window.innerWidth / 2,
      dotY: window.innerHeight / 2,
      ringX: window.innerWidth / 2,
      ringY: window.innerHeight / 2,
      glowX: window.innerWidth / 2,
      glowY: window.innerHeight / 2,
      visible: false,
    };
    const trail = points.map(() => ({ x: state.tx, y: state.ty }));

    let raf = 0;
    const ripples = new Set<number>();

    const show = () => {
      if (state.visible) return;
      state.visible = true;
      root.classList.add("is-visible");
    };

    const hide = () => {
      state.visible = false;
      root.classList.remove("is-visible", "is-pressed");
    };

    const onMove = (event: PointerEvent) => {
      state.tx = event.clientX;
      state.ty = event.clientY;
      show();
    };

    const onOver = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const interactive = target.closest(INTERACTIVE);
      root.classList.toggle("is-hovering", Boolean(interactive));
      const isText = target.closest("input, textarea, select") !== null;
      root.classList.toggle("is-text", isText);

      const labelled = target.closest("[data-cursor-label]");
      if (label) label.textContent = labelled?.getAttribute("data-cursor-label") ?? "";
      root.classList.toggle("has-label", Boolean(labelled));
    };

    const onDown = () => root.classList.add("is-pressed");
    const onUp = () => root.classList.remove("is-pressed");

    const onRipple = (event: PointerEvent) => {
      const ripple = document.createElement("span");
      ripple.className = "ks-cursor-ripple";
      ripple.style.left = `${event.clientX}px`;
      ripple.style.top = `${event.clientY}px`;
      root.appendChild(ripple);
      const timer = window.setTimeout(() => {
        ripple.remove();
        ripples.delete(timer);
      }, 700);
      ripples.add(timer);
    };

    const onLeave = () => hide();
    const onEnter = () => show();

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerdown", onRipple, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerenter", onEnter);
    window.addEventListener("blur", onLeave);

    const animate = () => {
      state.dotX += (state.tx - state.dotX) * 0.7;
      state.dotY += (state.ty - state.dotY) * 0.7;
      state.ringX += (state.tx - state.ringX) * 0.2;
      state.ringY += (state.ty - state.ringY) * 0.2;
      state.glowX += (state.tx - state.glowX) * 0.09;
      state.glowY += (state.ty - state.glowY) * 0.09;

      dot.style.transform = `translate3d(${state.dotX}px, ${state.dotY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${state.ringX}px, ${state.ringY}px, 0) translate(-50%, -50%)`;
      glow.style.transform = `translate3d(${state.glowX}px, ${state.glowY}px, 0) translate(-50%, -50%)`;

      points.forEach((el, index) => {
        const point = trail[index];
        if (!point) return;
        const ease = 0.42 - index * 0.05;
        point.x += (state.tx - point.x) * ease;
        point.y += (state.ty - point.y) * ease;
        el.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
        el.style.opacity = `${0.55 - index * 0.07}`;
      });

      raf = window.requestAnimationFrame(animate);
    };
    raf = window.requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove("ks-cursor-active");
      window.cancelAnimationFrame(raf);
      ripples.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerdown", onRipple);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerenter", onEnter);
      window.removeEventListener("blur", onLeave);
      root.classList.remove("is-visible", "is-hovering", "is-text", "is-pressed", "has-label");
      if (label) label.textContent = "";
    };
  }, []);

  return (
    <div ref={rootRef} className="ks-cursor" aria-hidden="true">
      <div ref={glowRef} className="ks-cursor-glow" />
      {Array.from({ length: TRAIL_LENGTH }).map((_, index) => (
        <div
          key={index}
          ref={(el) => {
            trailRef.current[index] = el;
          }}
          className="ks-cursor-trail"
        />
      ))}
      <div ref={ringRef} className="ks-cursor-ring">
        <span className="ks-cursor-ring-dot" />
        <span ref={labelRef} className="ks-cursor-label" />
      </div>
      <div ref={dotRef} className="ks-cursor-dot" />
    </div>
  );
}

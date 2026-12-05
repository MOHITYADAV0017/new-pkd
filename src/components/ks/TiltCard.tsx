import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Gives any card a real perspective tilt that follows the pointer.
 * Children marked with `tilt-depth` pop out in 3D while the card rotates.
 */
export function TiltCard({
  children,
  className,
  innerClassName,
  intensity = 11,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-py * intensity).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * intensity).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((py + 0.5) * 100).toFixed(1)}%`);
    el.classList.add("is-tilting");
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.classList.remove("is-tilting");
  };

  return (
    <div ref={ref} className={cn("tilt", className)} onPointerMove={move} onPointerLeave={reset}>
      <div className={cn("tilt-inner", innerClassName)}>
        {children}
        <span className="tilt-glare" aria-hidden="true" />
      </div>
    </div>
  );
}

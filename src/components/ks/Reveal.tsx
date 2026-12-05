import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Fades + lifts content into view on scroll. Falls back to visible without JS. */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-revealed");
      return;
    }

    // Content already on screen stays put on first paint; only pieces that come
    // in later are hidden until they scroll into view and then play the entrance.
    // This also keeps markup visible if IntersectionObserver never fires
    // (embedded previews, printing, etc.).
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) return;

    el.classList.add("is-pending");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.remove("is-pending");
            el.classList.add("is-revealed");
            observer.disconnect();
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      // The union keeps the ref valid for every tag we allow.
      ref={ref as never}
      className={cn("reveal", className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

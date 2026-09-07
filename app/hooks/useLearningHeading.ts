import { useEffect, useRef } from "react";

export function useLearningHeading(transitionKey: string) {
  const learningAreaRef = useRef<HTMLDivElement>(null);
  const previousKey = useRef<string | null>(null);

  useEffect(() => {
    if (previousKey.current === null) {
      previousKey.current = transitionKey;
      return;
    }
    if (previousKey.current === transitionKey) return;
    previousKey.current = transitionKey;
    const heading = learningAreaRef.current?.querySelector<HTMLElement>("h1");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [transitionKey]);

  return learningAreaRef;
}

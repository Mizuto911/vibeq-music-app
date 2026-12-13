import React from "react";
import { useRef, useState, useCallback, useEffect } from "react";

export default function useResizeWidth(
  initialWidth: number,
  min: number,
  max: number,
  expandLeft: boolean = false,
  onMouseDown?: () => void,
  onMouseUp?: () => void,
) {
  const [width, setWidth] = useState(initialWidth);
  const sectionRef = useRef<HTMLDivElement>(null);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      onMouseDown?.();

      const section = sectionRef.current;
      if (!section) return;

      const startX = e.clientX;
      const startWidth = section.getBoundingClientRect().width;

      const onPointerMove = (e: PointerEvent) => {
        let newWidth = expandLeft
          ? startWidth + (startX - e.clientX)
          : startWidth + (e.clientX - startX);
        newWidth = Math.max(min, newWidth);
        newWidth = Math.min(max, newWidth);
        section.style.width = `${newWidth}px`;
      };

      const onPointerUp = (e: PointerEvent) => {
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerup", onPointerUp);
        onMouseUp?.();

        let finalWidth = expandLeft
          ? startWidth + (startX - e.clientX)
          : startWidth + (e.clientX - startX);
        finalWidth = Math.max(min, finalWidth);
        finalWidth = Math.min(max, finalWidth);
        setWidth(finalWidth);
      };

      document.addEventListener("pointermove", onPointerMove);
      document.addEventListener("pointerup", onPointerUp);
    },
    [width],
  );

  return { sectionRef, width, onPointerDown };
}

import { SyntheticEvent } from "react";
import { useCallback } from "react";
import { getColorSync } from "colorthief";

export default function useDominantColorPicker(
  callback: (color: { hex: string; isDark: boolean }) => void,
) {
  const dominantColorFinder = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      const color = getColorSync(img);
      callback({
        hex: color?.hex() ?? "",
        isDark: color?.isDark ?? false,
      });
    },
    [callback],
  );

  return dominantColorFinder;
}

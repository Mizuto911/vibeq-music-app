import { SyntheticEvent } from "react";
import { useCallback } from "react";
import { getColorSync } from "colorthief";
import { defaultLyricsBG } from "@/app/(main)/_components/SongDetails";

export default function useDominantColorPicker(
  callback: (color: { hex: string; isDark: boolean }) => void,
) {
  const dominantColorFinder = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      const color = getColorSync(img);
      callback({
        hex: color?.hex() ?? defaultLyricsBG,
        isDark: color?.isDark ?? false,
      });
    },
    [callback],
  );

  return dominantColorFinder;
}

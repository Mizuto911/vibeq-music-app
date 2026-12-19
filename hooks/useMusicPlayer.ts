import { useContext } from "react";
import { MusicPlayerContext } from "@/context/MusicPlayerContext";

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (!context)
    throw new Error("useMusicPlayer must be inside MusicPlayerProvider");
  return context;
}

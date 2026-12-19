"use client";

import MusicPlayerProvider from "@/context/MusicPlayerContext";
import QueueProvider from "@/context/QueueContext";
import { ReactNode } from "react";

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <MusicPlayerProvider>
      <QueueProvider>{children}</QueueProvider>
    </MusicPlayerProvider>
  );
}

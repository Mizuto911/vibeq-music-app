"use client";

import QueueProvider from "@/context/QueueContext";
import { ReactNode } from "react";

export default function Providers({ children }: { children: ReactNode }) {
  return <QueueProvider>{children}</QueueProvider>;
}

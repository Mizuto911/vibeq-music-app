"use client";

import { useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";

export default function HomeMainNav() {
  const currentParams = useSearchParams();
  const currentPath = usePathname();

  const activeQuery = currentParams.get("q");

  function handleHRef(q?: string) {
    const newParams = new URLSearchParams(currentParams.toString());

    if (q) newParams.set("q", q);
    else newParams.delete("q");

    const queryString = newParams.toString();
    return queryString ? currentPath + "?" + queryString : currentPath;
  }

  return (
    <nav className="flex gap-2 text-sm text-center pb-8">
      <Link
        href={handleHRef()}
        className={clsx(
          "rounded-full py-2 px-4 min-w-15 transition-all hover:scale-105 active:scale-95 shadow-2xl",
          activeQuery == null
            ? "bg-accent text-background font-bold"
            : "bg-background-lighter text-foreground",
        )}
      >
        All
      </Link>
      <Link
        href={handleHRef("song")}
        className={clsx(
          "rounded-full py-2 px-4 min-w-15 transition-all hover:scale-105 active:scale-95 shadow-xl",
          activeQuery === "song"
            ? "bg-accent text-background font-bold"
            : "bg-background-lighter text-foreground",
        )}
      >
        Song
      </Link>
      <Link
        href={handleHRef("artists")}
        className={clsx(
          "rounded-full py-2 px-4 min-w-15 transition-all hover:scale-105 active:scale-95 shadow-xl",
          activeQuery === "artists"
            ? "bg-accent text-background font-bold"
            : "bg-background-lighter text-foreground",
        )}
      >
        Artists
      </Link>
    </nav>
  );
}

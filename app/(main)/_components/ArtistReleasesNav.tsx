"use client";

import { useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";

export default function ArtistReleasesNav() {
  const currentParams = useSearchParams();
  const currentPath = usePathname();
  const activeQuery = currentParams.get("singles");

  function handleHRef(q?: string) {
    const newParams = new URLSearchParams(currentParams.toString());

    if (q === "singles") newParams.set("singles", "true");
    else newParams.delete("singles");

    const queryString = newParams.toString();
    return queryString ? currentPath + "?" + queryString : currentPath;
  }

  return (
    <nav className="flex gap-2 text-sm text-center px-6 pb-4">
      <Link
        href={handleHRef()}
        className={clsx(
          "rounded-full py-2 px-4 min-w-15 transition-all hover:scale-105 active:scale-95 shadow-2xl",
          activeQuery == null || activeQuery == "false"
            ? "bg-accent text-background font-bold"
            : "bg-background-lighter text-foreground",
        )}
      >
        Albums
      </Link>
      <Link
        href={handleHRef("singles")}
        className={clsx(
          "rounded-full py-2 px-4 min-w-15 transition-all hover:scale-105 active:scale-95 shadow-xl",
          activeQuery === "true"
            ? "bg-accent text-background font-bold"
            : "bg-background-lighter text-foreground",
        )}
      >
        Singles
      </Link>
    </nav>
  );
}

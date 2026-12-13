"use client";

import { useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { ReactNode, CSSProperties } from "react";

interface QueryLinkProps {
  className?: string;
  children?: ReactNode;
  style?: CSSProperties;
  name: string;
  value: string;
}

export default function QueryLink({
  className,
  children,
  name,
  value,
  style,
}: QueryLinkProps) {
  const currentParams = useSearchParams();
  const currentPath = usePathname();

  function handleHRef() {
    const newParams = new URLSearchParams(currentParams.toString());
    newParams.set(name, value);
    const queryString = newParams.toString();
    return queryString ? currentPath + "?" + queryString : currentPath;
  }

  return (
    <Link href={handleHRef()} replace className={className} style={style}>
      {children}
    </Link>
  );
}

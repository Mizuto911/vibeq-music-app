"use client";

import Icons from "@/utils/icons";
import { Ref } from "react";
import useResizeWidth from "@/hooks/useResizeWidth";

export default function UserLibrary() {
  const { sectionRef, width, onPointerDown } = useResizeWidth(
    280,
    250,
    500,
    false,
    () => (document.documentElement.style.cursor = "ew-resize"),
    () => (document.documentElement.style.cursor = ""),
  );

  return (
    <div className="flex">
      <UserLibrarySection width={width} ref={sectionRef} />
      <div
        onPointerDown={onPointerDown}
        className="w-2 h-full hover:cursor-ew-resize"
      ></div>
    </div>
  );
}

function UserLibrarySection({
  width,
  ref,
}: {
  width: number;
  ref: Ref<HTMLDivElement>;
}) {
  return (
    <section
      ref={ref}
      className="rounded-md bg-background-light p-4 w-70"
      style={{ width }}
    >
      <div className="flex justify-between items-center">
        <h2 className="text-md font-bold">Your Library</h2>
        <div className="flex gap-2">
          <button className="text-xl bg-background-lighter p-4 w-6 h-6 rounded-full grid place-content-center">
            +
          </button>
          <button className="grid place-content-center">
            <Icons.Expand className="text-xl" />
          </button>
        </div>
      </div>
    </section>
  );
}

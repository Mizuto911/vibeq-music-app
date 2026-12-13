"use client";

import useDominantColorPicker from "@/hooks/useDominantColorPicker";
import { Artist } from "@/server/actions/artist";
import { ReactNode, useState } from "react";
import Image from "next/image";

export default function ArtistPageHeader({
  artist,
  children,
}: {
  artist: Artist;
  children: ReactNode;
}) {
  const [headerColor, setHeaderColor] = useState<string>(
    "var(--background-lighter)",
  );
  const dominantColorPicker = useDominantColorPicker((color) => {
    setHeaderColor(color.hex);
  });

  return (
    <div
      className="h-70 p-5 flex gap-6"
      style={{
        background: `linear-gradient(to top, transparent, ${headerColor}, ${headerColor}`,
      }}
    >
      <div className="h-full aspect-square shadow-xl shadow-background rounded-full">
        <Image
          className="w-full h-full object-cover rounded-full"
          onLoad={dominantColorPicker}
          src={artist.profile_url as string}
          alt={`${artist.name} Profile Photo`}
          width={1000}
          height={1000}
        />
      </div>
      {children}
    </div>
  );
}

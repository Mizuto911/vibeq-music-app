"use client";

import Image from "next/image";
import Link from "next/link";
import Icons from "@/utils/icons";
import { useEffect, useState, useRef, Ref } from "react";
import { useSearchParams } from "next/navigation";
import { getSongDetails, type SongDetails } from "@/server/actions/song";
import useDominantColorPicker from "@/hooks/useDominantColorPicker";
import useResizeWidth from "@/hooks/useResizeWidth";
import SongDetailsLoading from "./SongDetailsLoading";
import clsx from "clsx";

export type LyricsBackground = {
  background: string;
  isDark: boolean;
};

export const defaultLyricsBG = "#5a1b22";

export default function SongDetails() {
  const { sectionRef, width, onPointerDown } = useResizeWidth(
    280,
    250,
    500,
    true,
    () => (document.documentElement.style.cursor = "ew-resize"),
    () => (document.documentElement.style.cursor = ""),
  );

  return (
    <div className="flex">
      <div
        onPointerDown={onPointerDown}
        className="w-2 h-full hover:cursor-ew-resize"
      ></div>
      <SongDetailsSection width={width} ref={sectionRef} />
    </div>
  );
}

function SongDetailsSection({
  width,
  ref,
}: {
  width: number;
  ref: Ref<HTMLDivElement>;
}) {
  const currentParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [songDetails, setSongDetails] = useState<SongDetails | null>(null);
  const [isExtendDesc, setIsExtendDesc] = useState(false);
  const [lyricsColor, setLyricsColor] = useState<LyricsBackground>({
    background: defaultLyricsBG,
    isDark: true,
  });
  const descRef = useRef<HTMLParagraphElement>(null);
  const song = currentParams.get("song");

  const dominantColorPicker = useDominantColorPicker((color) => {
    setLyricsColor({
      background: color.hex,
      isDark: color.isDark,
    });
  });

  const ellipsisActive = descRef.current
    ? descRef.current.scrollHeight > descRef.current.clientHeight
    : false;

  useEffect(() => {
    async function fetchData() {
      if (!song) {
        setSongDetails(null);
        return;
      }
      setIsLoading(true);
      const response = await getSongDetails(song);
      setIsLoading(false);
      if (!response.success || !response.data) {
        console.log(response.error);
        return;
      }
      setSongDetails(response.data);
    }
    setIsExtendDesc(false);
    fetchData();
  }, [song]);

  useEffect(() => {
    if (!songDetails?.cover_url) {
      setLyricsColor({
        background: defaultLyricsBG,
        isDark: true,
      });
    }
  }, [songDetails]);

  if (isLoading) return <SongDetailsLoading width={width} />;

  return (
    <section
      ref={ref}
      className="rounded-md bg-background-light overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-scrollbar-thumb [&::-webkit-scrollbar-thumb]:rounded-full"
      style={{ width }}
    >
      {songDetails ? (
        <>
          {songDetails.cover_url ? (
            <div className="w-full h-90 rounded-t-md relative group">
              <Image
                src={songDetails.cover_url}
                alt={`${songDetails.title} Song Cover`}
                onLoad={dominantColorPicker}
                width={500}
                height={500}
                className="w-full h-full rounded-t-md object-cover z-0 absolute top-0 left-0 opacity-50 group-hover:opacity-100 transition-opacity duration-500"
              />
              <div
                className="w-full h-full absolute top-0 left-0 rounded-t-md pointer-events-none z-5 
              bg-[linear-gradient(to_bottom,var(--background-light)_0%,transparent_30%,transparent_70%,var(--background-light)_100%)]"
              ></div>
              <div className="w-full h-full flex flex-col justify-between relative z-10">
                <h2 className="text-md font-bold p-4">Song Details</h2>
                <div className="p-4">
                  <h3 className="text-lg font-bold mt-2 line-clamp-1">
                    {songDetails.title}
                  </h3>
                  <p className="text-sm opacity-50">
                    {songDetails.artist_name}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="m-4 aspect-square relative">
              <h2 className="text-md font-bold pt-1 mb-4">Song Details</h2>
              <div className="w-full aspect-square rounded-md grid place-content-center text-4xl bg-background">
                <Icons.Note className="opacity-60" />
              </div>
              <div className="my-4">
                <h3 className="text-lg font-bold line-clamp-1">
                  {songDetails.title}
                </h3>
                <p className="text-sm opacity-50">{songDetails.artist_name}</p>
              </div>
            </div>
          )}
          <div
            className="rounded-xl p-4 m-4 relative"
            style={{ backgroundColor: lyricsColor.background }}
          >
            <div
              className={
                lyricsColor.isDark ? "text-foreground" : "text-background"
              }
            >
              <h3 className="font-bold text-md">Lyrics Preview</h3>
              <p className="text-md font-extrabold opacity-80 mt-2">
                Started like a whisper, but grew as I flew At times, I almost
                miss her, just do as I do We can't lose, it's confusing, but I
                need you to trust me...
              </p>
            </div>
            <div className="w-full h-20 absolute bottom-0 left-0 grid place-content-center">
              <div
                className="w-full h-full absolute bottom-0 left-0 rounded-t-md pointer-events-none z-5 rounded-b-xl"
                style={{
                  background: `linear-gradient(to bottom,transparent,${lyricsColor.background},${lyricsColor.background})`,
                }}
              ></div>
              <Link
                href=""
                className={clsx(
                  "text-sm font-bold hover:underline absolute bottom-0 w-full text-center p-3 z-10",
                  !lyricsColor.isDark && "text-background",
                )}
              >
                Show more
              </Link>
            </div>
          </div>
          <div className="rounded-xl bg-background-lighter m-4">
            {songDetails.profile_url ? (
              <div className="w-full aspect-4/3 relative">
                <Image
                  src={songDetails.profile_url}
                  alt={`${songDetails.artist_name} Profile Picture`}
                  width={500}
                  height={500}
                  className="w-full h-full rounded-t-md object-cover z-0 absolute top-0 left-0"
                />
                <div
                  className="w-full h-full absolute top-0 left-0 rounded-t-md pointer-events-none z-5 
                bg-[linear-gradient(to_bottom,var(--background-light)_0%,transparent_30%)]"
                ></div>
                <h2 className="text-md font-bold p-4 relative z-10">
                  About the Artist
                </h2>
              </div>
            ) : (
              <h2 className="text-md font-bold p-4">About the Artist</h2>
            )}
            <div className="p-4 flex flex-col">
              <h2 className="text-md font-bold">{songDetails.artist_name}</h2>
              <div className="flex justify-between items-center mt-2">
                <p className="text-sm opacity-50">1K monthly listeners</p>
                <button className="p-2 rounded-full border-foreground border min-w-20 text-sm cursor-pointer hover:bg-background-light transition-colors">
                  Follow
                </button>
              </div>
              <p
                ref={descRef}
                className={clsx(
                  "mt-4 opacity-50 text-sm text-justify",
                  !isExtendDesc && "line-clamp-4",
                )}
              >
                {songDetails.artist_description}
              </p>
              {ellipsisActive && (
                <button
                  onClick={() => setIsExtendDesc((prev) => !prev)}
                  className="text-sm mt-2 font-bold opacity-50 hover:underline cursor-pointer ml-auto"
                >
                  {isExtendDesc ? "See less" : "See more"}
                </button>
              )}
            </div>
          </div>
          <div className="rounded-xl bg-background-lighter m-4 p-4">
            <div className="flex justify-between items-center">
              <h2 className="text-md font-bold">Next in queue</h2>
              <Link
                href=""
                className="text-xs font-bold opacity-50 hover:underline"
              >
                Open Queue
              </Link>
            </div>
            <div className="w-full flex justify-between items-center cursor-pointer transition-colors hover:bg-background-light mt-3 rounded-md p-2">
              <div className="w-full h-auto flex gap-2">
                <Image
                  src="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/4291d437-90b9-4d56-b76f-f241cd87df24.jpg"
                  alt="FACT Song Cover"
                  width={500}
                  height={500}
                  className="w-12 h-12 object-cover rounded-md"
                />
                <div className="flex flex-col justify-center">
                  <h3 className="text-sm font-bold">FACT</h3>
                  <p className="opacity-50 text-sm">常闇トワ</p>
                </div>
              </div>
              <Icons.More className="text-xl" />
            </div>
          </div>
        </>
      ) : (
        <div className="w-full h-full flex flex-col justify-center items-center">
          <h3 className="text-lg font-bold">No Music Selected</h3>
          <p className="text-sm">Find music to play!</p>
          <button className="text-sm font-bold bg-accent text-background transition-transform cursor-pointer hover:scale-105 active:scale-95 mt-4 px-4 py-1 rounded-full">
            Search
          </button>
        </div>
      )}
    </section>
  );
}

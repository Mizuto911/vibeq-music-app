import PopularSongItem from "@/app/(main)/_components/PopularSongItem";
import { getArtist, Artist } from "@/server/actions/artist";
import SongItem from "@/app/(main)/_components/SongItem";
import { Suspense } from "react";
import Icons from "@/utils/icons";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";

interface ArtistPageProps {
  params: Promise<{ artistID?: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ArtistPage({
  params,
  searchParams,
}: ArtistPageProps) {
  const { artistID } = await params;

  if (!artistID) {
    // Error State
    return;
  }

  const artistData = await getArtist(artistID);

  if (!artistData.success) {
    // Error State
    return;
  }

  const artist = artistData.data as Artist;

  return (
    <section className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden rounded-md bg-background-light [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-scrollbar-thumb [&::-webkit-scrollbar-thumb]:rounded-full">
      <div className="h-70 bg-red-500 p-5 flex gap-6">
        <div className="h-full aspect-square shadow-xl shadow-background rounded-full">
          <Image
            className="w-full h-full object-cover rounded-full"
            src={artist.profile_url as string}
            alt={`${artist.name} Profile Photo`}
            width={1000}
            height={1000}
          />
        </div>
        <div className="h-full flex flex-col justify-end gap-4">
          <h1 className="text-7xl font-bold">{artist.name}</h1>
          <p className="text-xl">1M monthly listeners</p>
        </div>
      </div>
      <div className="p-5 flex items-center gap-5">
        <button className="w-13 h-13 cursor-pointer rounded-full bg-accent grid place-content-center shadow-xl hover:scale-110 transition-all">
          <Icons.Play className="text-background text-lg" />
        </button>
        <button className="font-bold p-2 rounded-full border-foreground border min-w-20 text-sm cursor-pointer hover:scale-105 active:scale-95 transition-transform">
          Follow
        </button>
      </div>
      <div>
        <h2 className="text-2xl font-bold px-6 py-4">Popular</h2>
        <div className="mx-6">
          <PopularSongItem />
          <PopularSongItem />
          <PopularSongItem />
          <PopularSongItem />
          <PopularSongItem />
        </div>
      </div>
      <div className="mt-5">
        <h2 className="text-2xl font-bold px-6 py-4">Releases</h2>
        <Suspense fallback={null}>
          <NavMenu searchParams={searchParams} artistID={artist.id} />
        </Suspense>
        <div className="mx-6 flex items-center gap-8">
          <SongItem
            key="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
            getSongQuery={() => {
              const nextParams = new URLSearchParams();
              for (const [key, value] of Object.entries(params)) {
                if (key === "song" || value === undefined) continue;
                for (const item of Array.isArray(value) ? value : [value]) {
                  nextParams.append(key, item);
                }
              }
              nextParams.set("song", "34ae8eec-564a-4b5f-88b3-479155290eb4");
              const queryString = nextParams.toString();
              return `/?${queryString}`;
            }}
          />
          <SongItem
            key="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
            getSongQuery={() => {
              const nextParams = new URLSearchParams();
              for (const [key, value] of Object.entries(params)) {
                if (key === "song" || value === undefined) continue;
                for (const item of Array.isArray(value) ? value : [value]) {
                  nextParams.append(key, item);
                }
              }
              nextParams.set("song", "34ae8eec-564a-4b5f-88b3-479155290eb4");
              const queryString = nextParams.toString();
              return `/?${queryString}`;
            }}
          />
          <SongItem
            key="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
            getSongQuery={() => {
              const nextParams = new URLSearchParams();
              for (const [key, value] of Object.entries(params)) {
                if (key === "song" || value === undefined) continue;
                for (const item of Array.isArray(value) ? value : [value]) {
                  nextParams.append(key, item);
                }
              }
              nextParams.set("song", "34ae8eec-564a-4b5f-88b3-479155290eb4");
              const queryString = nextParams.toString();
              return `/?${queryString}`;
            }}
          />
          <SongItem
            key="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
            getSongQuery={() => {
              const nextParams = new URLSearchParams();
              for (const [key, value] of Object.entries(params)) {
                if (key === "song" || value === undefined) continue;
                for (const item of Array.isArray(value) ? value : [value]) {
                  nextParams.append(key, item);
                }
              }
              nextParams.set("song", "34ae8eec-564a-4b5f-88b3-479155290eb4");
              const queryString = nextParams.toString();
              return `/?${queryString}`;
            }}
          />
          <SongItem
            key="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
            getSongQuery={() => {
              const nextParams = new URLSearchParams();
              for (const [key, value] of Object.entries(params)) {
                if (key === "song" || value === undefined) continue;
                for (const item of Array.isArray(value) ? value : [value]) {
                  nextParams.append(key, item);
                }
              }
              nextParams.set("song", "34ae8eec-564a-4b5f-88b3-479155290eb4");
              const queryString = nextParams.toString();
              return `/?${queryString}`;
            }}
          />
        </div>
      </div>
      <div className="mt-5">
        <h2 className="text-2xl font-bold px-6 py-4">About</h2>
        <div className="mx-6 mb-6 p-4 bg-background-lighter shadow-xl shadow-background rounded-md flex flex-col gap-5 w-full max-w-250">
          <h2 className="font-bold">1,000,000 monthly listerners</h2>
          <p>{artist.description}</p>
        </div>
      </div>
    </section>
  );
}

async function NavMenu({
  artistID,
  searchParams,
}: {
  artistID: number;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = params.singles;

  function hrefFor(nextQuery?: string) {
    const nextParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (key === "singles" || value === undefined) continue;
      for (const item of Array.isArray(value) ? value : [value]) {
        nextParams.append(key, item);
      }
    }
    if (nextQuery !== undefined) nextParams.set("singles", nextQuery);
    const queryString = nextParams.toString();
    return queryString ? `${artistID}/?${queryString}` : `${artistID}/`;
  }

  return (
    <nav className="flex gap-2 text-sm text-center pb-4 mx-6">
      <Link
        href={hrefFor()}
        className={clsx(
          "rounded-full py-2 px-4 min-w-15 transition-all hover:scale-105 active:scale-95 shadow-xl",
          query === undefined || query === "false"
            ? "bg-accent text-background font-bold"
            : "bg-background-lighter text-foreground",
        )}
      >
        Albums
      </Link>
      <Link
        href={hrefFor("true")}
        className={clsx(
          "rounded-full py-2 px-4 min-w-15 transition-all hover:scale-105 active:scale-95 shadow-xl",
          query === "true"
            ? "bg-accent text-background font-bold"
            : "bg-background-lighter text-foreground",
        )}
      >
        Singles
      </Link>
    </nav>
  );
}

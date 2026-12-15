import PopularSongItem from "@/app/(main)/_components/PopularSongItem";
import { getArtist, Artist } from "@/server/actions/artist";
import SongItem from "@/app/(main)/_components/SongItem";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import Icons from "@/utils/icons";
import Link from "next/link";
import clsx from "clsx";
import ArtistPageHeader from "@/app/(main)/_components/ArtistPageHeader";
import ArtistReleasesNav from "@/app/(main)/_components/ArtistReleasesNav";

interface ArtistPageProps {
  params: Promise<{ artistID?: string }>;
}

export default async function ArtistPage({ params }: ArtistPageProps) {
  "use cache";
  cacheLife("days");

  const { artistID } = await params;
  if (!artistID) {
    // Error State
    return;
  }
  const artistData = await getArtist({ id: Number(artistID) });
  if (!artistData.success) {
    // Error State
    return;
  }
  const artist = artistData.data as Artist;

  return (
    <section className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden rounded-md bg-background-light [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-scrollbar-thumb [&::-webkit-scrollbar-thumb]:rounded-full">
      <ArtistPageHeader artist={artist}>
        <div className="h-full flex flex-col justify-end gap-4">
          <h1 className="text-7xl font-bold">{artist.name}</h1>
          <p className="text-xl">1M monthly listeners</p>
        </div>
      </ArtistPageHeader>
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
        <ArtistReleasesNav />
        <div className="mx-6 flex items-center gap-8">
          <SongItem
            id="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
          />
          <SongItem
            id="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
          />
          <SongItem
            id="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
          />
          <SongItem
            id="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
          />
          <SongItem
            id="34ae8eec-564a-4b5f-88b3-479155290eb4"
            coverSrc="https://br-billowing-rice-b3586edm.storage.c-4.ap-southeast-1.aws.neon.tech/song-covers/ece35847-5fec-4210-85f0-f82c66b6d29e.jpg"
            name="Resting Power"
            artist="Calliope Mori"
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

import Link from "next/link";
import clsx from "clsx";
import { Suspense } from "react";
import SongItem from "../_components/SongItem";
import ArtistItem from "../_components/ArtistItem";
import UploadForm from "../_components/UploadForm";
import HomeMainNav from "../_components/HomeMainNav";
import { Artist, getArtists } from "@/server/actions/artist";
import { Song, getSongs } from "@/server/actions/song";
import ItemLoading from "../_components/ItemLoading";

interface HomeProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Home({ searchParams }: HomeProps) {
  return (
    <section className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden rounded-md bg-background-light px-8 py-4 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-scrollbar-thumb [&::-webkit-scrollbar-thumb]:rounded-full">
      {/* <Suspense fallback={null}>
        <NavMenu searchParams={searchParams} />
      </Suspense> */}
      <HomeMainNav />
      <div>
        <h2 className="text-xl font-bold">Recommended For You</h2>
        <div className="flex flex-row gap-8">
          <Suspense fallback={<Loading />}>
            <SongList searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
      <div className="mt-8">
        <h2 className="text-xl font-bold">Your Favorite Artists</h2>
        <div className="flex flex-row gap-8">
          <Suspense fallback={<Loading />}>
            <ArtistList />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

function Loading() {
  return (
    <>
      <ItemLoading />
      <ItemLoading />
      <ItemLoading />
      <ItemLoading />
    </>
  );
}

async function ArtistList() {
  const artists = (await getArtists()) as { success: boolean; data: Artist[] };
  const artistItems = artists.data.map((artist) => (
    <ArtistItem
      key={artist.id}
      name={artist.name}
      profileSrc={artist.profile_url}
    />
  ));

  return <>{artistItems}</>;
}

async function SongList({ searchParams }: HomeProps) {
  const songs = (await getSongs()) as { success: boolean; data: Song[] };
  const params = await searchParams;
  const songItems = songs.data.map((song) => (
    <SongItem
      key={song.id}
      id={song.id}
      coverSrc={song.cover_url}
      name={song.title}
      artist={song.artist_name}
    />
  ));

  return <>{songItems}</>;
}

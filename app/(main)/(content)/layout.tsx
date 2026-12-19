import { connection } from "next/server";
import getCurrentUser from "@/utils/auth";
import Icons from "@/utils/icons";
import SearchBar from "../_components/SearchBar";
import UserMenu from "../_components/UserMenu";
import SongDetails from "../_components/SongDetails";
import { ReactNode } from "react";
import MusicPlayer from "../_components/MusicPlayer";
import UserLibrary from "../_components/UserLibrary";
import { Suspense } from "react";
import UploadForm from "../_components/UploadForm";
import ClientProviders from "../_components/ClientProviders";

interface MainRootProps {
  children: ReactNode;
}

export default async function MainRoot({ children }: MainRootProps) {
  await connection();
  const user = await getCurrentUser();

  return (
    <ClientProviders>
      <div className="flex h-screen flex-col items-center justify-between overflow-hidden bg-background font-sans">
        <header className="flex w-full shrink-0 items-center justify-between p-3">
          <div className="flex gap-2 items-center">
            <Icons.TempLogo className="text-xl text-primary" />
            <h1 className="font-bold text-xl text-primary">VibeQ</h1>
          </div>
          <SearchBar />
          <UserMenu user={user} />
        </header>
        <main className="flex min-h-0 w-full flex-1 justify-between">
          <UserLibrary />
          {children}
          <SongDetails />
        </main>
        <MusicPlayer />
        <Suspense fallback={null}>
          <UploadForm />
        </Suspense>
      </div>
    </ClientProviders>
  );
}

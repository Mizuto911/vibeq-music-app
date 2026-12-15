import { useEffect } from "react";
import { SongInfo } from "./useMusicPlayerState";
import { Song, getSong, requestSongURL } from "@/server/actions/song";

export default function useQuerySong(
  query: string | null,
  callback: (song: SongInfo) => void,
) {
  useEffect(() => {
    async function getCurrentSong() {
      if (!query) return;
      const response = await getSong({ id: query });
      if (!response.success) {
        console.log(response.error);
        return;
      }
      const data = response.data as Song;
      const url = await requestSongURL({ key: `${data.id}.${data.extType}` });

      if (!url.success) {
        console.log(url.error);
        return;
      }

      callback({
        title: data.title,
        artistName: data.artist_name,
        coverUrl: data.cover_url,
        url: url.data,
      });
    }
    getCurrentSong();
  }, [query]);
}

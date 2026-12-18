import { createContext, ReactNode, useEffect, useState } from "react";
import { Song } from "@/server/actions/song";
import {
  clearQueue,
  createQueueItem,
  deleteQueueItem,
  getQueueSongs,
  updateQueueItem,
} from "@/server/actions/queue";

interface QueueContextInterface {
  queue: Song[] | undefined;
  currentSong: Song | undefined;
  showQueueTab: boolean;
  closeQueueTab: () => void;
  toggleQueueTab: () => void;
  getNext: () => void;
  addQueueItem: (songID: string) => void;
  changeQueueOrder: (
    songID: string,
    prevID: string | null,
    nextID: string | null,
  ) => void;
  removeQueueItem: (songID: string) => void;
  emptyQueue: () => void;
}

export type LocalStorageCurrentSong = {
  current_song: Song;
  current_time: number;
};

const QueueContext = createContext<QueueContextInterface | null>(null);

export default function QueueProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Song[]>();
  const [showQueueTab, setShowQueueTab] = useState(false);
  const [currentSong, setCurrentSong] = useState<Song>();

  useEffect(() => {
    async function getQueue() {
      const response = await getQueueSongs();
      if (!response.success) {
        console.error(response.error);
        return;
      }
      const cSongUnparsed = localStorage.getItem("current_song");

      if (cSongUnparsed) {
        const cSong = JSON.parse(cSongUnparsed) as LocalStorageCurrentSong;
        setCurrentSong(cSong.current_song);
        setQueue(response.data);
      } else {
        setCurrentSong(response.data[0]);
        setQueue(response.data.slice(1));
      }
    }

    getQueue();
  }, []);

  async function getNext() {
    if (!queue) return;
    const nextSong = queue[0];
    const response = await removeQueueItem(nextSong.id);
    if (!response.success) {
      console.error(response.error);
      return;
    }
    setCurrentSong(nextSong);
  }

  function toggleQueueTab() {
    setShowQueueTab((prev) => !prev);
  }

  function closeQueueTab() {
    setShowQueueTab(false);
  }

  async function addQueueItem(songID: string) {
    const response = await createQueueItem({ song_id: songID });
    if (!response.success) {
      console.error(response.error);
      return;
    }
    if (!currentSong) setCurrentSong(response.data);
    else setQueue((prev) => (prev ? [...prev, response.data] : undefined));
  }

  async function changeQueueOrder(
    songID: string,
    prevID: string | null,
    nextID: string | null,
  ) {
    const response = await updateQueueItem({
      song_id: songID,
      prev_song_id: prevID,
      next_song_id: nextID,
    });
    if (!response.success) {
      console.error(response.error);
      return;
    }
    return response;
  }

  async function removeQueueItem(songID: string) {
    const response = await deleteQueueItem({ song_id: songID });
    if (response.success)
      setQueue((prev) => prev?.filter((data) => data.id !== songID));
    else console.error(response.error);
    return response;
  }

  async function emptyQueue() {
    const response = await clearQueue();
    if (!response.success) console.error(response.error);
    return response;
  }

  return (
    <QueueContext.Provider
      value={{
        queue,
        showQueueTab,
        currentSong,
        toggleQueueTab,
        closeQueueTab,
        getNext,
        addQueueItem,
        changeQueueOrder,
        removeQueueItem,
        emptyQueue,
      }}
    >
      {children}
    </QueueContext.Provider>
  );
}

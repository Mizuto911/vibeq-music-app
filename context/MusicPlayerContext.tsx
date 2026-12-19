import { getSong, requestSongURL, Song } from "@/server/actions/song";
import lsUtils from "@/utils/localStorageUtils";
import {
  createContext,
  ReactNode,
  useRef,
  useState,
  useEffect,
  RefObject,
  useReducer,
} from "react";

export type CurrentSong = Song & {
  url: string;
};

export type LastSongState = {
  id: string;
  time: number;
};

interface MusicPlayerContextInterface {
  audioRef: RefObject<HTMLAudioElement | null>;
  currentSong: CurrentSong | null;
  lastSongState: LastSongState | null;
  isLoop: boolean;
  isShuffle: boolean;
  currentTime: number;
  isPlaying: boolean;
  duration: number;
  muted: boolean;
  volume: number;
  isLoading: boolean;
  playSong: (id: string) => void;
  togglePlaying: () => void;
  toggleMute: () => void;
  setVolume: (volume: number) => void;
  toggleLoop: () => void;
  seek: (time: number) => void;
}

export const MusicPlayerContext =
  createContext<MusicPlayerContextInterface | null>(null);

interface MusicState {
  currentSong: CurrentSong | null;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
}

type MusicAction =
  | { type: "SONG_LOAD"; data: CurrentSong }
  | { type: "SONG_LOADED"; data: number }
  | { type: "TIME_UPDATE"; data: number }
  | { type: "SEEK"; data: { time: number; onUpdate: () => void } }
  | { type: "TOGGLE_PLAY" }
  | { type: "SONG_ENDED" }
  | { type: "SONG_ERROR" };

function musicReducer(state: MusicState, action: MusicAction) {
  switch (action.type) {
    case "SONG_LOAD":
      return {
        ...state,
        currentSong: action.data,
        duration: 0,
        currentTime: 0,
        isPlaying: false,
      };
    case "SONG_LOADED":
      return {
        ...state,
        duration: action.data,
        isPlaying: true,
      };
    case "TIME_UPDATE":
      return {
        ...state,
        currentTime: action.data,
      };
    case "SEEK":
      action.data.onUpdate();
      return {
        ...state,
        currentTime: action.data.time,
      };
    case "TOGGLE_PLAY":
      return {
        ...state,
        isPlaying: !state.isPlaying,
      };
    case "SONG_ERROR":
    case "SONG_ENDED":
      return {
        ...state,
        isPlaying: false,
      };
  }
}

export default function MusicPlayerProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [music, setMusic] = useReducer(musicReducer, {
    duration: 0,
    currentSong: null,
    currentTime: 0,
    isPlaying: false,
  });
  const audioRef = useRef<HTMLAudioElement>(null);
  const [lastSongState, setLastSongState] = useState<LastSongState | null>(
    null,
  );
  const [isLoop, setIsLoop] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    const lastSong = lsUtils.get<LastSongState>("current_song");
    if (lastSong) {
      playSong(lastSong.id);
      seek(lastSong.time);
    }
    setLastSongState(lastSong);
  }, []);

  useEffect(() => {
    if (!audioRef.current) return;
    if (music.isPlaying) {
      audioRef.current.play().catch(() => setMusic({ type: "SONG_ERROR" }));
    } else {
      audioRef.current.pause();
    }
  }, [music.isPlaying]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (muted) {
      audioRef.current.volume = 0;
      return;
    }
    audioRef.current.volume = volume;
  }, [volume, muted]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (!audio) return;
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute("src");
      audio.load();
    };
  }, []);

  useEffect(() => {
    const loadingOff = () => setIsLoading(false);
    const loadingOn = () => setIsLoading(true);
    const onLoadedMetadata = () => {
      if (audioRef.current) {
        setMusic({ type: "SONG_LOADED", data: audioRef.current.duration });
      }
    };
    const onEnded = () => {
      setMusic({ type: "SONG_ENDED" });
    };
    const onTimeUpdate = () => {
      if (audioRef.current)
        setMusic({ type: "TIME_UPDATE", data: audioRef.current.currentTime });
    };

    if (!audioRef.current) return;
    audioRef.current.addEventListener("canplay", loadingOff);
    audioRef.current.addEventListener("playing", loadingOff);
    audioRef.current.addEventListener("waiting", loadingOn);
    audioRef.current.addEventListener("loadstart", loadingOn);
    audioRef.current.addEventListener("loadedmetadata", onLoadedMetadata);
    audioRef.current.addEventListener("ended", onEnded);
    audioRef.current.addEventListener("timeupdate", onTimeUpdate);

    return () => {
      if (!audioRef.current) return;
      audioRef.current.removeEventListener("canplay", loadingOff);
      audioRef.current.removeEventListener("playing", loadingOff);
      audioRef.current.removeEventListener("waiting", loadingOn);
      audioRef.current.removeEventListener("loadstart", loadingOn);
      audioRef.current.removeEventListener("loadedmetadata", onLoadedMetadata);
      audioRef.current.removeEventListener("ended", onEnded);
      audioRef.current.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, [audioRef]);

  async function playSong(id: string) {
    setIsLoading(true);
    const song = await getSong({ id });
    if (!song.success) {
      setIsLoading(false);
      console.error(song.error);
      return;
    }
    const response = await requestSongURL({
      key: `${song.data.id}.${song.data.extType}`,
    });
    if (!response.success) {
      setIsLoading(false);
      console.error(response.error);
      return;
    }
    setMusic({ type: "SONG_LOAD", data: { ...song.data, url: response.data } });
  }

  function toggleMute() {
    setMuted((prev) => !prev);
  }

  function setMusicVolume(volume: number) {
    const inRangeVolume = volume > 1 ? 1 : volume < 0 ? 0 : volume;
    setVolume(inRangeVolume);
  }

  function toggleLoop() {
    setIsLoop((prev) => !prev);
  }

  function togglePlaying() {
    setMusic({ type: "TOGGLE_PLAY" });
  }

  function seek(time: number) {
    setMusic({
      type: "SEEK",
      data: {
        time,
        onUpdate: () => {
          if (!audioRef.current) return;
          audioRef.current.currentTime = time;
        },
      },
    });
  }

  return (
    <MusicPlayerContext.Provider
      value={{
        ...music,
        audioRef,
        lastSongState,
        isLoop,
        isShuffle,
        isLoading,
        muted,
        volume,
        playSong,
        toggleLoop,
        toggleMute,
        togglePlaying,
        setVolume: setMusicVolume,
        seek,
      }}
    >
      {children}
    </MusicPlayerContext.Provider>
  );
}

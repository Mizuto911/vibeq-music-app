"use client";

import Image from "next/image";
import Icons from "@/utils/icons";
import timeFormatter from "@/utils/timeFormatter";
import Slider from "./Slider";
import { ChangeEvent, useContext } from "react";
import usePlayShortcut from "@/hooks/usePlayShortcut";
import clsx from "clsx";
import { QueueContext } from "@/context/QueueContext";
import { useMusicPlayer } from "@/hooks/useMusicPlayer";

export default function MusicPlayer() {
  const {
    audioRef,
    currentSong,
    currentTime,
    duration,
    isPlaying,
    muted,
    isLoop,
    volume,
    isLoading,
    toggleMute,
    togglePlaying,
    setVolume,
    toggleLoop,
    seek,
  } = useMusicPlayer();
  usePlayShortcut(() => togglePlaying(), [isPlaying]);

  function handleTimeChange(e: ChangeEvent<HTMLInputElement>) {
    if (!currentSong) return;
    const time = Number(e.target.value);
    seek(time);
  }

  function handleVolumeChange(e: ChangeEvent<HTMLInputElement>) {
    if (muted) return;
    setVolume(Number(e.target.value));
  }

  return (
    <section className="flex h-30 w-full shrink-0 items-center justify-between p-4">
      <div className="flex gap-4 w-60 items-center">
        {currentSong && (
          <>
            {currentSong.cover_url ? (
              <Image
                src={currentSong.cover_url}
                className="w-14 aspect-square rounded-md object-cover"
                alt="Current Song Cover"
                width={50}
                height={50}
              />
            ) : (
              <div className="w-14 aspect-square rounded-md grid place-content-center text-2xl bg-background-light shrink-0">
                <Icons.Note className="opacity-60" />
              </div>
            )}
            <div className="flex flex-col justify-center">
              <h3 className="text-md font-bold">{currentSong.title}</h3>
              <p className="opacity-75 text-xs">{currentSong.artist_name}</p>
            </div>
          </>
        )}
      </div>
      <div
        className={clsx(
          !currentSong && "opacity-50",
          "flex-1 flex gap-3 flex-col justify-center items-center",
        )}
      >
        <audio src={currentSong?.url} ref={audioRef} loop={isLoop} />
        <div className="flex gap-4 justify-center items-center w-[50%]">
          <button className="transition-transform cursor-pointer hover:scale-105 active:scale-95">
            <Icons.Shuffle className="text-xl" />
          </button>
          <Icons.PreviousMusic className="text-xl" />
          <button
            disabled={!currentSong}
            onClick={togglePlaying}
            className={clsx(
              currentSong && "cursor-pointer hover:scale-105 active:scale-95",
              "p-3 rounded-full bg-foreground transition-transform",
            )}
          >
            {isLoading ? (
              <Icons.Loading className="text-xl text-background animate-spin" />
            ) : isPlaying ? (
              <Icons.Pause className="text-xl text-background" />
            ) : (
              <Icons.Play className="text-xl text-background" />
            )}
          </button>
          <Icons.NextMusic className="text-xl" />
          <button
            onClick={toggleLoop}
            className="transition-transform cursor-pointer hover:scale-105 active:scale-95"
          >
            <Icons.Loop
              className={clsx(
                "text-xl",
                isLoop ? "text-accent" : "text-foreground",
              )}
            />
          </button>
        </div>
        <div className="w-full flex justify-center items-center gap-2 text-sm">
          <p>{timeFormatter(currentTime)}</p>
          <Slider
            min={0}
            max={duration || 100}
            disabled={!currentSong}
            value={currentSong ? Math.round(currentTime) : 0}
            onChange={handleTimeChange}
            className="w-[50%]"
          />
          <p>{timeFormatter(duration)}</p>
        </div>
      </div>
      <div className="w-60 flex items-center justify-end gap-4">
        <Icons.MusicQueue className="text-xl" />
        <button
          className="transition-transform cursor-pointer hover:scale-105 active:scale-95"
          onClick={toggleMute}
        >
          {!muted ? (
            <Icons.VolumeHigh className="text-xl" />
          ) : (
            <Icons.VolumeZero className="text-xl" />
          )}
        </button>
        <Slider
          min={0}
          max={1}
          step={0.1}
          value={muted ? 0 : volume}
          disabled={muted}
          className={muted ? "opacity-50" : ""}
          onChange={handleVolumeChange}
        />
      </div>
    </section>
  );
}

"use server";

import db from "@/db/database";
import rebalancerDb from "@/db/rebalancerDatabase";
import { claimedQuery } from "@/db/utils";
import withUser from "../middleware/withUser";
import withAny from "../middleware/withAny";
import Lexorank from "@kayron013/lexorank";
import { Song } from "./song";
import {
  createPlaylistInput,
  getPlaylistInput,
  updatePlaylistInput,
  deletePlaylistInput,
  createPlaylistSongInput,
  updatePlaylistSongInput,
  deletePlaylistSongInput,
} from "../schema";
import { after } from "next/server";

// TODO: Playlist Songs endpoint

export type Playlist = {
  owner_name: string;
  owner_id: number;
  playlist_name: string;
  id: number;
  visibility: "public" | "private" | "unlisted";
};

export type PlaylistSong = {
  playlist_id: number;
  song_id: string;
};

export type DatabasePlaylist = {
  name: string;
  user_id: number;
  id: number;
  visibility: "public" | "private" | "unlisted";
};

export type DatabasePlaylistSong = {
  playlist_id: number;
  song_id: string;
  rank: string;
};

const MAX_PLAYLIST_RANK_LENGTH = 65;

export const getPlaylists = withAny(async () => {
  const playlists = (await db`
    SELECT id, playlist.name AS playlist_name, users.name AS owner_name, users.id AS owner_id, visibility 
    FROM playlist LEFT JOIN users ON playlist.user_id = users.id 
    WHERE visibility = 'public'
  `) as Playlist[];

  return { success: true, data: playlists };
});

export const getUserPlaylist = withUser(async (user) => {
  const playlists = (await claimedQuery(
    db`SELECT * FROM playlist WHERE user_id = ${user.id}`,
    user,
  )) as DatabasePlaylist[];

  return { success: true, data: playlists };
});

export const getPlaylist = withUser(async (input, user) => {
  const playlist = (
    await claimedQuery(
      db`SELECT id, playlist.name AS playlist_name, users.name AS owner_name, users.id AS owner_id, visibility 
      FROM playlist LEFT JOIN users ON playlist.user_id = users.id 
      WHERE playlist.id = ${input.id}`,
      user,
    )
  )[0] as Playlist;

  if (!playlist)
    return {
      success: false,
      error: `Playlist with ID ${input.id} does not exist or is private.`,
    };

  return { success: true, data: playlist };
}, getPlaylistInput);

export const createPlaylist = withUser(async (input, user) => {
  const newPlaylist = (
    await claimedQuery(
      db`INSERT INTO playlist (name, user_id, visibility) VALUES (${input.name}, ${user.id}, ${input.visibility}) RETURNING *`,
      user,
    )
  )[0] as DatabasePlaylist;

  return { success: true, data: newPlaylist };
}, createPlaylistInput);

export const updatePlaylist = withUser(async (input, user) => {
  const updatedPlaylist = (
    await claimedQuery(
      db`UPDATE playlist 
      SET name = COALESCE(${input.data.name}, name), visibility = COALESCE(${input.data.visibility}, visibility) 
      WHERE playlist.id = ${input.id} RETURNING *`,
      user,
    )
  )[0] as DatabasePlaylist;

  if (!updatedPlaylist)
    return {
      success: false,
      error: `Playlist with ID ${input.id} does not exist or user doesn't own it.`,
    };
  return { success: true, data: updatedPlaylist };
}, updatePlaylistInput);

export const deletePlaylist = withUser(async (input, user) => {
  const deletedPlaylist = (
    await claimedQuery(
      db`DELETE FROM playlist WHERE id = ${input.id} RETURNING *`,
      user,
    )
  )[0] as DatabasePlaylist;

  if (!deletedPlaylist)
    return {
      success: false,
      error: `Playlist with ID ${input.id} does not exist or user doesn't own it.`,
    };

  return { success: true, data: deletedPlaylist };
}, deletePlaylistInput);

export const getPlaylistSongs = withUser(async (input, user) => {
  const playlist = (
    await claimedQuery(db`SELECT * FROM playlist WHERE id = ${input.id}`, user)
  )[0] as DatabasePlaylist;

  if (!playlist)
    return {
      success: false,
      error: `Playlist with ID ${input.id} does not exist or is private.`,
    };

  const playlistSongs = (await claimedQuery(
    db`SELECT s.id AS id, s.title AS title, s.cover_url AS cover_url, a.name AS artist_name, s.ext_type AS "extType" 
      FROM playlist_song AS ps LEFT JOIN songs AS s ON ps.song_id = s.id LEFT JOIN artists AS a ON s.artist_id = a.id 
      WHERE ps.playlist_id = ${input.id} ORDER BY ps.rank ASC`,
    user,
  )) as Song[];

  return { success: true, data: playlistSongs };
}, getPlaylistInput);

export const createPlaylistSong = withUser(async (input, user) => {
  const [playlist] = await claimedQuery(
    db`SELECT * FROM playlist WHERE id = ${input.playlist_id}`,
    user,
  );

  if (!playlist)
    return {
      success: false,
      error: `Playlist with ID ${input.playlist_id} does not exist or user doesn't own it.`,
    };

  const lastSong = (
    await claimedQuery(
      db`SELECT * FROM playlist_song 
      WHERE playlist_id = ${input.playlist_id} 
      ORDER BY rank DESC LIMIT 1`,
      user,
    )
  )[0] as DatabasePlaylistSong;

  let newRank: Lexorank | undefined;
  if (!lastSong) {
    newRank = new Lexorank("hzzzzz", "0");
  } else {
    const lastRank = new Lexorank(lastSong.rank);
    newRank = lastRank.increment();
  }

  const newPlaylistSong = (
    await claimedQuery(
      db`INSERT INTO playlist_song (playlist_id, song_id, rank) 
      VALUES (${input.playlist_id}, ${input.song_id}, ${newRank.toString()}) 
      RETURNING playlist_id, song_id`,
      user,
    )
  )[0] as PlaylistSong;

  if (newRank.toString().length > MAX_PLAYLIST_RANK_LENGTH)
    after(() => rebalancePlaylistRanking(input.playlist_id));

  return { success: true, data: newPlaylistSong };
}, createPlaylistSongInput);

export const updatePlaylistSong = withUser(async (input, user) => {
  const neighborID = [input.prev_song_id, input.next_song_id];
  const neighbors = (await claimedQuery(
    db`SELECT song_id, rank FROM playlist_song WHERE playlist_id = ${input.playlist_id} AND song_id = ANY(${neighborID.filter(Boolean)})`,
    user,
  )) as Omit<DatabasePlaylistSong, "playlist_id">[];

  const prevRank = input.prev_song_id
    ? neighbors.find((data) => data.song_id === input.prev_song_id)?.rank
    : undefined;
  const nextRank = input.next_song_id
    ? neighbors.find((data) => data.song_id === input.next_song_id)?.rank
    : undefined;

  if (input.prev_song_id && !prevRank)
    return {
      success: false,
      error: `Playlist with ID ${input.playlist_id} does not exist or song with ID ${input.prev_song_id} does not exist in playlist.`,
    };
  if (input.next_song_id && !nextRank)
    return {
      success: false,
      error: `Playlist with ID ${input.playlist_id} does not exist or song with ID ${input.next_song_id} does not exist in playlist.`,
    };

  let newRank: Lexorank | undefined;
  if (prevRank && !nextRank) {
    const prev = new Lexorank(prevRank);
    newRank = prev.increment();
  } else if (!prevRank && nextRank) {
    const next = new Lexorank(nextRank);
    newRank = next.decrement();
  } else if (prevRank && nextRank) {
    newRank = Lexorank.between(prevRank, nextRank);
  } else {
    return {
      success: false,
      error: "Something went wrong while updating the item rank.",
    };
  }

  const updatedPlaylistSong = (
    await claimedQuery(
      db`UPDATE playlist_song SET rank = ${newRank.toString()} WHERE playlist_id = ${input.playlist_id} AND song_id = ${input.song_id} RETURNING playlist_id, song_id`,
      user,
    )
  )[0] as PlaylistSong;

  if (!updatedPlaylistSong)
    return {
      success: false,
      error: `Playlist song with ID ${input.song_id} does not exist in playlist with ID ${input.playlist_id}`,
    };

  if (newRank.toString().length > MAX_PLAYLIST_RANK_LENGTH)
    after(() => rebalancePlaylistRanking(input.playlist_id));

  return { success: true, data: updatedPlaylistSong };
}, updatePlaylistSongInput);

export const deletePlaylistSong = withUser(async (input, user) => {
  const deletedPlaylistSong = (
    await claimedQuery(
      db`DELETE FROM playlist_song WHERE playlist_id = ${input.playlist_id} AND song_id = ${input.song_id} RETURNING playlist_id, song_id`,
      user,
    )
  )[0] as PlaylistSong;

  if (!deletedPlaylistSong)
    return {
      success: false,
      error: `Playlist with ID ${input.playlist_id} does not exist or song with ID ${input.song_id} does not exist in playlist.`,
    };

  return { success: true, data: deletedPlaylistSong };
}, deletePlaylistSongInput);

async function rebalancePlaylistRanking(playlist_id: number) {
  const playlistSongs =
    (await rebalancerDb`SELECT * FROM playlist_song WHERE playlist_id = ${playlist_id} ORDER BY rank ASC`) as DatabasePlaylistSong[];

  let currentRank = new Lexorank("hzzzzz", "0");
  const songIDs = playlistSongs.map((item) => item.song_id);
  const ranks = playlistSongs.map(() => {
    const rank = currentRank.toString();
    currentRank = currentRank.increment();
    return rank;
  });

  try {
    await rebalancerDb`
    UPDATE playlist_song AS ps SET rank = v.new_rank
    FROM UNNEST(${songIDs}::text[], ${ranks}::text[]) AS v(song_id, new_rank)
    WHERE ps.playlist_id = ${playlist_id} AND ps.song_id = v.song_id
    `;
  } catch (e) {
    console.error(
      `Something went wrong with playlist rebalance function: ${e}`,
    );
  }
}

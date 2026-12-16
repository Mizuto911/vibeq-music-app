"use server";

import db from "@/db/database";
import { claimedQuery } from "@/db/utils";
import withUser from "../middleware/withUser";
import withAny from "../middleware/withAny";
import Lexorank from "@kayron013/lexorank";
import {
  createPlaylistInput,
  getPlaylistInput,
  updatePlaylistInput,
  deletePlaylistInput,
} from "../schema";

// TODO: Playlist Songs endpoint

export type Playlist = {
  owner_name: string;
  owner_id: number;
  playlist_name: string;
  id: number;
  visibility: "public" | "private" | "unlisted";
};

export type DatabasePlaylist = {
  name: string;
  user_id: number;
  id: number;
  visibility: "public" | "private" | "unlisted";
};

export const getPlaylists = withAny(async () => {
  const playlists = (await db`
    SELECT id, playlist.name AS playlist_name, user.name AS owner_name, user.id AS owner_id, visibility FROM playlist LEFT JOIN user WHERE visibility = 'public'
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
      db`SELECT id, playlist.name AS playlist_name, user.name AS owner_name, user.id AS owner_id, visibility FROM playlist LEFT JOIN user WHERE playlist.id = ${input.id}`,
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
      db`UPDATE playlist SET name = COALESCE(${input.data.name}, name), visibility = COALESCE(${input.data.visibility}, visibility) WHERE playlist.id = ${input.id} RETURNING *`,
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

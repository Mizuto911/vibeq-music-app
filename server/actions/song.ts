"use server";

import db from "@/db/database";
import { claimedQuery } from "@/db/utils";
import { songFiles, songCoverFiles } from "../storage";
import withAny from "../middleware/withAny";
import withUser from "../middleware/withUser";
import withAdmin from "../middleware/withAdmin";
import {
  coverURLInput,
  createSongInput,
  requestSongInput,
  songInput,
  songURLInput,
} from "../schema";

export type Song = {
  id: string;
  cover_url?: string;
  title: string;
  artist_name: string;
  extType: string;
};

export type SongRow = {
  id: string;
  title: string;
  artist_id: number;
  cover_url: string | null;
  extType: string;
};

export type SongDetails = {
  cover_url?: string;
  title: string;
  artist_name: string;
  profile_url?: string;
  artist_description: string;
};

export const getSongs = withAny(async () => {
  const songs =
    (await db`SELECT songs.id, cover_url, title, name AS artist_name, ext_type as "extType" FROM songs LEFT JOIN artists on songs.artist_id = artists.id`) as Song[];
  return { success: true, data: songs };
});

export const getSong = withAny(async (input) => {
  const song = (
    await db`SELECT songs.id, cover_url, title, name AS artist_name, ext_type as "extType" FROM songs LEFT JOIN artists on songs.artist_id = artists.id WHERE songs.id = ${input.id}`
  )[0] as Song;
  if (!song)
    return {
      success: false,
      error: `Song with ID ${input.id} does not exist.`,
    };
  return { success: true, data: song };
}, songInput);

export const getSongDetails = withUser(async (input) => {
  const { id } = input;
  const [song] =
    await db`SELECT cover_url, title, name AS artist_name, profile_url, description AS artist_description FROM songs LEFT JOIN artists on songs.artist_id = artists.id WHERE songs.id = ${id}`;
  if (!song)
    return { success: false, error: `Song with ID ${id} does not exist.` };
  return { success: true, data: song as SongDetails };
}, songInput);

export const requestSongUploadURL = withAdmin(async (input) => {
  const songID = crypto.randomUUID();
  const { url, method } = await songFiles.signedUploadUrl(
    `${songID}.${input.extType}`,
    {
      contentType: `audio/*`,
      expiresIn: 300,
    },
  );

  return { success: true, data: { url, method, songID } };
}, songURLInput);

export const requestCoverUploadURL = withAdmin(async (input) => {
  const coverID = crypto.randomUUID();
  const { url, method } = await songCoverFiles.signedUploadUrl(
    `${coverID}.${input.extType}`,
    {
      contentType: "audio/*",
      expiresIn: 300,
    },
  );

  return { success: true, data: { url, method, coverID } };
}, coverURLInput);

export const createSong = withAdmin(async (input, user) => {
  const coverURL = input.cover_id
    ? `${process.env.AWS_ENDPOINT_URL_S3}/song-covers/${input.cover_id}`
    : null;
  const newSong = (
    await claimedQuery(
      db`
      INSERT INTO songs (id, title, artist_id, cover_url, ext_type)
      VALUES (${input.id}, ${input.title}, ${input.artist_id}, ${coverURL}, ${input.extension})
      RETURNING *
    `,
      user,
    )
  )[0] as SongRow;
  return { success: true, data: newSong };
}, createSongInput);

export const requestSongURL = withUser(async (input) => {
  const url = await songFiles.url(input.key, { expiresIn: 500 });
  return { success: true, data: url };
}, requestSongInput);

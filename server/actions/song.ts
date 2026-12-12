"use server";

import db from "@/db/database";
import { songFiles, songCoverFiles } from "../storage";

export type Song = {
  id: string;
  cover_url?: string;
  title: string;
  artist_name: string;
  extType: string;
};

export type SongDetails = {
  cover_url?: string;
  title: string;
  artist_name: string;
  profile_url?: string;
  artist_description: string;
};

export async function getSongs() {
  const songs =
    await db`SELECT songs.id, cover_url, title, name AS artist_name FROM songs LEFT JOIN artists on songs.artist_id = artists.id`;
  return { success: true, data: songs };
}

export async function getSong(id: string) {
  const [song] =
    await db`SELECT songs.id, cover_url, title, name AS artist_name, ext_type as "extType" FROM songs LEFT JOIN artists on songs.artist_id = artists.id WHERE songs.id = ${id}`;
  if (!song)
    return { success: false, error: `Song with ID ${id} does not exist.` };
  return { success: true, data: song };
}

export async function getSongDetails(
  id: string,
): Promise<{ success: boolean; data?: SongDetails; error?: string }> {
  const [song] =
    await db`SELECT cover_url, title, name AS artist_name, profile_url, description AS artist_description FROM songs LEFT JOIN artists on songs.artist_id = artists.id WHERE songs.id = ${id}`;
  if (!song)
    return { success: false, error: `Song with ID ${id} does not exist.` };
  return { success: true, data: song as SongDetails };
}

export async function requestSongUploadURL(extType: string) {
  const songID = crypto.randomUUID();
  const { url, method } = await songFiles.signedUploadUrl(
    `${songID}.${extType}`,
    {
      contentType: `audio/*`,
      expiresIn: 300,
    },
  );

  return { url, method, songID };
}

export async function requestCoverUploadURL(extType: string) {
  const coverID = crypto.randomUUID();
  const { url, method } = await songCoverFiles.signedUploadUrl(
    `${coverID}.${extType}`,
    {
      contentType: "audio/*",
      expiresIn: 300,
    },
  );

  return { url, method, coverID };
}

export async function createSong(formData: FormData) {
  const title = formData.get("title");
  const artistID = formData.get("artist_id");
  const songID = formData.get("id");
  const extension = formData.get("extension");
  const coverID = formData.get("cover_id");

  const coverURL = coverID
    ? `${process.env.AWS_ENDPOINT_URL_S3}/song-covers/${coverID}`
    : null;

  try {
    const [newSong] = await db`
      INSERT INTO songs (id, title, artist_id, cover_url, ext_type)
      VALUES (${songID}, ${title}, ${artistID}, ${coverURL}, ${extension})
      RETURNING *
    `;
    return { success: true, data: newSong };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function requestSongURL(key: string) {
  const url = await songFiles.url(key, { expiresIn: 500 });
  return url;
}

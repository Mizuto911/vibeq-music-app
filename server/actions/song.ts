"use server";

import db from "@/db/database";
import { songFiles, songCoverFiles } from "../storage";
import getCurrentUser from "@/utils/auth";
import Payload from "@/utils/payloadType";
import { SongURL, CoverURL } from "@/utils/presignedURLType";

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

export async function getSongs(): Promise<Payload<Song[]>> {
  const songs =
    (await db`SELECT songs.id, cover_url, title, name AS artist_name, ext_type as "extType" FROM songs LEFT JOIN artists on songs.artist_id = artists.id`) as Song[];
  return { success: true, data: songs };
}

export async function getSong(id: string): Promise<Payload<Song>> {
  const song = (
    await db`SELECT songs.id, cover_url, title, name AS artist_name, ext_type as "extType" FROM songs LEFT JOIN artists on songs.artist_id = artists.id WHERE songs.id = ${id}`
  )[0] as Song;
  if (!song)
    return { success: false, error: `Song with ID ${id} does not exist.` };
  return { success: true, data: song };
}

export async function getSongDetails(
  id: string,
): Promise<Payload<SongDetails>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated" };
  const [song] =
    await db`SELECT cover_url, title, name AS artist_name, profile_url, description AS artist_description FROM songs LEFT JOIN artists on songs.artist_id = artists.id WHERE songs.id = ${id}`;
  if (!song)
    return { success: false, error: `Song with ID ${id} does not exist.` };
  return { success: true, data: song as SongDetails };
}

export async function requestSongUploadURL(
  extType: string,
): Promise<Payload<SongURL>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated" };
  if (user.userType !== "admin")
    return {
      success: false,
      error: "Does not have permission to request upload url.",
    };

  const songID = crypto.randomUUID();
  const { url, method } = await songFiles.signedUploadUrl(
    `${songID}.${extType}`,
    {
      contentType: `audio/*`,
      expiresIn: 300,
    },
  );

  return { success: true, data: { url, method, songID } };
}

export async function requestCoverUploadURL(
  extType: string,
): Promise<Payload<CoverURL>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated" };
  if (user.userType !== "admin")
    return {
      success: false,
      error: "Does not have permission to request upload url.",
    };

  const coverID = crypto.randomUUID();
  const { url, method } = await songCoverFiles.signedUploadUrl(
    `${coverID}.${extType}`,
    {
      contentType: "audio/*",
      expiresIn: 300,
    },
  );

  return { success: true, data: { url, method, coverID } };
}

export async function createSong(formData: FormData): Promise<Payload<Song>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated" };
  if (user.userType !== "admin")
    return {
      success: false,
      error: "Does not have permission to create song data",
    };

  const title = formData.get("title");
  const artistID = formData.get("artist_id");
  const songID = formData.get("id");
  const extension = formData.get("extension");
  const coverID = formData.get("cover_id");

  const coverURL = coverID
    ? `${process.env.AWS_ENDPOINT_URL_S3}/song-covers/${coverID}`
    : null;

  try {
    const newSong = (
      await db`
      INSERT INTO songs (id, title, artist_id, cover_url, ext_type)
      VALUES (${songID}, ${title}, ${artistID}, ${coverURL}, ${extension})
      RETURNING *
    `
    )[0] as Song;
    return { success: true, data: newSong };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function requestSongURL(key: string): Promise<Payload<string>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated" };
  const url = await songFiles.url(key, { expiresIn: 500 });
  return { success: true, data: url };
}

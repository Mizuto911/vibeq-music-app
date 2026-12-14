"use server";

import db from "@/db/database";
import { profileFiles } from "../storage";
import Payload from "@/utils/payloadType";
import { ProfileURL } from "@/utils/presignedURLType";
import getCurrentUser from "@/utils/auth";

export type Artist = {
  id: number;
  profile_url?: string;
  description?: string;
  name: string;
};

export async function getArtists(): Promise<Payload<Artist[]>> {
  const artists = (await db`SELECT * FROM artists`) as Artist[];
  return { success: true, data: artists };
}

export async function getArtist(id: string): Promise<Payload<Artist>> {
  const artist = (
    await db`SELECT * FROM artists WHERE id = ${id}`
  )[0] as Artist;
  if (!artist)
    return { success: false, error: `Artist with ID ${id} does not exist.` };
  return { success: true, data: artist };
}

export async function requestProfileUploadUrl(
  extType: string,
): Promise<Payload<ProfileURL>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated" };
  if (user.userType !== "admin")
    return {
      success: false,
      error: "Does not have permission to request upload url.",
    };
  const profileID = crypto.randomUUID();
  const { url, method } = await profileFiles.signedUploadUrl(
    `${profileID}.${extType}`,
    {
      contentType: `image/*`,
      expiresIn: 300,
    },
  );
  return { success: true, data: { url, method, profileID } };
}

export async function createArtist(
  formData: FormData,
): Promise<Payload<Artist>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated" };
  if (user.userType !== "admin")
    return {
      success: false,
      error: "Does not have permission to create artist profile.",
    };

  const name = formData.get("name");
  const description = formData.get("description");
  const profileID = formData.get("profile_id");

  const profileUrl = profileID
    ? `${process.env.AWS_ENDPOINT_URL_S3}/profile-photos/${profileID}`
    : null;

  try {
    const newArtist = (
      await db`
      INSERT INTO artists (name, description, profile_url)
      VALUES (${name}, ${description}, ${profileUrl})
      RETURNING *
    `
    )[0] as Artist;
    return { success: true, data: newArtist };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

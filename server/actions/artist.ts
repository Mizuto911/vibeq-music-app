"use server";

import db from "@/db/database";
import { claimedQuery } from "@/db/utils";
import withAny from "../middleware/withAny";
import withAdmin from "../middleware/withAdmin";
import { artistInput, createArtistInput, profileURLInput } from "../schema";
import { profileFiles } from "../storage";

export type Artist = {
  id: number;
  profile_url?: string;
  description?: string;
  name: string;
};

export const getArtists = withAny(async () => {
  const artists = (await db`SELECT * FROM artists`) as Artist[];
  return { success: true, data: artists };
});

export const getArtist = withAny(async (input) => {
  const artist = (
    await db`SELECT * FROM artists WHERE id = ${input.id}`
  )[0] as Artist;
  if (!artist)
    return {
      success: false,
      error: `Artist with ID ${input.id} does not exist.`,
    };
  return { success: true, data: artist };
}, artistInput);

export const requestProfileUploadUrl = withAdmin(async (input) => {
  const profileID = crypto.randomUUID();
  const { url, method } = await profileFiles.signedUploadUrl(
    `${profileID}.${input.extType}`,
    {
      contentType: `image/*`,
      expiresIn: 300,
    },
  );
  return { success: true, data: { url, method, profileID } };
}, profileURLInput);

export const createArtist = withAdmin(async (input, user) => {
  const profileUrl = input.profile_id
    ? `${process.env.AWS_ENDPOINT_URL_S3}/profile-photos/${input.profile_id}`
    : null;

  const newArtist = (
    await claimedQuery(
      db`
    INSERT INTO artists (name, description, profile_url)
    VALUES (${input.name}, ${input.description}, ${profileUrl})
    RETURNING *
  `,
      user,
    )
  )[0] as Artist;

  return { success: true, data: newArtist };
}, createArtistInput);

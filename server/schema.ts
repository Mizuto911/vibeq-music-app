import * as z from "zod";

export const createUserInput = z.object({
  name: z.string().max(255),
  email: z.email(),
  password: z.string(),
});

export const emailPasswordUserInput = z.object({
  email: z.email(),
  password: z.string(),
});

export const artistInput = z.object({
  id: z.int(),
});

export const profileURLInput = z.object({
  extType: z.string().max(10),
});

export const createArtistInput = z.object({
  name: z.string().max(100),
  description: z.string().max(1000).optional(),
  profile_id: z.string().optional(),
});

export const songInput = z.object({
  id: z.uuidv4(),
});

export const songURLInput = z.object({
  extType: z.string().max(10),
});

export const requestSongInput = z.object({
  key: z.string(),
});

export const coverURLInput = z.object({
  extType: z.string().max(10),
});

export const createSongInput = z.object({
  id: z.uuidv4(),
  cover_id: z.string().optional(),
  title: z.string().max(100),
  artist_id: z.int(),
  extension: z.string().max(10),
});

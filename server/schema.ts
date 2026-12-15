import * as z from "zod";

export const songInput = z.object({
  id: z.uuidv4(),
});

export const songURLInput = z.object({
  extType: z.string(),
});

export const requestSongInput = z.object({
  key: z.string(),
});

export const coverURLInput = z.object({
  extType: z.string(),
});

export const createSongInput = z.object({
  id: z.uuidv4(),
  cover_id: z.string().optional(),
  title: z.string().max(100),
  artist_id: z.number(),
  extension: z.string().max(10),
});

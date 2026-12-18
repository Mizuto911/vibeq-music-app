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

export const createQueueItemInput = z.object({
  song_id: z.uuidv4(),
});

export const updateQueueItemInput = z
  .object({
    song_id: z.uuidv4(),
    prev_song_id: z.string().or(z.null()),
    next_song_id: z.string().or(z.null()),
  })
  .refine((data) => Boolean(data.prev_song_id || data.next_song_id), {
    message: "Provide at least one between prev_song_id and next_song_id",
  })
  .refine(
    (data) =>
      (data.prev_song_id && data.prev_song_id === data.next_song_id) ||
      data.prev_song_id === data.song_id ||
      data.next_song_id === data.song_id,
    {
      message: "Invalid neighbor song IDs",
    },
  );

export const deleteQueueItemInput = z.object({
  song_id: z.uuidv4(),
});

export const getPlaylistInput = z.object({
  id: z.int(),
});

export const deletePlaylistInput = getPlaylistInput;

export const createPlaylistInput = z.object({
  name: z.string().max(100),
  visibility: z.enum(["public", "private", "unlisted"]),
});

export const updatePlaylistInput = z.object({
  id: z.int(),
  data: z.object({
    name: z.string().max(100).optional(),
    visibility: z.enum(["public", "private", "unlisted"]).optional(),
  }),
});

export const createPlaylistSongInput = z.object({
  playlist_id: z.int(),
  song_id: z.uuidv4(),
});

export const updatePlaylistSongInput = z
  .object({
    playlist_id: z.int(),
    song_id: z.uuidv4(),
    prev_song_id: z.string().or(z.null()),
    next_song_id: z.string().or(z.null()),
  })
  .refine((data) => Boolean(data.prev_song_id || data.next_song_id), {
    message: "Provide at least one between prev_song_id and next_song_id",
  })
  .refine(
    (data) =>
      (data.prev_song_id && data.prev_song_id === data.next_song_id) ||
      data.prev_song_id === data.song_id ||
      data.next_song_id === data.song_id,
    {
      message: "Invalid neighbor song IDs",
    },
  );

export const deletePlaylistSongInput = z.object({
  playlist_id: z.int(),
  song_id: z.uuidv4(),
});

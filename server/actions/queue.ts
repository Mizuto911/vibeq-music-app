"use server";

import db from "@/db/database";
import rebalancerDb from "@/db/rebalancerDatabase";
import { after } from "next/server";
import { claimedQuery } from "@/db/utils";
import withUser from "../middleware/withUser";
import { Song } from "./song";
import {
  createQueueItemInput,
  deleteQueueItemInput,
  updateQueueItemInput,
} from "../schema";
import Lexorank from "@kayron013/lexorank";

export type QueueItem = {
  user_id: number;
  song_id: string;
};

export type DatabaseQueueItem = QueueItem & { rank: string };
const MAX_QUEUE_RANK_LENGTH = 65;

export const getQueueSongs = withUser(async (user) => {
  const queueSongs = await claimedQuery(
    db`SELECT s.id, s.title, s.cover_url, a.name AS artist_name, s.ext_type AS "extType"
    FROM queue AS q LEFT JOIN songs AS s ON q.song_id = s.id LEFT JOIN artists AS a ON s.artist_id = a.id
    WHERE q.user_id = ${user.id} ORDER BY rank ASC`,
    user,
  );

  return { success: true, data: queueSongs as Song[] };
});

export const createQueueItem = withUser(async (input, user) => {
  const lastQueue = (
    await claimedQuery(
      db`
      SELECT * FROM queue WHERE user_id = ${user.id} ORDER BY rank DESC LIMIT 1
    `,
      user,
    )
  )[0] as DatabaseQueueItem;

  let newRank: Lexorank;
  if (!lastQueue) {
    newRank = new Lexorank("hzzzzz", "0");
  } else {
    const lastRank = Lexorank.from(lastQueue.rank);
    newRank = lastRank.increment();
  }

  const newQueue = (
    await claimedQuery(
      db`
    WITH inserted_queue_item AS (
      INSERT INTO queue (user_id, song_id, rank)
      VALUES (${user.id}, ${input.song_id}, ${newRank.toString()})
      RETURNING song_id
    )
    SELECT s.id, s.title, s.cover_url, a.name AS artist_name, s.ext_type AS "extType"
    FROM inserted_queue_item AS i LEFT JOIN songs AS s ON s.id = i.song_id
    LEFT JOIN artists AS a ON s.artist_id = a.id
  `,
      user,
    )
  )[0] as Song;

  if (newRank.toString().length > MAX_QUEUE_RANK_LENGTH)
    after(() => rebalanceQueueRanking(user.id));

  return { success: true, data: newQueue };
}, createQueueItemInput);

export const updateQueueItem = withUser(async (input, user) => {
  const neighborID = [input.prev_song_id, input.next_song_id];
  const neighbors = (await claimedQuery(
    db`SELECT song_id, rank FROM queue WHERE user_id = ${user.id} AND song_id = ANY(${neighborID.filter(Boolean)})`,
    user,
  )) as Omit<DatabaseQueueItem, "user_id">[];

  const prevRank = input.prev_song_id
    ? neighbors.find((data) => data.song_id === input.prev_song_id)?.rank
    : undefined;
  const nextRank = input.next_song_id
    ? neighbors.find((data) => data.song_id === input.next_song_id)?.rank
    : undefined;

  if (input.prev_song_id && !prevRank)
    return {
      success: false,
      error: `Song with ID ${input.prev_song_id} does not exist.`,
    };
  if (input.next_song_id && !nextRank)
    return {
      success: false,
      error: `Song with ID ${input.next_song_id} does not exist.`,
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

  const updateQueue = (
    await claimedQuery(
      db`UPDATE queue SET rank = ${newRank.toString()} WHERE user_id = ${user.id} AND song_id = ${input.song_id} RETURNING user_id, song_id`,
      user,
    )
  )[0] as QueueItem;

  if (!updateQueue)
    return {
      success: false,
      error: `Queue item with ID ${input.song_id} does not exist.`,
    };

  if (newRank.toString().length > MAX_QUEUE_RANK_LENGTH)
    after(() => rebalanceQueueRanking(user.id));

  return { success: true, data: updateQueue };
}, updateQueueItemInput);

export const deleteQueueItem = withUser(async (input, user) => {
  const deleteQueue = (
    await claimedQuery(
      db`DELETE FROM queue WHERE user_id = ${user.id} AND song_id = ${input.song_id} RETURNING user_id, song_id`,
      user,
    )
  )[0] as QueueItem;

  if (!deleteQueue) {
    return {
      success: false,
      error: `Queue item with ID ${input.song_id} does not exist.`,
    };
  }

  return { success: true, data: deleteQueue };
}, deleteQueueItemInput);

export const clearQueue = withUser(async (user) => {
  await claimedQuery(db`DELETE FROM queue WHERE user_id = ${user.id}`, user);
  return { success: true, data: null };
});

async function rebalanceQueueRanking(userID: string) {
  const queueItems =
    (await rebalancerDb`SELECT * FROM queue WHERE user_id = ${userID} ORDER BY rank ASC`) as DatabaseQueueItem[];
  let currentRank = new Lexorank("hzzzzz", "0");

  const songIDs = queueItems.map((item) => item.song_id);
  const ranks = queueItems.map(() => {
    const rank = currentRank.toString();
    currentRank = currentRank.increment();
    return rank;
  });

  try {
    await rebalancerDb`
    UPDATE queue AS q SET rank = v.new_rank
    FROM UNNEST(${songIDs}::text[], ${ranks}::text[]) AS v(song_id, new_rank)
    WHERE q.user_id = ${userID} AND q.song_id = v.song_id
  `;
  } catch (e) {
    console.error(`Something went wrong with rebalance function: ${e}`);
  }
}

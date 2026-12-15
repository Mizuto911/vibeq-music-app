import db from "./database";
import { User } from "next-auth";

export async function claimedQuery(
  query: ReturnType<typeof db>,
  user?:
    | ({
        id: string;
      } & User)
    | null,
) {
  if (!user) throw Error("User Data not found.");
  const claims = JSON.stringify({
    sub: user.id,
    userType: user.userType,
  });

  const result = await db.transaction([
    db`SELECT set_config('request.jwt.claims', ${claims}, true)`,
    query,
  ]);

  return result[1];
}

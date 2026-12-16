import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.REBALANCER_DATABASE_URL ?? "";
const sql = neon(databaseUrl);

export default sql;

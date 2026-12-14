import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.AUTH_DATABASE_URL ?? "";
const sql = neon(databaseUrl);

export default sql;

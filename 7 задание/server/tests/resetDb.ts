import { readFileSync } from "node:fs";
import { pool } from "../db/pool.ts";

const schema = readFileSync("db/schema.sql", "utf8");
const seed = readFileSync("db/seed.sql", "utf8");

export async function resetDb() {
  await pool.query(schema);
  await pool.query(seed);
}

import { Pool } from "pg";

const url = process.env.DATABASE_URL?.replace(/\[.*?\]/g, encodeURIComponent(process.env.DB_PASSWORD || ""));
const pool = new Pool({
  connectionString: url
});

export default pool;
import pool from "./src/config/database.ts";

export async function testConnection() {
  try {
    await pool.query(
      "SELECT PostGIS_Full_Version()"
    );
    console.log("Database connected!");
  } catch (error) {
    throw new Error(`Database connection failed: ${error}`);
  }
}
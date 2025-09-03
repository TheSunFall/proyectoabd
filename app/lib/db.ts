// lib/db.ts
import oracledb from "oracledb";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT; // optional: returns objects instead of arrays

export async function connectToOracle() {
  try {
    const connection = await oracledb.getConnection({
      user: process.env.ORACLE_USER,
      password: process.env.ORACLE_PASSWORD,
      connectString: process.env.ORACLE_CONNECT_STRING,
    });

    return connection;
  } catch (err) {
    console.error("Oracle DB connection error:", err);
    throw err;
  }
}

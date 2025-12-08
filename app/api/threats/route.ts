import jwt from "jsonwebtoken";
import OracleDB from "oracledb";
import { connectToOracle } from "@/app/lib/db";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

const baseSelect = `
SELECT
  t.id_threat,
  t.id_specie,
  t.type,
  t.description_thr,
  t.solved,
  s.common_name,
  s.scientific_name,
  s.risk_category
FROM threat t
JOIN specie s ON s.id_specie = t.id_specie`;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchval = searchParams.get("searchval");
  const connection = await connectToOracle();
  try {
    if (searchval) {
      const term = searchval.trim();
      const lowered = term.toLowerCase();
      const result = await connection.execute(
        `${baseSelect}
        WHERE TRIM(t.id_threat) = :exact
        OR LOWER(t.type) LIKE :partial
        OR LOWER(s.common_name) LIKE :partial
        OR LOWER(s.scientific_name) LIKE :partial
        ORDER BY t.id_threat FETCH FIRST 10 ROWS ONLY`,
        { exact: term, partial: `${lowered}%` },
      );
      return new Response(
        JSON.stringify({ success: true, rows: result.rows }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    const result = await connection.execute(
      `${baseSelect}
      ORDER BY t.id_threat`,
    );
    return new Response(JSON.stringify({ success: true, rows: result.rows }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ success: false, error: msg }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  } finally {
    await connection.close();
  }
}

export async function POST(request: Request) {
  const body = await request.json();
  const {
    id_specie,
    type,
    description_thr,
    solved,
    datetime: reportDatetime,
    location: reportLocation,
  } = body;
  const connection = await connectToOracle();
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7)
      : authHeader;
    if (!token) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing token" }),
        { status: 401 },
      );
    }

    let payload: unknown = null;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch (_err: unknown) {
      return new Response(
        JSON.stringify({ success: false, error: "Invalid token" }),
        { status: 401 },
      );
    }

    const id_user_from_token = (payload as { id?: string })?.id;

    const insertRes = (await connection.execute(
      `BEGIN p_insertar_threat(:id_specie, :type, :description_thr, :solved, :id_user, :location, :description_thr_rep, :datetime_thr, :new_id, :exit_msg); END;`,
      {
        id_specie,
        type,
        description_thr,
        solved: solved ?? 0,
        id_user: id_user_from_token ?? null,
        location: reportLocation ?? null,
        description_thr_rep: description_thr ?? null,
        datetime_thr: reportDatetime ?? null,
        new_id: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
        exit_msg: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
      },
      { autoCommit: true },
    )) as unknown as { outBinds?: Record<string, unknown> };

    const newThreatId = insertRes.outBinds?.new_id as string | undefined;
    const exitmsg = insertRes.outBinds?.exit_msg as string | undefined;

    if (!newThreatId) {
      return new Response(
        JSON.stringify({ success: false, error: exitmsg ?? "No id returned" }),
        { status: 500 },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        id_threat: newThreatId,
        message: exitmsg ?? "Success",
      }),
      {
        status: 201,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ success: false, error: msg }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  } finally {
    await connection.close();
  }
}

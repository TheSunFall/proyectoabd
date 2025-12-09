import jwt from "jsonwebtoken";
import OracleDB from "oracledb";
import { connectToOracle } from "@/app/lib/db";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchval = searchParams.get("searchval") ?? null;
  const connection = await connectToOracle();
  try {
    const result = (await connection.execute(
      `BEGIN ecowild_dba.p_get_amenazas(:search, :cursor); END;`,
      {
        search: searchval,
        cursor: { dir: OracleDB.BIND_OUT, type: OracleDB.CURSOR },
      },
    )) as unknown as { outBinds?: Record<string, unknown> };

    const cursor = result.outBinds?.cursor as AsyncIterable<unknown>;
    const rows = [];
    for await (const row of cursor) {
      rows.push(row);
    }

    return new Response(JSON.stringify({ success: true, rows }), {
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
      `BEGIN ecowild_dba.p_insertar_threat(:id_specie, :type, :description_thr, :solved, :id_user, :location, :description_thr_rep, :datetime_thr, :new_id, :exit_msg); END;`,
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

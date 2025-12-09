import type { NextRequest } from "next/server";
import OracleDB from "oracledb";
import { connectToOracle } from "@/app/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
    const result = (await connection.execute(
      `BEGIN ecowild_dba.p_get_avistamiento(:id_sighting, :cursor); END;`,
      {
        id_sighting: id,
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

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id_sighting, id_individual, id_user, datetime, coordinates, notes } =
    body;
  const connection = await connectToOracle();
  try {
    const result = (await connection.execute(
      `BEGIN ecowild_dba.p_upd_sighting(:id_sighting, :id_individual, :id_user, :coordinates, :notes, :datetime, :msg); END;`,
      {
        id_sighting,
        id_individual,
        id_user,
        coordinates,
        notes,
        datetime,
        msg: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
      },
      { autoCommit: true },
    )) as unknown as { outBinds?: Record<string, unknown> };

    const msg = result.outBinds?.msg as string | undefined;

    if (msg?.toLowerCase().includes("success")) {
      return new Response(JSON.stringify({ success: true, message: msg }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      return new Response(JSON.stringify({ success: false, error: msg }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
    const result = (await connection.execute(
      `BEGIN ecowild_dba.p_del_sighting(:id_sighting, :msg); END;`,
      {
        id_sighting: id,
        msg: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
      },
      { autoCommit: true },
    )) as unknown as { outBinds?: Record<string, unknown> };

    const msg = result.outBinds?.msg as string | undefined;

    if (msg?.toLowerCase().includes("success")) {
      return new Response(JSON.stringify({ success: true, message: msg }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      return new Response(JSON.stringify({ success: false, error: msg }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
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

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
      `BEGIN ecowild_dba.p_get_habit(:p_id_habit, :cursor); END;`,
      {
        p_id_habit: id,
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
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  } finally {
    await connection.close();
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const {
    name_habit,
    type_habit,
    description_habit,
  } = body;

  const connection = await connectToOracle();
  try {
    const result = await connection.execute<{ p_msg: string }>(
      `BEGIN
        ecowild_dba.p_upd_habitat(
          :p_id_habitat,
          :p_name_habit,
          :p_type_habit,
          :p_description_habit,
          :p_msg
        );
      END;`,
      {
        p_id_habitat: id,
        p_name_habit: name_habit ?? null,
        p_type_habit: type_habit ?? null,
        p_description_habit: description_habit ?? null,
        p_msg: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
      },
      { autoCommit: true },
    );

    const message = result.outBinds?.p_msg as string | undefined;
    return new Response(
      JSON.stringify({ success: true, message: message ?? "Success" }),
      {
        status: 201,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  } finally {
    await connection.close();
  }
}
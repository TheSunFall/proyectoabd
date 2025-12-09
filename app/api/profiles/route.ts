import type { NextRequest } from "next/server";
import OracleDB from "oracledb";
import { connectToOracle } from "@/app/lib/db";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const searchval = searchParams.get("searchval")?.trim() ?? null;
  const connection = await connectToOracle();
  try {
    const result = (await connection.execute(
      `BEGIN ecowild_dba.p_get_usuarios(:search, :cursor); END;`,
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
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  } finally {
    await connection.close();
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { id_role, name_user, passwd, email, names, lastnames } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute<{ p_msg: string }>(
      `BEGIN
        ecowild_dba.p_insertar_usuario(
          :p_id_role,
          :p_name_user,
          :p_passwd,
          :p_email,
          :p_names,
          :p_lastnames,
          :p_msg
        );
      END;`,
      {
        p_id_role: id_role,
        p_name_user: name_user,
        p_passwd: passwd,
        p_email: email,
        p_names: names ?? null,
        p_lastnames: lastnames ?? null,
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
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return new Response(JSON.stringify({ success: false, error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  } finally {
    await connection.close();
  }
}

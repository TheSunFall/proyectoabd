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
      `BEGIN ecowild_dba.p_get_usuario(:id_user, :cursor); END;`,
      {
        id_user: id,
        cursor: { dir: OracleDB.BIND_OUT, type: OracleDB.CURSOR },
      },
    )) as unknown as { outBinds?: Record<string, unknown> };

    const userCursor = result.outBinds?.cursor as AsyncIterable<unknown>;
    const userRows: unknown[] = [];
    for await (const row of userCursor) {
      userRows.push(row);
    }
    const sightingsResult = (await connection.execute(
      `BEGIN OPEN :cursor FOR SELECT * FROM ecowild_dba.v_avistamientos_guardabosques WHERE TRIM(ID_USER) = TRIM(:id_user); END;`,
      {
        id_user: id,
        cursor: { dir: OracleDB.BIND_OUT, type: OracleDB.CURSOR },
      },
    )) as unknown as { outBinds?: Record<string, unknown> };

    const sightingsCursor = sightingsResult.outBinds?.cursor as AsyncIterable<unknown>;
    const sightings: unknown[] = [];
    for await (const s of sightingsCursor) {
      sightings.push(s);
    }
    if (userRows.length > 0 && typeof userRows[0] === "object") {
      (userRows[0] as Record<string, unknown>).sightings = sightings;
    } else {
      userRows.push({ sightings });
    }
    return new Response(JSON.stringify({ success: true, rows: userRows }), {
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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const { id_role, name_user, passwd, email, names, lastnames } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute<{ p_msg: string }>(
      `BEGIN
        ecowild_dba.p_upd_usuario(
          :p_id_user,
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
        p_id_user: id,
        p_id_role: id_role ?? "G",
        p_name_user: name_user ?? null,
        p_passwd: passwd ?? null,
        p_email: email ?? null,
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
    await connection.execute(
      `BEGIN
        ecowild_dba.p_eliminar_usuario(:p_id_user);
      END;`,
      { p_id_user: id },
      { autoCommit: true },
    );
    return new Response(JSON.stringify({ success: true }), {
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

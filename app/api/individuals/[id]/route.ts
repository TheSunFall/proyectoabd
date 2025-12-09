import type { NextRequest } from "next/server";
import OracleDB from "oracledb";
import { connectToOracle } from "@/app/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const connection = await connectToOracle();
  try {
    if (type && type === "full") {
      const result = (await connection.execute(
        `BEGIN ecowild_dba.p_get_individuo_full(:id_individual, :cursor_indv, :cursor_habitat, :cursor_specie, :cursor_sighting); END;`,
        {
          id_individual: id,
          cursor_indv: { dir: OracleDB.BIND_OUT, type: OracleDB.CURSOR },
          cursor_habitat: { dir: OracleDB.BIND_OUT, type: OracleDB.CURSOR },
          cursor_specie: { dir: OracleDB.BIND_OUT, type: OracleDB.CURSOR },
          cursor_sighting: { dir: OracleDB.BIND_OUT, type: OracleDB.CURSOR },
        },
      )) as unknown as { outBinds?: Record<string, unknown> };

      // Get data from all cursors
      const indvCursor = result.outBinds?.cursor_indv as AsyncIterable<unknown>;
      const habitatCursor = result.outBinds
        ?.cursor_habitat as AsyncIterable<unknown>;
      const specieCursor = result.outBinds
        ?.cursor_specie as AsyncIterable<unknown>;
      const sightingCursor = result.outBinds
        ?.cursor_sighting as AsyncIterable<unknown>;

      const indv = [];
      const habitats = [];
      const species = [];
      const sightings = [];

      for await (const row of indvCursor) {
        indv.push(row);
      }
      for await (const row of habitatCursor) {
        habitats.push(row);
      }
      for await (const row of specieCursor) {
        species.push(row);
      }
      for await (const row of sightingCursor) {
        sightings.push(row);
      }

      const combinedRows = [...indv, ...species, ...habitats];
      const res: Record<string, unknown> = {};
      for (const obj of combinedRows) {
        Object.assign(res, obj as Record<string, unknown>);
      }
      const rows = { ...res, sightings };

      return new Response(JSON.stringify({ success: true, rows }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      const result = (await connection.execute(
        `BEGIN ecowild_dba.p_get_individuo(:id_individual, :cursor); END;`,
        {
          id_individual: id,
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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const { approx_age, health_status, id_habitat } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute<{ exit_msg: string }>(
      `BEGIN ecowild_dba.p_upd_indv(:id_individual, :approx_age, :health_status, :id_habitat); END;`,
      {
        id_individual: `${id}`,
        approx_age,
        health_status,
        id_habitat,
      },
      { autoCommit: true },
    );

    return new Response(JSON.stringify({ success: true, result }), {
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
    const result = (await connection.execute(
      `BEGIN ecowild_dba.p_del_indv(:id_individual, :msg); END;`,
      {
        id_individual: id,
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

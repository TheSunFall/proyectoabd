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
    const result = await connection.execute(
      `SELECT t.*, s.common_name, s.scientific_name, s.risk_category
      FROM threat t
      JOIN specie s ON s.id_specie = t.id_specie
      WHERE TRIM(t.id_threat) = :id_threat`,
      { id_threat: id },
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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const { id_specie, type, description_thr, solved } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute<{ exit_msg: string }>(
      `BEGIN p_upd_threat(:id_threat, :id_specie, :type, :description_thr, :solved, p_msg => :exit_msg); END;`,
      {
        id_threat: id,
        id_specie,
        type,
        description_thr,
        solved,
        exit_msg: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
      },
      { autoCommit: true },
    );
    const exitmsg = result.outBinds?.exit_msg as string | undefined;
    if (exitmsg?.toLowerCase().includes("error")) {
      return new Response(JSON.stringify({ success: false, error: exitmsg }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(
      JSON.stringify({ success: true, message: exitmsg ?? "Success" }),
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
    await connection.execute(
      `DELETE FROM threat_report WHERE TRIM(id_threat) = :id_threat`,
      { id_threat: id },
      { autoCommit: true },
    );
    const result = await connection.execute(
      `DELETE FROM threat WHERE TRIM(id_threat) = :id_threat`,
      { id_threat: id },
      { autoCommit: true },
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

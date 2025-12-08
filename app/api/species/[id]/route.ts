import type { NextRequest } from "next/server";
import { connectToOracle } from "@/app/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `SELECT * FROM species WHERE TRIM(id_specie) = :id_specie`,
      { id_specie: `${id}` },
    );
    const rows = result.rows;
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
    scientific_name,
    common_name,
    risk_category,
    estimated_population,
    description_esp,
  } = body;

  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `UPDATE species
      SET 
        scientific_name = COALESCE(:scientific_name, scientific_name),
        common_name      = COALESCE(:common_name, common_name),
        risk_category     = COALESCE(:risk_category, risk_category),
        estimated_population  = COALESCE(:estimated_population, estimated_population),
        description_esp        = COALESCE(:description_esp, description_esp)
      WHERE TRIM(id_specie) = :id_specie`,
      {
        scientific_name,
        common_name,
        risk_category,
        estimated_population: parseInt(estimated_population, 10),
        description_esp,
        id_specie: id,
      },
      { autoCommit: true },
    );

    return new Response(JSON.stringify({ success: true, result }), {
      status: 201,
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
    console.log("ID recibido para eliminación:", id);
    const result = await connection.execute(
      `DELETE FROM species WHERE TRIM(id_specie) = :id_specie`,
      { id_specie: id },
      { autoCommit: true },
    );
    console.log("Resultado de la consulta DELETE:", result);
    const rows = result.rows;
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

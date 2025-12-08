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
      `SELECT * FROM sighting JOIN individual USING(id_individual) JOIN usr USING(id_user) WHERE TRIM(id_sighting) = :id_sighting`,
      { id_sighting: `${id}` },
    );
    const rows = result.rows;
    return new Response(JSON.stringify({ success: true, rows }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  } finally {
    await connection.close();
  }
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id_sighting, id_specie, id_user, datetime, coordinates, notes } =
    body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `UPDATE sighting
      SET 
        id_specie = COALESCE(:id_specie, id_specie),
        id_user      = COALESCE(:id_user, id_user),
        datetime     = COALESCE(:datetime, datetime),
        coordinates  = COALESCE(:coordinates, coordinates),
        notes        = COALESCE(:notes, notes)
      WHERE id_sighting = :id_sighting`,
      {
        id_sighting,
        id_specie,
        id_user,
        datetime,
        coordinates,
        notes,
      },
      { autoCommit: true },
    );

    return new Response(JSON.stringify({ success: true, result }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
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
    const result = await connection.execute(
      `DELETE FROM sighting WHERE TRIM(id_sighting) = :id_sighting`,
      { id_sighting: `${id}` },
    );
    const rows = result.rows;
    return new Response(JSON.stringify({ success: true, rows }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  } finally {
    await connection.close();
  }
}

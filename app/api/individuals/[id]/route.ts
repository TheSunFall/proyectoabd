import type { NextRequest } from "next/server";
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
      const indv = await connection.execute(
        `SELECT * FROM individual WHERE TRIM(id_individual) = :id_individual`,
        { id_individual: `${id}` },
      );
      const habit = await connection.execute(
        `SELECT h.* FROM habitat h 
        JOIN specie_habitat sh ON sh.id_habitat = h.id_habitat
        JOIN individual i ON i.id_ind_habit = sh.id_ind_habit
        WHERE TRIM(i.id_individual) = :id_individual`,
        { id_individual: `${id}` },
      );
      const specie = await connection.execute(
        `SELECT s.* FROM specie s
        JOIN specie_habitat sh ON sh.id_specie = s.id_specie
        JOIN individual i ON i.id_ind_habit = sh.id_ind_habit
        WHERE TRIM(i.id_individual) = :id_individual`,
        { id_individual: `${id}` },
      );
      const sg = await connection.execute(
        `SELECT s.* FROM sighting s
        JOIN individual i ON i.id_individual = s.id_individual
        WHERE TRIM(i.id_individual) = :id_individual`,
        { id_individual: `${id}` },
      );
      const combinedRows = [
        ...(indv.rows ?? []),
        ...(specie.rows ?? []),
        ...(habit.rows ?? []),
      ];
      const res = combinedRows.reduce<Record<string, unknown>>(
        (acc, obj) => ({ ...acc, ...(obj as Record<string, unknown>) }),
        {},
      );
      const rows = { ...res, sightings: sg.rows };
      return new Response(JSON.stringify({ success: true, rows }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      const result = await connection.execute(
        `SELECT * FROM individual WHERE TRIM(id_individual) = :id_individual`,
        { id_individual: `${id}` },
      );
      const rows = result.rows;
      return new Response(JSON.stringify({ success: true, rows }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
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
      `BEGIN p_upd_indv(:id_individual, :approx_age, :health_status, :id_habitat); END;`,
      {
        id_individual: `${id}`,
        approx_age,
        health_status,
        id_habitat,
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
    // Delete sightings first (foreign key constraint)
    await connection.execute(
      `DELETE FROM sighting WHERE TRIM(id_individual) = :id_individual`,
      { id_individual: `${id}` },
      { autoCommit: true },
    );
    // Then delete the individual
    const result = await connection.execute(
      `DELETE FROM individual WHERE TRIM(id_individual) = :id_individual`,
      { id_individual: `${id}` },
      { autoCommit: true },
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

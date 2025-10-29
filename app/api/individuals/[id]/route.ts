import { connectToOracle } from "@/app/lib/db";

export async function GET(
  request: Request,
  { params }: { params: { id: string } },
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
      const res = indv.rows?.concat(specie.rows).concat(habit.rows).reduce((acc, obj) => Object.assign(acc, obj), {});
      const rows = {...res, sightings: sg.rows};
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
  request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = await params;
  const body = await request.json();
  const { gender, approx_age } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `UPDATE individual
      SET 
        gender = COALESCE(:gender, gender),
        approx_age      = COALESCE(:approx_age, approx_age),
      WHERE id_individual = :id_individual`,
      {
        id_individual: `${id}`,
        gender,
        approx_age,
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
  _request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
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

import { connectToOracle } from "@/app/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const id_sp = searchParams.get("id_specie");
  const name_sp = searchParams.get("name_specie");
  const connection = await connectToOracle();
  try {
    if (type === "id") {
      if (id_sp) {
        const result = await connection.execute(
          `SELECT * FROM sightings WHERE TRIM(id_specie) = :id_sp`,
          { id_sp },
        );
        const rows = result.rows;
        return new Response(JSON.stringify({ success: true, rows }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      } else {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Error: Debe proporcionar el id de la especie",
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
    } else if (type === "name") {
      if (name_sp) {
        const result = await connection.execute(
          `SELECT * FROM sightings sg JOIN species sp USING(id_specie) WHERE sp.scientific_name LIKE :nm OR sp.common_name LIKE :nm`,
          { nm: `%${name_sp}%` },
        );
        const rows = result.rows;
        return new Response(JSON.stringify({ success: true, rows }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      } else {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Error: Debe proporcionar el nombre de la especie",
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
    } else {
      const result = await connection.execute(
        `SELECT * FROM sightings JOIN species USING (id_specie) ORDER BY id_sighting FETCH FIRST 10 ROWS ONLY`,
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

export async function POST(request: Request) {
  const body = await request.json();
  const { id_sighting, id_individual, id_user, datetime, coordinates, notes } =
    body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `INSERT INTO species (id_sighting, id_individual, id_user, datetime, coordinates, notes)
             VALUES (:id_sighting, :id_individual, :id_user, :datetime, :coordinates, :notes)`,
      {
        id_sighting,
        id_individual,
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

import OracleDB from "oracledb";
import { connectToOracle } from "@/app/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchval = searchParams.get("searchval");
  const connection = await connectToOracle();
  try {
    if (searchval) {
      // Adapta a nivel de aplicación la búsqueda al formato de la BD
      let query = searchval.trim();
      if (query.slice(0, 3) !== "SIG") {
        query = query.charAt(0).toUpperCase() + query.slice(1).toLowerCase();
      }
      console.log(query);
      const result = await connection.execute(
        `SELECT sg.*, u.name_user, s.common_name
        FROM sighting sg
        JOIN individual i ON i.id_individual = sg.id_individual
        JOIN usr u ON u.id_user = sg.id_user
        JOIN specie_habitat sh ON i.id_ind_habit = sh.id_ind_habit
        JOIN specie s ON s.id_specie = sh.id_specie
        WHERE TRIM(sg.id_sighting) = :query
        OR TRIM(i.id_individual) = :query
        OR u.name_user LIKE :query_nm
        OR s.common_name LIKE :query_nm
        ORDER BY sg.id_individual FETCH FIRST 10 ROWS ONLY`,
        { query, query_nm: `${query}%` },
      );
      const rows = result.rows;
      return new Response(JSON.stringify({ success: true, rows }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      const result =
        await connection.execute(`SELECT sg.*, u.name_user, s.common_name
        FROM sighting sg
        JOIN individual i ON i.id_individual = sg.id_individual
        JOIN usr u ON u.id_user = sg.id_user
        JOIN specie_habitat sh ON i.id_ind_habit = sh.id_ind_habit
        JOIN specie s ON s.id_specie = sh.id_specie`);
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
  console.log(body);
  const { id_individual, id_user, datetime, coordinates, notes } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute<{ exit_msg: string }>(
      `BEGIN p_insertar_sighting(:id_individual, :id_user, :coordinates, :notes, :datetime, p_msg => :exit_msg); END;`,
      {
        id_individual,
        id_user,
        datetime: new Date(datetime),
        coordinates,
        notes,
        exit_msg: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
      },
      { autoCommit: true },
    );

    const exitmsg = result.outBinds?.exit_msg;
    if (exitmsg === "Success") {
      return new Response(JSON.stringify({ success: true, result }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      return new Response(JSON.stringify({ success: false, error: exitmsg }), {
        status: 500,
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

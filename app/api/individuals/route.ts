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
      if (query.slice(0, 3) !== "IND") {
        query = query.charAt(0).toUpperCase() + query.slice(1).toLowerCase();
      }
      console.log(query);
      const result = await connection.execute(
        `SELECT * FROM individual 
        JOIN specie_habitat USING (id_ind_habit)
        JOIN specie USING (id_specie)
        WHERE TRIM(id_individual) = :query
        OR common_name LIKE :query_nm
        OR scientific_name LIKE :query_nm
        ORDER BY id_individual FETCH FIRST 10 ROWS ONLY`,
        { query, query_nm: `${query}%` },
      );
      const rows = result.rows;
      return new Response(JSON.stringify({ success: true, rows }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      const result = await connection.execute(`SELECT * FROM individual`);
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
  const { gender, approx_age, health_status, id_habitat, id_specie } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute<{ exit_msg: string }>(
      `BEGIN p_insertar_indv(:gender, :approx_age, :health_status, :id_habitat, :id_specie, p_msg => :exit_msg); END;`,
      {
        gender,
        approx_age,
        health_status,
        id_habitat,
        id_specie,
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

import { connectToOracle } from "@/app/lib/db";
import OracleDB from "oracledb";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchval = searchParams.get("searchval");
  const connection = await connectToOracle();
  try {
    if (searchval) {
      const result = await connection.execute(
        `SELECT * FROM individuals JOIN specie USING (id_individual) ORDER BY id_individual FETCH FIRST 10 ROWS ONLY`,
      );
      const rows = result.rows;
      return new Response(JSON.stringify({ success: true, rows }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      const result = await connection.execute(
        `SELECT * FROM individual`,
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
      return new Response(
        JSON.stringify({ success: false, error: exitmsg }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        },
      );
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

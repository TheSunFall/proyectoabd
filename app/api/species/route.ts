import { connectToOracle } from "@/app/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name");
  const connection = await connectToOracle();
  try {
    if (name) {
      const result = await connection.execute(
        `SELECT * FROM specie WHERE scientific_name LIKE :nm OR common_name LIKE :nm`,
        { nm: `%${name}%` },
      );
      const rows = result.rows;
      return new Response(JSON.stringify({ success: true, rows }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } else {
      const result = await connection.execute(
        `SELECT * FROM specie ORDER BY ID_SPECIE FETCH FIRST 10 ROWS ONLY`,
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
  const {
    id_specie,
    scientific_name,
    common_name,
    risk_category,
    estimated_pop,
    description,
    img_file,
  } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `INSERT INTO species (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
             VALUES (:id_specie, :scientific_name, :common_name, :risk_category, :estimated_pop, :description)`,
      {
        id_specie,
        scientific_name,
        common_name,
        risk_category,
        estimated_pop,
        description,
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

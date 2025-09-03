import { connectToOracle } from "@/app/lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const { id_user, name_user, role, contact } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `INSERT INTO users (id_user, name_user, role, contact)
             VALUES (:id_user, :name_user, :role, :contact)`,
      {
        id_user,
        name_user,
        role,
        contact,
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

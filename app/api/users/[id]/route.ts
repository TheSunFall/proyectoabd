import { connectToOracle } from "@/app/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const { id } = await params;

  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `SELECT * FROM users WHERE id_user = :id`,
      { id: `%${id}%` },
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

export async function PUT(request: Request) {
  const body = await request.json();
  const { id_user, name, role, contact } = body;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `UPDATE users
      SET 
        name     = COALESCE(:name, name),
        role  = COALESCE(:role, role),
        contact        = COALESCE(:contact, contact)
      WHERE id_user = :id_user`,
      {
        id_user,
        name,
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

export async function DELETE({ params }: { params: { id: string } }) {
  const { id } = await params;
  const connection = await connectToOracle();
  try {
    const result = await connection.execute(
      `DELETE FROM users WHERE TRIM(id_user) = :id_user`,
      { id_user: `${id}` },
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

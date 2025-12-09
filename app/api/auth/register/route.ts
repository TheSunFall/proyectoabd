import { NextResponse } from "next/server";
import OracleDB from "oracledb";
import { connectToOracle } from "@/app/lib/db";

export async function POST(request: Request) {
  const { names, lastnames, name_user, password, email } = await request.json();

  if (!names || !lastnames || !name_user || !password || !email) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const connection = await connectToOracle();

  try {
    const result = (await connection.execute(
      `BEGIN ecowild_dba.p_insertar_usuario(:name_user, :passwd, :email, :names, :lastnames, p_msg => :msg); END;`,
      {
        name_user,
        passwd: password,
        email,
        names,
        lastnames,
        msg: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
      },
      { autoCommit: true },
    )) as unknown as { outBinds?: Record<string, unknown> };

    const msg = result.outBinds?.msg as string | undefined;

    if (msg?.toLowerCase().includes("success")) {
      return NextResponse.json({ success: true, message: msg });
    } else {
      return NextResponse.json(
        { error: msg ?? "Registration failed" },
        { status: 500 },
      );
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  } finally {
    await connection.close();
  }
}

import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import OracleDB from "oracledb";
import { connectToOracle } from "@/app/lib/db";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export async function POST(request: Request) {
  const { name_user, password } = await request.json();
  if (!name_user || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }
  console.log(name_user, password);
  const connection = await connectToOracle();

  try {
    const result = (await connection.execute(
      `BEGIN ecowild_dba.p_login_usuario(:name_user, :passwd, :id_user, :name_role, :msg); END;`,
      {
        name_user: name_user,
        passwd: password,
        id_user: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
        name_role: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
        msg: { dir: OracleDB.BIND_OUT, type: OracleDB.STRING },
      },
    )) as unknown as { outBinds?: Record<string, unknown> };

    const id_user = result.outBinds?.id_user as string | undefined;
    const role = result.outBinds?.name_role as string | undefined;
    const msg = result.outBinds?.msg as string | undefined;
    console.log(msg);
    if (!id_user || msg?.toLowerCase().includes("invalid")) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    }

    const token = jwt.sign(
      { id: id_user, username: name_user, role },
      JWT_SECRET,
      { expiresIn: "24h" },
    );

    return NextResponse.json({ token });
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  } finally {
    await connection.close();
  }
}

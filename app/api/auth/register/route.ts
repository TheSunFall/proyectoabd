import { NextResponse } from "next/server";
import { connectToOracle } from "@/app/lib/db";

export async function POST(request: Request) {
  const { names, lastnames, name_user, password, email } = await request.json();

  if (!names || !lastnames || !name_user || !password || !email) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const connection = await connectToOracle();

  try {
    await connection.execute(
      `INSERT INTO usr VALUES ('13', '1', :names, :lastnames, :name_user, :password, :email)`,
      { names, lastnames, name_user, password, email },
      { autoCommit: true },
    );

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

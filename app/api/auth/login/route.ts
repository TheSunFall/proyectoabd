import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { connectToOracle } from "@/app/lib/db";

interface User {
  ID_USER: string;
  USR: string;
  ROLE: string;
}

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export async function POST(request: Request) {
  const { name_user, password } = await request.json();
  if (!name_user || !password) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const connection = await connectToOracle();

  const result = await connection.execute(
    `SELECT TRIM(id_user) AS id_user, name_user AS usr, name_role AS role FROM usr JOIN role USING(id_role) WHERE TRIM(name_user) = :name_user AND TRIM(passwd) = :password`,
    { name_user, password },
  );

  const user = result.rows?.[0] as User;
  console.log(user);
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const { ID_USER, USR, ROLE } = user;
  const token = jwt.sign(
    { id: ID_USER, name_user: USR, role: ROLE },
    JWT_SECRET,
    { expiresIn: "1h" },
  );
  console.log(ID_USER, USR, ROLE);
  return NextResponse.json({ token });
}

import jwt from "jsonwebtoken";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export function middleware(req: NextRequest) {
  if (!req.nextUrl.pathname.startsWith("/api") || req.nextUrl.pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  if (req.method === "POST") {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return NextResponse.json({ error: "No tiene permisos de administrador" }, { status: 401 });
    }
    const token = authHeader.split(" ")[1];
    try {
      const payload = jwt.verify(token, JWT_SECRET) as { role: string };

      if (payload.role !== "Administrador") {
        return NextResponse.json({ error: "No tiene permisos de administrador" }, { status: 403 });
      } else {
        return NextResponse.next();
      }
    } catch (err: any) {
      console.log(err)
      return NextResponse.json({ error: "Sesión inválida" }, { status: 401 });
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
  runtime: "nodejs",
};

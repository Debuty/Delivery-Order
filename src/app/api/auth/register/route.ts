import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { message: "Register endpoint scaffolded." },
    { status: 200 },
  );
}

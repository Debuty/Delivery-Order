import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { message: "Login successful.", token: "mock-jwt-token" },
    { status: 200 },
  );
}

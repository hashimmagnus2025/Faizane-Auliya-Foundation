import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-session";

export async function GET() {
  const admin = await verifyAdminSession();

  if (!admin) {
    return NextResponse.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Not authenticated." } },
      { status: 401 },
    );
  }

  return NextResponse.json({ success: true, data: { admin } });
}

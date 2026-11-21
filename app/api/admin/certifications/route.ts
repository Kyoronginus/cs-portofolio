import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isLocalhostHeaders } from "@/lib/localhostOnly";
import { getCertifications, saveCertifications } from "@/lib/portfolioData";

export async function GET(request: Request) {
  const access = isLocalhostHeaders(request.headers);
  if (!access.allowed) {
    return NextResponse.json(
      { error: access.reason ?? "Admin API is only accessible via localhost." },
      { status: 403 }
    );
  }

  const certifications = await getCertifications();
  return NextResponse.json({ certifications });
}

export async function PUT(request: Request) {
  const access = isLocalhostHeaders(request.headers);
  if (!access.allowed) {
    return NextResponse.json(
      { error: access.reason ?? "Admin API is only accessible via localhost." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const payload = Array.isArray(body) ? body : body?.certifications;
    const saved = await saveCertifications(payload);
    revalidatePath("/");
    return NextResponse.json({ certifications: saved });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to save certifications.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

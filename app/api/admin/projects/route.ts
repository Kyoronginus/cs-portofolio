import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isLocalhostHeaders } from "@/lib/localhostOnly";
import { getProjects, saveProjects } from "@/lib/portfolioData";

export async function GET(request: Request) {
  const access = isLocalhostHeaders(request.headers);
  if (!access.allowed) {
    return NextResponse.json(
      { error: access.reason ?? "Admin API is only accessible via localhost." },
      { status: 403 }
    );
  }

  const projects = await getProjects();
  return NextResponse.json({ projects });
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
    const payload = Array.isArray(body) ? body : body?.projects;
    const saved = await saveProjects(payload);
    revalidatePath("/");
    return NextResponse.json({ projects: saved });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save projects.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

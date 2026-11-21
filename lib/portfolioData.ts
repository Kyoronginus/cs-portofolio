import fs from "node:fs/promises";
import path from "node:path";
import type {
  CertificationData,
  MascotConfig,
  ModelKey,
  ProjectData,
} from "./portfolioTypes";

const DATA_DIR = path.join(process.cwd(), "data");
const PROJECTS_FILE = path.join(DATA_DIR, "projects.json");
const CERTIFICATIONS_FILE = path.join(DATA_DIR, "certifications.json");
const PUBLIC_IMAGES_DIR = path.join(process.cwd(), "public", "images");

const VALID_MODEL_KEYS = new Set<ModelKey>(["chibi", "fibonacci", "mimuchi"]);

function normalizeMascot(input: unknown): MascotConfig | null {
  if (!input || typeof input !== "object") return null;
  const obj = input as Record<string, unknown>;
  const src = typeof obj.src === "string" ? obj.src.trim() : "";
  if (!src) return null;

  const width =
    typeof obj.width === "number" && Number.isFinite(obj.width) && obj.width > 0
      ? Math.round(obj.width)
      : 300;
  const height =
    typeof obj.height === "number" &&
    Number.isFinite(obj.height) &&
    obj.height > 0
      ? Math.round(obj.height)
      : 300;
  const className =
    typeof obj.className === "string" ? obj.className.trim() : "";

  return { src, width, height, className };
}

export function extractYouTubeId(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";

  try {
    if (trimmed.includes("youtube.com") || trimmed.includes("youtu.be")) {
      const url = new URL(
        trimmed.startsWith("http") ? trimmed : `https://${trimmed}`
      );
      if (url.hostname.includes("youtu.be")) {
        return url.pathname.replace(/^\//, "").split("/")[0] ?? "";
      }
      const vParam = url.searchParams.get("v");
      if (vParam) return vParam;
      const parts = url.pathname.split("/").filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === "embed" || p === "shorts");
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    // Fall back to raw string
  }

  return trimmed;
}

export function validateProjectsPayload(raw: unknown): ProjectData[] {
  if (!Array.isArray(raw)) {
    throw new Error("Projects payload must be an array.");
  }

  const usedIds = new Set<number>();
  let nextFallbackId = 1;

  return raw.map((item, idx) => {
    if (!item || typeof item !== "object") {
      throw new Error(`Project at index ${idx} must be an object.`);
    }
    const obj = item as Record<string, unknown>;
    const title = typeof obj.title === "string" ? obj.title.trim() : "";
    if (!title) {
      throw new Error(`Project at index ${idx} is missing a title.`);
    }

    let id =
      typeof obj.id === "number" && Number.isInteger(obj.id) && obj.id > 0
        ? obj.id
        : 0;
    while (id <= 0 || usedIds.has(id)) {
      id = nextFallbackId++;
    }
    usedIds.add(id);

    const videoId =
      typeof obj.videoId === "string" ? extractYouTubeId(obj.videoId) : "";
    const description =
      typeof obj.description === "string" ? obj.description : "";
    const liveSiteUrl =
      typeof obj.liveSiteUrl === "string" ? obj.liveSiteUrl.trim() : "";

    const techstacks = Array.isArray(obj.techstacks)
      ? obj.techstacks
          .filter((t): t is string => typeof t === "string")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const rawModelKey = obj.modelKey;
    const modelKey =
      typeof rawModelKey === "string" &&
      VALID_MODEL_KEYS.has(rawModelKey as ModelKey)
        ? (rawModelKey as ModelKey)
        : null;

    return {
      id,
      title,
      videoId,
      mascotVideo: normalizeMascot(obj.mascotVideo),
      mascotTitle: normalizeMascot(obj.mascotTitle),
      description,
      techstacks,
      modelKey,
      liveSiteUrl,
    };
  });
}

export function validateCertificationsPayload(
  raw: unknown
): CertificationData[] {
  if (!Array.isArray(raw)) {
    throw new Error("Certifications payload must be an array.");
  }

  const usedIds = new Set<number>();
  let nextFallbackId = 1;

  return raw.map((item, idx) => {
    if (!item || typeof item !== "object") {
      throw new Error(`Certification at index ${idx} must be an object.`);
    }
    const obj = item as Record<string, unknown>;
    const title = typeof obj.title === "string" ? obj.title.trim() : "";
    if (!title) {
      throw new Error(`Certification at index ${idx} is missing a title.`);
    }

    let id =
      typeof obj.id === "number" && Number.isInteger(obj.id) && obj.id > 0
        ? obj.id
        : 0;
    while (id <= 0 || usedIds.has(id)) {
      id = nextFallbackId++;
    }
    usedIds.add(id);

    const date = typeof obj.date === "string" ? obj.date.trim() : "";
    const subtitle =
      typeof obj.subtitle === "string" ? obj.subtitle.trim() : "";
    const description =
      typeof obj.description === "string" ? obj.description.trim() : "";

    return { id, title, date, subtitle, description };
  });
}

export async function getProjects(): Promise<ProjectData[]> {
  try {
    const content = await fs.readFile(PROJECTS_FILE, "utf8");
    return validateProjectsPayload(JSON.parse(content));
  } catch {
    return [];
  }
}

export async function saveProjects(
  projects: ProjectData[]
): Promise<ProjectData[]> {
  const validated = validateProjectsPayload(projects);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    PROJECTS_FILE,
    `${JSON.stringify(validated, null, 2)}\n`,
    "utf8"
  );
  return validated;
}

export async function getCertifications(): Promise<CertificationData[]> {
  try {
    const content = await fs.readFile(CERTIFICATIONS_FILE, "utf8");
    return validateCertificationsPayload(JSON.parse(content));
  } catch {
    return [];
  }
}

export async function saveCertifications(
  certifications: CertificationData[]
): Promise<CertificationData[]> {
  const validated = validateCertificationsPayload(certifications);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    CERTIFICATIONS_FILE,
    `${JSON.stringify(validated, null, 2)}\n`,
    "utf8"
  );
  return validated;
}

export async function getPublicImages(): Promise<string[]> {
  try {
    const entries = await fs.readdir(PUBLIC_IMAGES_DIR, {
      withFileTypes: true,
    });
    return entries
      .filter((entry) => entry.isFile())
      .map((entry) => `/images/${entry.name}`)
      .sort();
  } catch {
    return [];
  }
}

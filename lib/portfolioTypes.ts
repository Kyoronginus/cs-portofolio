export type ModelKey = "chibi" | "fibonacci" | "mimuchi";

export const AVAILABLE_MODELS: { key: ModelKey; label: string }[] = [
  { key: "chibi", label: "Chibi (chibi.glb)" },
  { key: "fibonacci", label: "Fibonacci Logo (fibonacci_logo.glb)" },
  { key: "mimuchi", label: "Mimuchi (mimuchi.glb)" },
];

export type MascotConfig = {
  src: string;
  width: number;
  height: number;
  className: string;
};

export type ProjectData = {
  id: number;
  title: string;
  videoId: string;
  mascotVideo?: MascotConfig | null;
  mascotTitle?: MascotConfig | null;
  description: string;
  techstacks: string[];
  modelKey?: ModelKey | null;
  liveSiteUrl: string;
};

export type CertificationData = {
  id: number;
  title: string;
  date: string;
  subtitle: string;
  description: string;
};

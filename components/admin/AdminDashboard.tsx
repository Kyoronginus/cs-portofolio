"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Check,
  FolderGit2,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  AVAILABLE_MODELS,
  type CertificationData,
  type MascotConfig,
  type ModelKey,
  type ProjectData,
} from "@/lib/portfolioTypes";

type AdminDashboardProps = {
  initialProjects: ProjectData[];
  initialCertifications: CertificationData[];
  availableImages: string[];
};

const DEFAULT_MASCOT_VIDEO: MascotConfig = {
  src: "/images/github_cat.png",
  width: 500,
  height: 500,
  className:
    "absolute -z-10 -mt-100 top-0 right-0 animate-slide-horizontal pointer-events-none",
};

const DEFAULT_MASCOT_TITLE: MascotConfig = {
  src: "/images/venna_chibi.png",
  width: 300,
  height: 300,
  className: "z-0 mr-10 animate-rotate-stepped pointer-events-none",
};

function parseYouTubeIdClient(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    if (trimmed.includes("youtube.com") || trimmed.includes("youtu.be")) {
      const url = new URL(
        trimmed.startsWith("http") ? trimmed : `https://${trimmed}`
      );
      if (url.hostname.includes("youtu.be")) {
        return url.pathname.replace(/^\//, "").split("/")[0] ?? "";
      }
      const v = url.searchParams.get("v");
      if (v) return v;
      const parts = url.pathname.split("/").filter(Boolean);
      const idx = parts.findIndex((p) => p === "embed" || p === "shorts");
      if (idx !== -1 && parts[idx + 1]) return parts[idx + 1];
    }
  } catch {
    // Ignore parse error, return trimmed value
  }
  return trimmed;
}

function getNextId(items: { id: number }[]): number {
  return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[targetIndex]] = [copy[targetIndex], copy[index]];
  return copy;
}

export default function AdminDashboard({
  initialProjects,
  initialCertifications,
  availableImages,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"projects" | "certifications">(
    "projects"
  );

  // Projects state
  const [projects, setProjects] = useState<ProjectData[]>(initialProjects);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(
    initialProjects[0]?.id ?? null
  );
  const [techInput, setTechInput] = useState("");
  const [projectsDirty, setProjectsDirty] = useState(false);

  // Certifications state
  const [certifications, setCertifications] = useState<CertificationData[]>(
    initialCertifications
  );
  const [selectedCertId, setSelectedCertId] = useState<number | null>(
    initialCertifications[0]?.id ?? null
  );
  const [certsDirty, setCertsDirty] = useState(false);

  // Save feedback
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) ?? projects[0] ?? null;
  const selectedCert =
    certifications.find((c) => c.id === selectedCertId) ??
    certifications[0] ??
    null;

  const updateProject = (id: number, patch: Partial<ProjectData>) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
    setProjectsDirty(true);
    setStatusMessage(null);
  };

  const addProject = () => {
    const newId = getNextId(projects);
    const newProject: ProjectData = {
      id: newId,
      title: "New Project",
      videoId: "",
      mascotVideo: null,
      mascotTitle: null,
      description: "",
      techstacks: [],
      modelKey: null,
      liveSiteUrl: "",
    };
    setProjects((prev) => [...prev, newProject]);
    setSelectedProjectId(newId);
    setProjectsDirty(true);
    setStatusMessage(null);
  };

  const deleteProject = (id: number) => {
    setProjects((prev) => {
      const filtered = prev.filter((p) => p.id !== id);
      if (selectedProjectId === id) {
        setSelectedProjectId(filtered[0]?.id ?? null);
      }
      return filtered;
    });
    setProjectsDirty(true);
    setStatusMessage(null);
  };

  const reorderProject = (index: number, direction: -1 | 1) => {
    setProjects((prev) => moveItem(prev, index, direction));
    setProjectsDirty(true);
    setStatusMessage(null);
  };

  const addTechTag = () => {
    if (!selectedProject) return;
    const tag = techInput.trim();
    if (!tag) return;
    if (selectedProject.techstacks.includes(tag)) {
      setTechInput("");
      return;
    }
    updateProject(selectedProject.id, {
      techstacks: [...selectedProject.techstacks, tag],
    });
    setTechInput("");
  };

  const removeTechTag = (tag: string) => {
    if (!selectedProject) return;
    updateProject(selectedProject.id, {
      techstacks: selectedProject.techstacks.filter((t) => t !== tag),
    });
  };

  const updateCert = (id: number, patch: Partial<CertificationData>) => {
    setCertifications((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
    setCertsDirty(true);
    setStatusMessage(null);
  };

  const addCert = () => {
    const newId = getNextId(certifications);
    const newCert: CertificationData = {
      id: newId,
      title: "New Certification",
      date: String(new Date().getFullYear()),
      subtitle: "",
      description: "",
    };
    setCertifications((prev) => [...prev, newCert]);
    setSelectedCertId(newId);
    setCertsDirty(true);
    setStatusMessage(null);
  };

  const deleteCert = (id: number) => {
    setCertifications((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      if (selectedCertId === id) {
        setSelectedCertId(filtered[0]?.id ?? null);
      }
      return filtered;
    });
    setCertsDirty(true);
    setStatusMessage(null);
  };

  const reorderCert = (index: number, direction: -1 | 1) => {
    setCertifications((prev) => moveItem(prev, index, direction));
    setCertsDirty(true);
    setStatusMessage(null);
  };

  const saveCurrentTab = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      if (activeTab === "projects") {
        const res = await fetch("/api/admin/projects", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projects }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to save projects.");
        }
        setProjects(data.projects);
        setProjectsDirty(false);
        setStatusMessage({
          type: "success",
          text: "Projects saved to data/projects.json",
        });
      } else {
        const res = await fetch("/api/admin/certifications", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ certifications }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to save certifications.");
        }
        setCertifications(data.certifications);
        setCertsDirty(false);
        setStatusMessage({
          type: "success",
          text: "Certifications saved to data/certifications.json",
        });
      }
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Save failed.",
      });
    } finally {
      setSaving(false);
    }
  };

  const isDirty = activeTab === "projects" ? projectsDirty : certsDirty;

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-neutral-800 bg-black/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-700 px-3 py-1.5 text-sm font-medium text-neutral-200 transition-colors hover:border-[#fdfd1f] hover:text-[#fdfd1f]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Site</span>
            </Link>
            <div>
              <h1 className="text-base font-bold tracking-wide sm:text-lg">
                PORTFOLIO&apos;25 <span className="text-[#fdfd1f]">ADMIN</span>
              </h1>
              <div className="flex items-center gap-1 text-xs text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Localhost Only</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isDirty && (
              <span className="hidden text-xs font-medium text-amber-300 sm:inline">
                Unsaved changes
              </span>
            )}
            <button
              type="button"
              onClick={saveCurrentTab}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-md bg-[#fdfd1f] px-4 py-2 text-sm font-bold text-black transition-colors hover:bg-yellow-300 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>
                {saving
                  ? "Saving..."
                  : activeTab === "projects"
                  ? "Save Projects"
                  : "Save Certifications"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Status Banner */}
        {statusMessage && (
          <div
            className={`mb-5 flex items-center justify-between rounded-lg border px-4 py-3 text-sm ${
              statusMessage.type === "success"
                ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-200"
                : "border-red-500/40 bg-red-950/50 text-red-200"
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === "success" && (
                <Check className="h-4 w-4 text-emerald-400" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-neutral-400 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div className="mb-6 flex gap-2 border-b border-neutral-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "projects"
                ? "bg-[#fdfd1f] text-black"
                : "bg-neutral-900 text-neutral-300 hover:bg-neutral-800"
            }`}
          >
            <FolderGit2 className="h-4 w-4" />
            <span>Projects ({projects.length})</span>
            {projectsDirty && <span className="h-2 w-2 rounded-full bg-amber-500" />}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("certifications")}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === "certifications"
                ? "bg-[#fdfd1f] text-black"
                : "bg-neutral-900 text-neutral-300 hover:bg-neutral-800"
            }`}
          >
            <Award className="h-4 w-4" />
            <span>Certifications ({certifications.length})</span>
            {certsDirty && <span className="h-2 w-2 rounded-full bg-amber-500" />}
          </button>
        </div>

        {/* PROJECTS EDITOR */}
        {activeTab === "projects" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Sidebar List */}
            <aside className="space-y-3 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
                  Projects Order
                </h2>
                <button
                  type="button"
                  onClick={addProject}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#fdfd1f]/60 px-3 py-1.5 text-xs font-semibold text-[#fdfd1f] transition-colors hover:bg-[#fdfd1f] hover:text-black"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="space-y-2">
                {projects.map((project, index) => {
                  const isSelected = selectedProject?.id === project.id;
                  return (
                    <div
                      key={project.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border p-3 transition-colors ${
                        isSelected
                          ? "border-[#fdfd1f] bg-neutral-900"
                          : "border-neutral-800 bg-neutral-900/50 hover:border-neutral-700"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(project.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-sm font-bold text-white">
                          {index + 1}. {project.title || "Untitled"}
                        </div>
                        <div className="truncate text-xs text-neutral-400">
                          {project.techstacks.slice(0, 3).join(", ") ||
                            "No techstacks"}
                        </div>
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => reorderProject(index, -1)}
                          disabled={index === 0}
                          className="rounded p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-30"
                          aria-label="Move project up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderProject(index, 1)}
                          disabled={index === projects.length - 1}
                          className="rounded p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-30"
                          aria-label="Move project down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(project.id)}
                          className="rounded p-1.5 text-neutral-400 hover:bg-red-950 hover:text-red-400"
                          aria-label="Delete project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {projects.length === 0 && (
                  <p className="rounded-lg border border-dashed border-neutral-800 p-6 text-center text-sm text-neutral-500">
                    No projects yet. Click &quot;Add Project&quot; to create one.
                  </p>
                )}
              </div>
            </aside>

            {/* Project Form */}
            <section className="lg:col-span-8">
              {selectedProject ? (
                <div className="space-y-5 rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 sm:p-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Title *
                      </label>
                      <input
                        type="text"
                        value={selectedProject.title}
                        onChange={(e) =>
                          updateProject(selectedProject.id, {
                            title: e.target.value,
                          })
                        }
                        className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm text-white focus:border-[#fdfd1f] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Live Site / Repo URL
                      </label>
                      <input
                        type="url"
                        value={selectedProject.liveSiteUrl}
                        onChange={(e) =>
                          updateProject(selectedProject.id, {
                            liveSiteUrl: e.target.value,
                          })
                        }
                        placeholder="https://..."
                        className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm text-white focus:border-[#fdfd1f] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* YouTube Video ID + Thumbnail Preview */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        YouTube Video ID or URL
                      </label>
                      <input
                        type="text"
                        value={selectedProject.videoId}
                        onChange={(e) =>
                          updateProject(selectedProject.id, {
                            videoId: parseYouTubeIdClient(e.target.value),
                          })
                        }
                        placeholder="e.g. zBb6tFHSr8s or https://youtu.be/..."
                        className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm font-mono text-white focus:border-[#fdfd1f] focus:outline-none"
                      />
                      <p className="mt-1 text-xs text-neutral-500">
                        Paste a full YouTube URL or 11-character video ID.
                      </p>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        3D Model
                      </label>
                      <select
                        value={selectedProject.modelKey ?? ""}
                        onChange={(e) =>
                          updateProject(selectedProject.id, {
                            modelKey: (e.target.value || null) as ModelKey | null,
                          })
                        }
                        className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm text-white focus:border-[#fdfd1f] focus:outline-none"
                      >
                        <option value="">None</option>
                        {AVAILABLE_MODELS.map((m) => (
                          <option key={m.key} value={m.key}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedProject.videoId && (
                    <div className="overflow-hidden rounded-lg border border-neutral-800 bg-black p-2">
                      <p className="mb-2 text-xs text-neutral-400">
                        Video Thumbnail Preview ({selectedProject.videoId})
                      </p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://img.youtube.com/vi/${selectedProject.videoId}/mqdefault.jpg`}
                        alt={selectedProject.title}
                        className="h-36 w-auto rounded object-cover"
                      />
                    </div>
                  )}

                  {/* Description */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Description
                    </label>
                    <textarea
                      rows={5}
                      value={selectedProject.description}
                      onChange={(e) =>
                        updateProject(selectedProject.id, {
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm leading-relaxed text-white focus:border-[#fdfd1f] focus:outline-none"
                    />
                  </div>

                  {/* Techstacks */}
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Techstacks (first 2 highlighted yellow)
                    </label>
                    <div className="mb-2 flex flex-wrap gap-2">
                      {selectedProject.techstacks.map((tech, idx) => (
                        <span
                          key={`${tech}-${idx}`}
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-mono ${
                            idx < 2
                              ? "bg-[#fdfd1f] text-black font-semibold"
                              : "bg-neutral-800 text-neutral-200"
                          }`}
                        >
                          <span>{tech}</span>
                          <button
                            type="button"
                            onClick={() => removeTechTag(tech)}
                            className="opacity-70 hover:opacity-100"
                            aria-label={`Remove ${tech}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={techInput}
                        onChange={(e) => setTechInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addTechTag();
                          }
                        }}
                        placeholder="Add technology (press Enter)"
                        className="flex-1 rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm text-white focus:border-[#fdfd1f] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={addTechTag}
                        className="rounded-md border border-neutral-700 bg-neutral-800 px-4 py-2 text-sm font-medium text-white hover:border-[#fdfd1f]"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Mascots */}
                  <div className="grid grid-cols-1 gap-4 border-t border-neutral-800 pt-4 sm:grid-cols-2">
                    {/* Mascot Video */}
                    <div className="space-y-3 rounded-lg border border-neutral-800 bg-black/50 p-3">
                      <label className="flex items-center gap-2 text-sm font-semibold">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedProject.mascotVideo?.src)}
                          onChange={(e) =>
                            updateProject(selectedProject.id, {
                              mascotVideo: e.target.checked
                                ? { ...DEFAULT_MASCOT_VIDEO }
                                : null,
                            })
                          }
                          className="h-4 w-4 accent-[#fdfd1f]"
                        />
                        <span>Show Mascot Above Video</span>
                      </label>
                      {selectedProject.mascotVideo && (
                        <div className="space-y-2 text-xs">
                          <select
                            value={selectedProject.mascotVideo.src}
                            onChange={(e) =>
                              updateProject(selectedProject.id, {
                                mascotVideo: {
                                  ...selectedProject.mascotVideo!,
                                  src: e.target.value,
                                },
                              })
                            }
                            className="w-full rounded border border-neutral-700 bg-black px-2 py-1.5 text-white"
                          >
                            {availableImages.map((img) => (
                              <option key={img} value={img}>
                                {img}
                              </option>
                            ))}
                          </select>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              value={selectedProject.mascotVideo.width}
                              onChange={(e) =>
                                updateProject(selectedProject.id, {
                                  mascotVideo: {
                                    ...selectedProject.mascotVideo!,
                                    width: Number(e.target.value) || 300,
                                  },
                                })
                              }
                              placeholder="Width"
                              className="rounded border border-neutral-700 bg-black px-2 py-1 text-white"
                            />
                            <input
                              type="number"
                              value={selectedProject.mascotVideo.height}
                              onChange={(e) =>
                                updateProject(selectedProject.id, {
                                  mascotVideo: {
                                    ...selectedProject.mascotVideo!,
                                    height: Number(e.target.value) || 300,
                                  },
                                })
                              }
                              placeholder="Height"
                              className="rounded border border-neutral-700 bg-black px-2 py-1 text-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Mascot Title */}
                    <div className="space-y-3 rounded-lg border border-neutral-800 bg-black/50 p-3">
                      <label className="flex items-center gap-2 text-sm font-semibold">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedProject.mascotTitle?.src)}
                          onChange={(e) =>
                            updateProject(selectedProject.id, {
                              mascotTitle: e.target.checked
                                ? { ...DEFAULT_MASCOT_TITLE }
                                : null,
                            })
                          }
                          className="h-4 w-4 accent-[#fdfd1f]"
                        />
                        <span>Show Mascot Beside Title</span>
                      </label>
                      {selectedProject.mascotTitle && (
                        <div className="space-y-2 text-xs">
                          <select
                            value={selectedProject.mascotTitle.src}
                            onChange={(e) =>
                              updateProject(selectedProject.id, {
                                mascotTitle: {
                                  ...selectedProject.mascotTitle!,
                                  src: e.target.value,
                                },
                              })
                            }
                            className="w-full rounded border border-neutral-700 bg-black px-2 py-1.5 text-white"
                          >
                            {availableImages.map((img) => (
                              <option key={img} value={img}>
                                {img}
                              </option>
                            ))}
                          </select>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="number"
                              value={selectedProject.mascotTitle.width}
                              onChange={(e) =>
                                updateProject(selectedProject.id, {
                                  mascotTitle: {
                                    ...selectedProject.mascotTitle!,
                                    width: Number(e.target.value) || 300,
                                  },
                                })
                              }
                              placeholder="Width"
                              className="rounded border border-neutral-700 bg-black px-2 py-1 text-white"
                            />
                            <input
                              type="number"
                              value={selectedProject.mascotTitle.height}
                              onChange={(e) =>
                                updateProject(selectedProject.id, {
                                  mascotTitle: {
                                    ...selectedProject.mascotTitle!,
                                    height: Number(e.target.value) || 300,
                                  },
                                })
                              }
                              placeholder="Height"
                              className="rounded border border-neutral-700 bg-black px-2 py-1 text-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-10 text-center text-neutral-400">
                  Select a project to edit, or create a new one.
                </div>
              )}
            </section>
          </div>
        )}

        {/* CERTIFICATIONS EDITOR */}
        {activeTab === "certifications" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Sidebar List */}
            <aside className="space-y-3 lg:col-span-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
                  Certifications Order
                </h2>
                <button
                  type="button"
                  onClick={addCert}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#fdfd1f]/60 px-3 py-1.5 text-xs font-semibold text-[#fdfd1f] transition-colors hover:bg-[#fdfd1f] hover:text-black"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Certification</span>
                </button>
              </div>

              <div className="space-y-2">
                {certifications.map((cert, index) => {
                  const isSelected = selectedCert?.id === cert.id;
                  return (
                    <div
                      key={cert.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border p-3 transition-colors ${
                        isSelected
                          ? "border-[#fdfd1f] bg-neutral-900"
                          : "border-neutral-800 bg-neutral-900/50 hover:border-neutral-700"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCertId(cert.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="truncate text-sm font-bold text-white">
                          {cert.title || "Untitled"}
                        </div>
                        <div className="truncate text-xs text-neutral-400">
                          {cert.date} {cert.subtitle ? `· ${cert.subtitle}` : ""}
                        </div>
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => reorderCert(index, -1)}
                          disabled={index === 0}
                          className="rounded p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-30"
                          aria-label="Move certification up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderCert(index, 1)}
                          disabled={index === certifications.length - 1}
                          className="rounded p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white disabled:opacity-30"
                          aria-label="Move certification down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCert(cert.id)}
                          className="rounded p-1.5 text-neutral-400 hover:bg-red-950 hover:text-red-400"
                          aria-label="Delete certification"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {certifications.length === 0 && (
                  <p className="rounded-lg border border-dashed border-neutral-800 p-6 text-center text-sm text-neutral-500">
                    No certifications yet. Click &quot;Add Certification&quot; to create one.
                  </p>
                )}
              </div>
            </aside>

            {/* Certification Form */}
            <section className="lg:col-span-8">
              {selectedCert ? (
                <div className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 sm:p-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Title *
                      </label>
                      <input
                        type="text"
                        value={selectedCert.title}
                        onChange={(e) =>
                          updateCert(selectedCert.id, { title: e.target.value })
                        }
                        className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm text-white focus:border-[#fdfd1f] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        Date / Year
                      </label>
                      <input
                        type="text"
                        value={selectedCert.date}
                        onChange={(e) =>
                          updateCert(selectedCert.id, { date: e.target.value })
                        }
                        placeholder="2025"
                        className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm text-white focus:border-[#fdfd1f] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Subtitle / Organization
                    </label>
                    <input
                      type="text"
                      value={selectedCert.subtitle}
                      onChange={(e) =>
                        updateCert(selectedCert.id, {
                          subtitle: e.target.value,
                        })
                      }
                      className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm text-white focus:border-[#fdfd1f] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Description
                    </label>
                    <textarea
                      rows={5}
                      value={selectedCert.description}
                      onChange={(e) =>
                        updateCert(selectedCert.id, {
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-md border border-neutral-700 bg-black px-3 py-2 text-sm leading-relaxed text-white focus:border-[#fdfd1f] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-10 text-center text-neutral-400">
                  Select a certification to edit, or create a new one.
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

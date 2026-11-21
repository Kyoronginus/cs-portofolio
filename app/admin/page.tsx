import { headers } from "next/headers";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { isLocalhostHeaders } from "@/lib/localhostOnly";
import {
  getCertifications,
  getProjects,
  getPublicImages,
} from "@/lib/portfolioData";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const headerList = await headers();
  const access = isLocalhostHeaders(headerList);

  if (!access.allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
        <div className="max-w-md rounded-xl border border-red-500/40 bg-neutral-950 p-8 text-center">
          <ShieldAlert className="mx-auto mb-4 h-12 w-12 text-red-400" />
          <h1 className="mb-2 text-2xl font-bold">403 — Localhost Only</h1>
          <p className="mb-6 text-sm text-neutral-400">
            The admin screen is only accessible when running and viewed via{" "}
            <code className="text-[#fdfd1f]">localhost</code>.
          </p>
          <Link
            href="/"
            className="inline-block rounded-md bg-[#fdfd1f] px-5 py-2.5 text-sm font-bold text-black hover:bg-yellow-300"
          >
            Back to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  const [projects, certifications, availableImages] = await Promise.all([
    getProjects(),
    getCertifications(),
    getPublicImages(),
  ]);

  return (
    <AdminDashboard
      initialProjects={projects}
      initialCertifications={certifications}
      availableImages={availableImages}
    />
  );
}

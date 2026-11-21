// components/sections/CertificationSection.tsx
import type { CertificationProps } from "./CertificationProps";
import Image from 'next/image';

function CertificationItem({ certification }: { certification: CertificationProps }) {
  return (
    <div className="rounded-lg p-4 sm:p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-1 mb-3 md:mb-4">
        <h3 className="text-xl sm:text-2xl font-bold">{certification.title}</h3>
        <span className="text-sm sm:text-base text-gray-400 shrink-0">{certification.date}</span>
      </div>
      <p className="text-base sm:text-xl text-gray-300 mb-2">{certification.subtitle}</p>
      <p className="text-sm sm:text-base text-gray-400 leading-relaxed">{certification.description}</p>
    </div>
  );
}

export default function CertificationSection({
  certifications,
}: {
  certifications: CertificationProps[];
}) {
  return (
    <section
      id="certification"
      className="relative min-h-screen flex flex-col items-center justify-center bg-black text-white py-16 md:py-20 overflow-hidden"
    >
      <div className="absolute inset-0">
        <Image
          src="/images/oki.jpg"
          alt="Certification background image"
          fill
          style={{ objectFit: 'cover' }}
          className="opacity-10 blur-xs"
        />
      </div>
      <div className="relative z-10 container mx-auto px-4 sm:px-6">
        <h2
          className="text-4xl sm:text-6xl md:text-[5.5rem] lg:text-[7rem]
              font-bold text-center leading-tight mb-6 md:mb-10
              text-transparent bg-clip-text
              bg-[repeating-linear-gradient(135deg,#ffffff,#ffffff_3px,transparent_3px,transparent_8px)]"
        >
          CERTIFICATIONS
        </h2>

        <div className="max-w-4xl mx-auto divide-y divide-white/10 md:divide-y-0">
          {certifications.map((cert) => (
            <CertificationItem key={cert.id} certification={cert} />
          ))}
          {certifications.length === 0 && (
            <p className="text-center text-gray-400 py-8">
              No certifications configured yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

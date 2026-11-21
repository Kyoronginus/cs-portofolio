const LOCALHOST_HOSTNAMES = new Set(["localhost", "127.0.0.1", "::1"]);
const LOOPBACK_IPS = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

function extractHostname(hostHeader: string): string {
  const trimmed = hostHeader.trim().toLowerCase();
  if (!trimmed) return "";

  if (trimmed.startsWith("[")) {
    const closingBracket = trimmed.indexOf("]");
    if (closingBracket !== -1) {
      return trimmed.slice(1, closingBracket);
    }
    return trimmed;
  }

  // Only strip :port when there is a single colon (IPv4/hostname:port)
  const firstColon = trimmed.indexOf(":");
  const lastColon = trimmed.lastIndexOf(":");
  if (firstColon !== -1 && firstColon === lastColon) {
    return trimmed.slice(0, firstColon);
  }

  return trimmed;
}

export function isLocalhostHeaders(headerList: Headers): {
  allowed: boolean;
  reason?: string;
} {
  // Block if running on hosted serverless/PaaS platforms
  if (
    process.env.VERCEL ||
    process.env.NETLIFY ||
    process.env.RAILWAY_ENVIRONMENT ||
    process.env.RENDER
  ) {
    return {
      allowed: false,
      reason: "Admin routes are disabled in hosted environments.",
    };
  }

  const host = headerList.get("host");
  if (!host) {
    return { allowed: false, reason: "Missing Host header." };
  }

  const hostname = extractHostname(host);
  if (!LOCALHOST_HOSTNAMES.has(hostname)) {
    return {
      allowed: false,
      reason: `Host "${hostname}" is not localhost.`,
    };
  }

  const forwardedHost = headerList.get("x-forwarded-host");
  if (forwardedHost) {
    const firstForwardedHost = forwardedHost.split(",")[0] ?? "";
    const forwardedHostname = extractHostname(firstForwardedHost);
    if (!LOCALHOST_HOSTNAMES.has(forwardedHostname)) {
      return {
        allowed: false,
        reason: `Forwarded host "${forwardedHostname}" is not localhost.`,
      };
    }
  }

  const forwardedFor = headerList.get("x-forwarded-for");
  if (forwardedFor) {
    const clientIp = (forwardedFor.split(",")[0] ?? "").trim().toLowerCase();
    if (clientIp && !LOOPBACK_IPS.has(clientIp)) {
      return {
        allowed: false,
        reason: `Client IP "${clientIp}" is not loopback.`,
      };
    }
  }

  const realIp = headerList.get("x-real-ip");
  if (realIp) {
    const normalizedRealIp = realIp.trim().toLowerCase();
    if (normalizedRealIp && !LOOPBACK_IPS.has(normalizedRealIp)) {
      return {
        allowed: false,
        reason: `Real IP "${normalizedRealIp}" is not loopback.`,
      };
    }
  }

  return { allowed: true };
}

export function isManageSubdomainHost(hostHeader: string | null | undefined): boolean {
  if (!hostHeader) return false;
  const hostname = hostHeader.split(":")[0]?.trim().toLowerCase() ?? "";
  return hostname.startsWith("manage.");
}

export function getPortfolioUrlFromHost(
  hostHeader: string | null | undefined,
  protoHeader?: string | null
): string {
  if (!hostHeader) return "/";
  const trimmed = hostHeader.trim();
  const [hostnamePart, portPart] = trimmed.split(":");
  const hostname = (hostnamePart ?? "").toLowerCase();
  if (!hostname.startsWith("manage.")) {
    return "/";
  }
  const rootHost = hostname.slice("manage.".length);
  if (!rootHost) return "/";
  const proto =
    protoHeader?.split(",")[0]?.trim() ||
    (rootHost === "localhost" || rootHost.startsWith("127.") ? "http" : "https");
  return `${proto}://${rootHost}${portPart ? `:${portPart}` : ""}/`;
}

export function resolveManageHref(managePath: string, isSubdomain: boolean): string {
  const normalized = managePath.startsWith("/") ? managePath : `/${managePath}`;
  if (isSubdomain) {
    if (normalized === "/manage" || normalized === "/manage/") return "/";
    if (normalized.startsWith("/manage/")) return normalized.slice("/manage".length);
    return normalized;
  }
  if (normalized === "/") return "/manage";
  if (normalized === "/manage" || normalized.startsWith("/manage/")) return normalized;
  return `/manage${normalized}`;
}

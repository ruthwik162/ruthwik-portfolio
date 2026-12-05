import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/manage/auth";
import { isManageSubdomainHost } from "@/lib/manage/host";

const NOINDEX_HEADER = "noindex, nofollow, noarchive";

function withNoIndex(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", NOINDEX_HEADER);
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const isSubdomain = isManageSubdomainHost(host);

  // Public tokenized invoice route works on both main domain and subdomain
  if (pathname.startsWith("/invoice/")) {
    return withNoIndex(NextResponse.next());
  }

  // Auth.js handlers must always pass through untouched
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // Handle manage.<domain> subdomain routing
  if (isSubdomain) {
    if (pathname.startsWith("/api/manage")) {
      const session = await auth();
      if (!session?.user) {
        return withNoIndex(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
      }
      return withNoIndex(NextResponse.next());
    }

    if (pathname === "/login" || pathname === "/manage/login") {
      const session = await auth();
      if (session?.user) {
        return withNoIndex(NextResponse.redirect(new URL("/", request.url)));
      }
      if (pathname === "/manage/login" && request.method === "GET") {
        return withNoIndex(NextResponse.redirect(new URL("/login", request.url)));
      }
      const loginRewrite = new URL("/manage/login", request.url);
      loginRewrite.search = request.nextUrl.search;
      return withNoIndex(NextResponse.rewrite(loginRewrite));
    }

    const session = await auth();
    if (!session?.user) {
      const loginUrl = new URL("/login", request.url);
      const cleanCallback =
        pathname === "/manage"
          ? "/"
          : pathname.startsWith("/manage/")
            ? pathname.slice("/manage".length)
            : pathname;
      if (cleanCallback && cleanCallback !== "/") {
        loginUrl.searchParams.set("callbackUrl", cleanCallback);
      }
      return withNoIndex(NextResponse.redirect(loginUrl));
    }

    // Keep clean subdomain URLs on GET requests
    if (request.method === "GET" && (pathname === "/manage" || pathname.startsWith("/manage/"))) {
      const cleanPath = pathname === "/manage" ? "/" : pathname.slice("/manage".length);
      const cleanUrl = new URL(cleanPath, request.url);
      cleanUrl.search = request.nextUrl.search;
      return withNoIndex(NextResponse.redirect(cleanUrl));
    }

    // Rewrite clean paths (/, /clients, /projects/...) to internal /manage/* routes
    if (!pathname.startsWith("/manage")) {
      const targetPath = pathname === "/" ? "/manage" : `/manage${pathname}`;
      const rewriteUrl = new URL(targetPath, request.url);
      rewriteUrl.search = request.nextUrl.search;
      return withNoIndex(NextResponse.rewrite(rewriteUrl));
    }

    return withNoIndex(NextResponse.next());
  }

  // Fallback path-based access on main domain (/manage/*)
  if (pathname === "/manage/login") {
    const session = await auth();
    if (session?.user) {
      return withNoIndex(NextResponse.redirect(new URL("/manage", request.url)));
    }
    return withNoIndex(NextResponse.next());
  }

  if (pathname.startsWith("/manage") || pathname.startsWith("/api/manage")) {
    const session = await auth();
    if (!session?.user) {
      if (pathname.startsWith("/api/manage")) {
        return withNoIndex(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
      }
      const loginUrl = new URL("/manage/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return withNoIndex(NextResponse.redirect(loginUrl));
    }
    return withNoIndex(NextResponse.next());
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|images/|fonts/).*)",
  ],
};

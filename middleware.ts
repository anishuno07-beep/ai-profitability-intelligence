import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "./lib/supabase/env";

const AUTH_PATHS = ["/auth/login", "/auth/signup", "/auth/callback"];

export async function middleware(request: NextRequest) {
  // Search-engine discovery files must remain public; do not redirect crawlers to login.
  const pathname = request.nextUrl.pathname;
  if (pathname === "/sitemap.xml" || pathname === "/robots.txt") {
    return NextResponse.next({ request });
  }

  const env = getSupabasePublicEnv();

  // Without Supabase configuration, preserve the original demo experience.
  if (!env) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user }, error } = await supabase.auth.getUser();
  const isAuthPath = AUTH_PATHS.some((path) => pathname === path || pathname.startsWith(path + "/"));

  if (isAuthPath) {
    if (user && !error && pathname !== "/auth/callback") {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return response;
  }

  if (!user || error) {
    const loginUrl = new URL("/auth/login", request.url);
    // Only retain a local path; never accept an external redirect target.
    loginUrl.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { lastPositionUrl } from "@/lib/last-position";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: { headers: request.headers } });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  // Protect /bookmarks
  if (!user && request.nextUrl.pathname.startsWith("/bookmarks")) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  // Signed-in users skip the landing and auth pages and resume where they left off
  if (user && (
    request.nextUrl.pathname === "/" ||
    request.nextUrl.pathname.startsWith("/auth/login") ||
    request.nextUrl.pathname.startsWith("/auth/signup")
  )) {
    return NextResponse.redirect(new URL(lastPositionUrl(request.cookies.get("last_position")?.value), request.url));
  }

  return response;
}

export const config = {
  matcher: ["/", "/bookmarks/:path*", "/auth/login", "/auth/signup"],
};

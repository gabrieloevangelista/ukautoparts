import { createServerClient } from "@supabase/ssr";
import { COOKIE_OPTIONS } from "@/lib/forum/cookie";
import { type NextRequest, NextResponse } from "next/server";

/** Keeps the Supabase login fresh. Does nothing until the Supabase keys are set. */
export async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  if (!url || !anon || process.env.FORUM_BACKEND === "local") return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anon, {
    cookieOptions: COOKIE_OPTIONS,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/forum/:path*", "/login", "/signup", "/account", "/auth/:path*"] };

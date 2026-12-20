import { createServerClient } from "@supabase/ssr";
import { COOKIE_OPTIONS } from "@/lib/forum/cookie";
import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

/** Where the link in the confirmation email lands. Swaps the one-time code for a login session. */
export async function GET(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY;
  const code = request.nextUrl.searchParams.get("code");
  const back = (query: string) => NextResponse.redirect(new URL(`/login?${query}`, request.nextUrl.origin));
  if (!url || !anon || !code) return back("error=1");
  const jar = await cookies();
  const supabase = createServerClient(url, anon, {
    cookieOptions: COOKIE_OPTIONS,
    cookies: { getAll: () => jar.getAll(), setAll: (list) => list.forEach(({ name, value, options }) => jar.set(name, value, options)) },
  });
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return back("error=1");
  return NextResponse.redirect(new URL("/forum", request.nextUrl.origin));
}

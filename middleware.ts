import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Next 16 "proxy.ts" adını öneriyor ama root proxy.ts bu sürümde Turbopack'te
// tanınmıyor (vercel/next.js#93328); bu yüzden middleware.ts kullanılıyor.

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Case-insensitive protection for /admin routes (not /admin/login)
  const path = pathname.toLowerCase();
  if (!path.startsWith("/admin") || path === "/admin/login") {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items) {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request: { headers: request.headers } });
        items.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
    cookieOptions: {
      path: "/",
      sameSite: "lax",
      // Sayfadaki bir script çalışsa bile refresh token'ı okuyamasın
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
  });

  // getUser() verifies the session against the Auth server.
  // getSession() only parses the cookie locally and does not verify
  // the JWT signature, so it must not be used for authorization.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  // Mevcut oturumların çerezini httpOnly'ya zorla taşı.
  //
  // @supabase/ssr maxAge'i 400 gün olarak sabitler; kullanıcı yeniden
  // giriş yapana kadar çerez `httpOnly: false` bayrağıyla kalmaya devam
  // eder. Bu yüzden doğrulanmış oturumda çerez değerini aynen koruyup
  // bayrakları düzelterek response'a yeniden yazıyoruz.
  for (const cookie of request.cookies.getAll()) {
    if (!cookie.name.startsWith("sb-")) continue;
    response.cookies.set(cookie.name, cookie.value, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  // Next.js matchers are case-sensitive, but /Admin resolves to a 404 in
  // production (routes are not matched case-insensitively), so the lowercase
  // matcher is sufficient. The pathname is additionally lowercased inside
  // the middleware as defense-in-depth.
  matcher: ["/admin/:path*"],
};

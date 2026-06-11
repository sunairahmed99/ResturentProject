import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "./lib/utils/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Handle API Route Protection
  if (pathname.startsWith("/api")) {
    // Exclude admin auth endpoints (login, verify, logout)
    if (pathname.startsWith("/api/admin/auth")) {
      return NextResponse.next();
    }

    // Protect administrative write operations (banners, categories, deals, menu, offers, settings)
    const adminOnlyWriteAPIs = [
      "/api/banners",
      "/api/categories",
      "/api/deals",
      "/api/menu",
      "/api/offers",
      "/api/settings",
    ];

    if (adminOnlyWriteAPIs.some((prefix) => pathname.startsWith(prefix))) {
      if (req.method !== "GET") {
        const isAuthorized = await isAdmin(req);
        if (!isAuthorized) {
          return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }
      }
    }

    // Protect coupons API (except public validation)
    if (pathname.startsWith("/api/coupons") && !pathname.startsWith("/api/coupons/validate")) {
      const isAuthorized = await isAdmin(req);
      if (!isAuthorized) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
      }
    }

    // Protect orders API (GET without phone/email tracking, and non-POST write operations)
    if (pathname.startsWith("/api/orders")) {
      const method = req.method;
      if (method === "GET") {
        const phone = req.nextUrl.searchParams.get("phone");
        const email = req.nextUrl.searchParams.get("email");
        if (!phone && !email) {
          const isAuthorized = await isAdmin(req);
          if (!isAuthorized) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
          }
        }
      } else if (method !== "POST") {
        const isAuthorized = await isAdmin(req);
        if (!isAuthorized) {
          return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }
      }
    }

    // Protect reservations API (non-POST operations like listing all or editing)
    if (pathname.startsWith("/api/reservations")) {
      const method = req.method;
      if (method !== "POST") {
        const isAuthorized = await isAdmin(req);
        if (!isAuthorized) {
          return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }
      }
    }

    // Protect chats API (GET without userId thread parameter)
    if (pathname.startsWith("/api/chats")) {
      const method = req.method;
      if (method === "GET") {
        const userId = req.nextUrl.searchParams.get("userId");
        if (!userId) {
          const isAuthorized = await isAdmin(req);
          if (!isAuthorized) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
          }
        }
      }
    }

    return NextResponse.next();
  }

  // 2. Handle Admin Page Route Protection
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const isAuthorized = await isAdmin(req);
    if (!isAuthorized) {
      const loginUrl = new URL("/admin/login", req.url);
      const res = NextResponse.redirect(loginUrl);
      res.cookies.delete("admin_token");
      return res;
    }
  }

  // If user is already logged in and tries to access /admin/login, redirect to /admin
  if (pathname === "/admin/login") {
    const isAuthorized = await isAdmin(req);
    if (isAuthorized) {
      const adminUrl = new URL("/admin", req.url);
      return NextResponse.redirect(adminUrl);
    }
  }

  return NextResponse.next();
}

// Matching paths: match pages and all API endpoints
export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/:path*"],
};

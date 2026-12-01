import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Everything under /portal (the resident intranet) and its API routes
// requires a signed-in resident. Marketing pages stay public.
const isProtectedRoute = createRouteMatcher([
  "/portal(.*)",
  "/api/announcements(.*)",
  "/api/maintenance(.*)",
  "/api/directory(.*)",
  "/api/events(.*)",
  "/api/admin(.*)",
  "/api/profile(.*)",
  "/api/gallery(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    if (req.nextUrl.pathname.startsWith("/api/")) {
      const { userId } = await auth();
      if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return;
    }

    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/:path*",
  ],
};

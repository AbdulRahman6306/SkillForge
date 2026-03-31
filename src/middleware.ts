import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isTeacherRoute = req.nextUrl.pathname.startsWith("/dashboard/teacher");

    // If trying to access a teacher route but user is not a TEACHER
    if (isTeacherRoute && token?.role !== "TEACHER") {
      return NextResponse.redirect(new URL("/dashboard/student", req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*"],
};

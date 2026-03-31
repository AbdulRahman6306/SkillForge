import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json({ profile: { leetcodeUrl: "", hackerrankUrl: "", codechefUrl: "", codeforcesUrl: "" } });
    }

    return NextResponse.json({ profile });
  } catch (error: any) {
    console.error("Profile GET error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const data = await req.json();

    const profile = await prisma.profile.upsert({
      where: { userId: session.user.id },
      update: {
        leetcodeUrl: data.leetcodeUrl,
        hackerrankUrl: data.hackerrankUrl,
        codechefUrl: data.codechefUrl,
        codeforcesUrl: data.codeforcesUrl,
      },
      create: {
        userId: session.user.id,
        leetcodeUrl: data.leetcodeUrl,
        hackerrankUrl: data.hackerrankUrl,
        codechefUrl: data.codechefUrl,
        codeforcesUrl: data.codeforcesUrl,
      }
    });

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    console.error("Profile PUT error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

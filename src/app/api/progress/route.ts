import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { title, url, category, difficulty, done } = await req.json();

    // 1. Ensure problem exists
    const problem = await prisma.problem.upsert({
      where: { url },
      update: {},
      create: {
        title,
        url,
        category,
        difficulty,
        platform: url.includes("leetcode") ? "LeetCode" : url.includes("geeksforgeeks") ? "GeeksForGeeks" : "Other",
      }
    });

    // 2. Update Progress
    if (done) {
      await prisma.progress.upsert({
        where: {
          userId_problemId: {
            userId: session.user.id,
            problemId: problem.id
          }
        },
        update: {
          status: "SOLVED",
          solvedAt: new Date()
        },
        create: {
          userId: session.user.id,
          problemId: problem.id,
          status: "SOLVED",
          solvedAt: new Date()
        }
      });
    } else {
      await prisma.progress.deleteMany({
        where: {
          userId: session.user.id,
          problemId: problem.id
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Progress error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const progress = await prisma.progress.findMany({
      where: { userId: session.user.id, status: "SOLVED" },
      include: { problem: true }
    });

    const solvedUrls = progress.map(p => p.problem.url);
    
    return NextResponse.json({ solvedUrls });
  } catch (error: any) {
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

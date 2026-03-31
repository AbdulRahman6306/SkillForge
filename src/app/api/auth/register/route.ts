export const dynamic = 'force-dynamic';
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { name, email, uid, password, role } = await req.json();

    if (!name || !email || !uid || !password || !role) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    if (role === "STUDENT" && !/^\d{2}[a-zA-Z]{3}\d{5}$/.test(uid)) {
      return NextResponse.json({ message: "Student UID must be in format like 24BCS23716" }, { status: 400 });
    }

    if (role === "TEACHER" && !/^E\d{5}$/.test(uid)) {
      return NextResponse.json({ message: "Faculty UID must be in format like E23826" }, { status: 400 });
    }

    const existingUserByEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUserByEmail) {
      return NextResponse.json({ message: "Email already exists" }, { status: 409 });
    }

    const existingUserByUid = await prisma.user.findUnique({
      where: { uid },
    });

    if (existingUserByUid) {
      return NextResponse.json({ message: "UID already exists" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        uid: uid.toUpperCase(),
        password: hashedPassword,
        role,
      },
    });

    // Automatically create a profile for students
    if (role === "STUDENT") {
      await prisma.profile.create({
        data: {
          userId: user.id,
        },
      });
    }

    return NextResponse.json({ message: "User registered successfully", user: { id: user.id, email: user.email, role: user.role } }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

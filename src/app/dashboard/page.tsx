import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function DashboardRoot() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  if (session.user.role === "STUDENT") {
    redirect("/dashboard/student");
  } else if (session.user.role === "TEACHER") {
    redirect("/dashboard/teacher");
  } else {
    redirect("/login");
  }
}

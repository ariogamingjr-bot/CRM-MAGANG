import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function HomePage() {
  const session = await getSession();
  
  if (!session) {
    redirect("/login");
  }
  
  // Redirect sesuai peran
  if (session.role === "ADMIN_HR" || session.role === "MANAGER") {
    redirect("/dashboard");
  } else {
    redirect("/portal");
  }
}

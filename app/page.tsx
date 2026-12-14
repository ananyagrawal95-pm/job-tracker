// The home URL ("/") just opens the dashboard. (Signed-out visitors are sent to /login by proxy.ts.)
import { redirect } from "next/navigation";

export default function Home() {
  redirect("/dashboard");
}

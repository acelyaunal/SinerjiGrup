import { redirect } from "next/navigation";
import { Heading, Text } from "@/components/ui/typography";
import { authorizeStaff } from "@/lib/supabase/staff";
import { AdminLoginForm } from "./form";

export default async function AdminLogin() {
  const session = await authorizeStaff();
  if (session.status === 200) redirect("/admin");
  return <main className="admin-login"><div className="admin-login-inner">
    <p className="admin-wordmark">Sinerji Group</p>
    <Heading as="h1">Yönetim paneli</Heading>
    <Text>Personel hesabınızla oturum açın.</Text>
    {session.status === 503 || !process.env.ADMIN_LOGIN_RATE_SECRET
      ? <p role="status">Yönetim oturumu yapılandırılmadı.</p>
      : <AdminLoginForm />}
  </div></main>;
}

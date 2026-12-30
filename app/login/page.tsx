import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { verifySessionToken } from "@/lib/auth";
import { orgName } from "@/lib/format";
import { SESSION_COOKIE } from "@/lib/session";

export const metadata = { title: "Ingreso" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const jar = await cookies();
  if (await verifySessionToken(jar.get(SESSION_COOKIE)?.value)) redirect("/");

  const params = await searchParams;
  const next = params.next?.startsWith("/") && !params.next.startsWith("//") ? params.next : undefined;

  return (
    <main className="login-wrap">
      <div>
        <LoginForm configured={Boolean(process.env.STAFF_PASSWORD)} next={next} />
        <p className="quiet" style={{ textAlign: "center", marginTop: "0.8rem" }}>
          {orgName()}
        </p>
      </div>
    </main>
  );
}

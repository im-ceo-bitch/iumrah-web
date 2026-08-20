import { notFound } from "next/navigation";
import { LoginPage } from "@/components/LoginPage";
import { isLanguage, type Language } from "@/lib/domain";

export const metadata = {
  title: "Login",
  robots: { index: false, follow: false },
};

export default async function LoginRoute({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ mode?: string; next?: string }>;
}) {
  const [{ lang }, query] = await Promise.all([params, searchParams]);
  if (!isLanguage(lang)) notFound();
  return (
    <LoginPage
      lang={lang as Language}
      initialMode={query.mode === "pilgrim" ? "pilgrim" : "staff"}
      nextPath={typeof query.next === "string" ? query.next : "/admin"}
    />
  );
}

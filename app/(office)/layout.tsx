import { Header } from "@/components/header";
import { isSampleDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function OfficeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenido" className="shell page">
        {isSampleDb() ? (
          <p className="notice no-print">
            Base de muestra en este equipo. Cuando cargues DATABASE_URL, la aplicación pasa a Neon.
          </p>
        ) : null}
        {children}
      </main>
    </>
  );
}

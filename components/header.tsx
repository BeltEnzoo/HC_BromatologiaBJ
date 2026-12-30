import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { orgDetail, orgName } from "@/lib/format";

export function Header() {
  return (
    <header className="topbar no-print">
      <div className="shell topbar-inner">
        <Link href="/" className="brand">
          <span className="mark">HC</span>
          <span>
            <strong>{orgName()}</strong>
            <small>{orgDetail()}</small>
          </span>
        </Link>
        <nav className="nav">
          <Link href="/">Historias</Link>
          <Link href="/estadisticas">Estadísticas</Link>
          <Link href="/antirrabica">Antirrábica</Link>
          <Link href="/pacientes/nuevo">Nueva historia</Link>
          <Link href="/configuracion">Configuración</Link>
          <form action={logout}>
            <button type="submit">Salir</button>
          </form>
        </nav>
      </div>
    </header>
  );
}

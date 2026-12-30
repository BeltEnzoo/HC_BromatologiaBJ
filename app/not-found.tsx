import Link from "next/link";

export default function NotFound() {
  return (
    <main className="login-wrap">
      <section className="login-card sheet">
        <h1>No encontré esa ficha</h1>
        <p className="lede">Puede que el número esté mal o que la historia no exista.</p>
        <p>
          <Link className="btn btn-primary" href="/">
            Volver al listado
          </Link>
        </p>
      </section>
    </main>
  );
}

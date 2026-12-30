# Historias clínicas — Dirección de Bromatología

Registro veterinario para caninos y felinos. La aplicación corre en Vercel y los datos quedan en Neon. No hace falta un servidor en Render: las páginas y las acciones de servidor viven en Vercel, y hablan con Postgres por el driver HTTP de Neon.

## Qué guarda

Cada animal tiene una ficha (historia clínica) y, adentro, las atenciones. El ayuno queda en la atención del día, no en el animal.

- Especie, sexo, edad, nombre, raza, pelaje, peso y estado reproductivo
- Antirrábica (sí/no y fecha)
- Antiparasitario interno y externo, con fecha
- Tutor, DNI, contacto y domicilio. Si el tutor ya existe, se reutiliza
- Otros
- Atenciones: motivo, ayuno, examen, diagnóstico y tratamiento

## Puesta en marcha

1. Creá un proyecto en [Neon](https://neon.tech) y copiá la connection string **pooled**.
2. Copiá `.env.example` a `.env.local` y completá `DATABASE_URL` y `STAFF_PASSWORD`.
3. Instalá e iniciá:

```bash
npm install
npm run db:setup
npm run dev
```

4. Entrá a `http://localhost:3000` y usá la clave de `STAFF_PASSWORD`.

También podés crear las tablas desde **Configuración** una vez desplegada.

## Vercel

Importá el repositorio. Framework: Next.js. Variables:

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Cadena pooled de Neon. Solo en el servidor. |
| `STAFF_PASSWORD` | Sí | Clave del mostrador. Si la cambiás, se cierran las sesiones. |
| `ORG_NAME` | No | Nombre que aparece en el encabezado y en la impresión. |
| `ORG_DETAIL` | No | Bajada, por ejemplo el área. |

`DATABASE_URL` no debe empezar con `NEXT_PUBLIC_`. El navegador nunca habla directo con la base.

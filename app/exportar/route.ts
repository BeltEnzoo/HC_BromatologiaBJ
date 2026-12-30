import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { estadoRabia, formatHc, labelEspecie, labelRabia, nombreAnimal } from "@/lib/format";
import { listAtencionesMes, listCitas, listPacientes } from "@/lib/queries";
import { assertSession } from "@/lib/session";

export async function GET(request: Request) {
  await assertSession();
  const tipo = new URL(request.url).searchParams.get("tipo");

  if (tipo === "historias") {
    const list = await listPacientes({ completo: true });
    const csv = toCsv(
      ["Historia", "Animal", "Especie", "Sexo", "Tutor", "Contacto", "Domicilio", "Antirrábica", "Última atención"],
      list.items.map((item) => [
        formatHc(item.numeroHc),
        nombreAnimal(item.nombre),
        labelEspecie(item.especie),
        item.sexo === "macho" ? "Macho" : "Hembra",
        item.tutorNombre,
        item.contacto,
        item.domicilio,
        labelRabia(estadoRabia(item.antirrabica, item.antirrabicaFecha)),
        item.ultimaFecha ? `${item.ultimaFecha} ${item.ultimoMotivo ?? ""}`.trim() : "",
      ]),
    );
    return file(csv, "historias.csv");
  }

  if (tipo === "atenciones-mes") {
    const rows = await listAtencionesMes();
    const csv = toCsv(
      ["Fecha", "Historia", "Animal", "Tutor", "Motivo", "Profesional", "Diagnóstico", "Tratamiento"],
      rows.map((item) => [
        item.fecha,
        formatHc(item.numeroHc),
        nombreAnimal(item.nombre),
        item.tutorNombre,
        item.motivo,
        item.profesional,
        item.diagnostico,
        item.tratamiento,
      ]),
    );
    return file(csv, "atenciones-del-mes.csv");
  }

  if (tipo === "citar") {
    const rows = await listCitas();
    const csv = toCsv(
      ["Historia", "Animal", "Especie", "Tutor", "Contacto", "Domicilio", "Estado", "Fecha de antirrábica"],
      rows.map((item) => [
        formatHc(item.numeroHc),
        nombreAnimal(item.nombre),
        labelEspecie(item.especie),
        item.tutorNombre,
        item.contacto,
        item.domicilio,
        labelRabia(item.estado),
        item.antirrabicaFecha,
      ]),
    );
    return file(csv, "antirrabica-para-citar.csv");
  }

  return new NextResponse("Exportación no válida.", { status: 400 });
}

function file(csv: string, name: string) {
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
    },
  });
}

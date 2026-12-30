"use server";

import { redirect } from "next/navigation";
import { dbErrorMessage } from "@/lib/db";
import { resetSample } from "@/lib/sample-db";
import {
  applySchema,
  insertConsulta,
  insertHistoria,
  searchTutores,
  updateConsulta,
  updateFicha,
} from "@/lib/queries";
import { assertSession } from "@/lib/session";
import type { ActionState, Tutor } from "@/lib/types";
import {
  parseConsulta,
  parseConsultaId,
  parseCorreccion,
  parseFicha,
  parseHistoria,
  parsePacienteId,
} from "@/lib/validators";

export async function buscarTutores(query: string): Promise<Tutor[]> {
  await assertSession();
  const clean = query.trim();
  if (clean.length < 2 || clean.length > 80) return [];
  return searchTutores(clean);
}

export async function crearHistoria(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertSession();
  const parsed = parseHistoria(formData);
  if (!parsed.ok) return { error: parsed.error };

  let id = "";
  try {
    id = await insertHistoria(parsed.data);
  } catch (error) {
    return { error: dbErrorMessage(error) };
  }
  redirect(`/pacientes/${id}?creada=1`);
}

export async function guardarFicha(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertSession();
  const id = parsePacienteId(formData);
  if (!id) return { error: "No encontré la ficha." };
  const parsed = parseFicha(formData);
  if (!parsed.ok) return { error: parsed.error };

  try {
    await updateFicha(id, parsed.data.tutor, parsed.data.paciente);
  } catch (error) {
    return { error: dbErrorMessage(error) };
  }
  redirect(`/pacientes/${id}?guardada=1`);
}

export async function registrarAtencion(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertSession();
  const id = parsePacienteId(formData);
  if (!id) return { error: "No encontré la ficha." };
  const parsed = parseConsulta(formData);
  if (!parsed.ok) return { error: parsed.error };

  try {
    await insertConsulta(id, parsed.data);
  } catch (error) {
    return { error: dbErrorMessage(error) };
  }
  redirect(`/pacientes/${id}?atencion=1`);
}

export async function corregirAtencion(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await assertSession();
  const pacienteId = parsePacienteId(formData);
  const consultaId = parseConsultaId(formData);
  if (!pacienteId || !consultaId) return { error: "No encontré la atención." };
  const parsed = parseCorreccion(formData);
  if (!parsed.ok) return { error: parsed.error };

  try {
    await updateConsulta(pacienteId, consultaId, parsed.data, parsed.correccion);
  } catch (error) {
    return { error: dbErrorMessage(error) };
  }
  redirect(`/pacientes/${pacienteId}?corregida=1`);
}

export async function restaurarMuestra(): Promise<void> {
  await assertSession();
  await resetSample();
  redirect("/configuracion?muestra=1");
}

export async function crearTablas(): Promise<void> {
  await assertSession();
  try {
    await applySchema();
  } catch (error) {
    console.error("No se pudieron crear las tablas", error instanceof Error ? error.name : "error");
    redirect("/configuracion?error=1");
  }
  redirect("/configuracion?listo=1");
}

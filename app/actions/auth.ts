"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSessionToken, safeEqual, SESSION_MAX_AGE } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/session";
import type { ActionState } from "@/lib/types";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const expected = process.env.STAFF_PASSWORD ?? "";
  if (!expected) {
    return { error: "Falta STAFF_PASSWORD en el servidor. Cargala en Vercel o en .env.local." };
  }

  const password = String(formData.get("password") ?? "");
  if (!safeEqual(password, expected)) return { error: "La clave no coincide." };

  const jar = await cookies();
  jar.set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  const next = String(formData.get("next") ?? "/");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function logout() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  redirect("/login");
}

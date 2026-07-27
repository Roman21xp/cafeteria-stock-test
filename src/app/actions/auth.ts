"use server";

import { compare } from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSession } from "@/lib/auth/session";

const LoginSchema = z.object({
  password: z.string().min(1, { error: "Ingresá la contraseña" }),
});

export type LoginState = { error?: string } | undefined;

export async function login(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const validatedFields = LoginSchema.safeParse({
    password: formData.get("password"),
  });

  if (!validatedFields.success) {
    return { error: "Ingresá la contraseña" };
  }

  const passwordHash = process.env.APP_PASSWORD_HASH!;
  const isValid = await compare(validatedFields.data.password, passwordHash);

  if (!isValid) {
    return { error: "Contraseña incorrecta" };
  }

  const session = await getSession();
  session.isLoggedIn = true;
  await session.save();

  redirect("/");
}

export async function logout() {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}

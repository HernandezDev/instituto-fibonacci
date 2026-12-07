import type { InferRequestType } from "hono/client";
import { useState } from "react";
import { data, Link } from "react-router";
import { css } from "styled-system/css";
import { grid } from "styled-system/patterns";

import { CampoTexto } from "~/components/Campo";
import { api, controlarAcceso, mensajeDeError } from "~/lib/api";

import type { Route } from "./+types/horarios";
import { DiaDeHorario } from "./components/DiaDeHorario";

export function meta() {
  return [{ title: "Mis horarios — Instituto Fibonacci" }];
}

type CrearRequest = InferRequestType<
  typeof api.profesor.horarios.$post
>["json"];

// Lunes primero, como `dia_semana` (1 = lunes ... 7 = domingo).
const DIAS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

// Su horario semanal, su duración y su zona horaria. La API decide el acceso.
export async function clientLoader() {
  const res = await api.profesor.horarios.$get();
  controlarAcceso(res);
  if (!res.ok) {
    throw data("No se pudo cargar tu horario", { status: res.status });
  }
  return res.json();
}

// Sumar o borrar un bloque. Lo envía cada día (`DiaDeHorario`) con su
// `useFetcher`; después React Router vuelve a correr el loader.
export async function clientAction({ request }: Route.ClientActionArgs) {
  const form = await request.formData();

  if (form.get("intent") === "borrar") {
    const id = String(form.get("id") ?? "");
    const res = await api.profesor.horarios[":id"].$delete({ param: { id } });
    controlarAcceso(res);
    if (!res.ok) return { error: await mensajeDeError(res) };
    return { borrado: id };
  }

  const json: CrearRequest = {
    diaSemana: Number(form.get("diaSemana")),
    horaInicio: String(form.get("horaInicio") ?? ""),
    duracionMinutos: Number(form.get("duracionMinutos")),
  };
  const res = await api.profesor.horarios.$post({ json });
  controlarAcceso(res);
  if (!res.ok) return { error: await mensajeDeError(res) };
  return { creado: await res.json() };
}

export default function MisHorarios({ loaderData }: Route.ComponentProps) {
  const { zonaHoraria, duracionMinutos, horarios } = loaderData;
  // Sin bloques, la duración se elige acá y la usa el primero que se agregue.
  // Con bloques, es la de ellos y no se puede cambiar: todas las clases
  // duran lo mismo (`regla_misma_duracion`).
  const [duracionElegida, setDuracionElegida] = useState("60");
  const duracion = duracionMinutos ?? Number(duracionElegida);

  return (
    <main className={css({ maxW: "960px", mx: "auto", px: "6", py: "16" })}>
      <h1
        className={css({
          fontSize: { base: "2xl", md: "3xl" },
          fontWeight: "bold",
          color: "heading",
        })}
      >
        Mis horarios
      </h1>
      <p className={css({ mt: "2" })}>
        Los bloques que ofrecés cada semana: cada uno es una clase que un
        alumno puede reservar. Borrar un horario no cancela las clases ya
        reservadas.
      </p>

      {zonaHoraria ? (
        <p className={css({ mt: "2", textStyle: "detalle" })}>
          Las horas son de tu zona horaria ({zonaHoraria}).{" "}
          <Link
            to="/profesor/perfil"
            className={css({ textDecoration: "underline" })}
          >
            Cambiala en el Perfil
          </Link>
          .
        </p>
      ) : (
        <p
          role="alert"
          className={css({ mt: "2", color: "danger", fontWeight: "semibold" })}
        >
          No tenés zona horaria: mientras no la elijas, tus horarios no se
          ofrecen.{" "}
          <Link
            to="/profesor/perfil"
            className={css({ textDecoration: "underline" })}
          >
            Elegila en el Perfil
          </Link>
          .
        </p>
      )}

      <div className={css({ mt: "6" })}>
        {duracionMinutos === null ? (
          <CampoTexto
            etiqueta="Duración de tus clases, en minutos (de 15 a 240)"
            type="number"
            inputMode="numeric"
            min={15}
            max={240}
            step={5}
            value={duracionElegida}
            onChange={(e) => setDuracionElegida(e.target.value)}
            className={css({ maxW: "xs" })}
          />
        ) : (
          <p>
            Tus clases duran <strong>{duracionMinutos} minutos</strong>. Para
            cambiar la duración, borrá primero todos tus horarios.
          </p>
        )}
      </div>

      <div
        className={grid({
          mt: "6",
          columns: { base: 1, md: 2, lg: 3 },
          gap: "4",
          alignItems: "start",
        })}
      >
        {DIAS.map((nombre, i) => (
          <DiaDeHorario
            key={nombre}
            nombre={nombre}
            diaSemana={i + 1}
            bloques={horarios.filter((h) => h.diaSemana === i + 1)}
            duracionMinutos={duracion}
          />
        ))}
      </div>
    </main>
  );
}

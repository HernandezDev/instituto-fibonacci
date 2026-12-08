import { css } from "styled-system/css";

import { CalendarWeekGrid, type TurnoDeGrillaSemanal } from "~/components/CalendarWeekGrid";
import { api, controlarAcceso, mensajeDeError } from "~/lib/api";

import type { Route } from "./+types/agenda";

// Agenda del profesor: las clases que le reservaron, en la grilla semanal. Es
// la misma pantalla que la agenda del alumno (`alumno/agenda`), pero cada
// bloque dice la materia y el alumno, y no tiene el botón de reservar.
//
// La API decide quién puede ver esto (permiso `agenda: ["profesor"]`): sin
// sesión responde 401 y sin permiso, 403. Acá solo se elige a qué pantalla ir.

export function meta() {
  return [{ title: "Agenda — Instituto Fibonacci" }]; // título de la pestaña del navegador
}

export async function clientLoader() {
  const res = await api.turnos.agenda.profesor.$get(); // GET /api/turnos/agenda/profesor: los turnos que le reservaron al profesor de la sesión y que todavía no terminaron
  controlarAcceso(res); // sin sesión (401) va a /login; sin permiso (403), a /home
  if (!res.ok) return { error: await mensajeDeError(res) }; // otro error: se muestra en la página, no en la pantalla de error de la ruta

  const turnos: TurnoDeGrillaSemanal[] = (await res.json()).map((turno) => ({
    id: turno.id, // identifica el turno (la grilla lo usa para armar la key de cada bloque)
    inicio: new Date(turno.inicio), // la API manda texto ISO; la grilla necesita un Date
    fin: new Date(turno.fin), // ídem
    titulo: turno.materia.nombre, // lo que dice el bloque: la materia
    subtitulo: turno.alumno.nombre, // para el profesor, el subtítulo es el alumno
  }));
  return { turnos }; // llega al componente como `loaderData`
}

export default function Agenda({ loaderData }: Route.ComponentProps) {
  return (
    <main className={css({ maxW: "960px", mx: "auto", px: "6", py: "16" })}>
      <h1 className={css({ fontSize: { base: "2xl", md: "3xl" }, fontWeight: "bold", color: "heading" })}>Agenda</h1>

      {/* Si el loader devolvió un error, se muestra acá; si no, la agenda. */}
      {loaderData.error !== undefined ? (
        <p role="alert" className={css({ mt: "6", color: "danger" })}>
          {loaderData.error}
        </p>
      ) : (
        <>
          {/* Sin clases reservadas: un texto que explica por qué la grilla está vacía. */}
          {loaderData.turnos.length === 0 && (
            <p className={css({ mt: "6" })}>
              Todavía no tenés clases reservadas. Cuando un alumno reserve, va a aparecer acá.
            </p>
          )}
          {/* La grilla se dibuja siempre, así se ve la semana aunque no haya turnos. */}
          <CalendarWeekGrid turnos={loaderData.turnos} className={css({ mt: "6" })} />
        </>
      )}
    </main>
  );
}

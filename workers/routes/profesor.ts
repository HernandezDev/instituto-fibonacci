import { and, asc, DrizzleQueryError, eq } from "drizzle-orm";
import { Hono } from "hono";

import { materia, profesorMateria, reglaDisponibilidad, user } from "../db";
import { conSesion } from "../sesion";
import { validar } from "../validaciones/campos";
import {
  aMinutos,
  crearMiHorario,
  editarMiMateria,
} from "../validaciones/profesor";
import { idParam } from "../validaciones/turnos";

// El código y la restricción de un error de Postgres (`23514`: `check`;
// `23P01`: exclusion constraint), o `undefined` si no es uno. Drizzle envuelve
// el error de `pg` en `DrizzleQueryError` y lo deja en `cause`.
function errorDePostgres(err: unknown) {
  const pg = err instanceof DrizzleQueryError ? err.cause : err;
  if (typeof pg !== "object" || pg === null || !("code" in pg)) return;
  return {
    code: String(pg.code),
    constraint: "constraint" in pg ? String(pg.constraint) : undefined,
  };
}

// Los errores de las restricciones del horario, en palabras del profesor.
const ERRORES_DE_HORARIO: Record<string, string> = {
  regla_sin_solapamiento: "Se pisa con otro de tus horarios de ese día",
  regla_misma_duracion:
    "Todas tus clases tienen que durar lo mismo. Para cambiar la duración, borrá primero todos tus horarios",
  regla_duracion_valida: "La clase tiene que durar entre 15 minutos y 4 horas",
};

// "HH:MM:SS" de Postgres → "HH:MM".
const hhmm = (hora: string) => hora.slice(0, 5);

// Minutos desde las 00:00 → "HH:MM". 1440 es "24:00", que Postgres acepta
// como `time` (el fin de una clase que termina a la medianoche).
const aHora = (minutos: number) =>
  `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

// Lo del profesor de la sesión (`/api/profesor`): sus materias (las que el
// admin le habilitó, para ofrecerlas o no y ponerles precio) y su horario
// semanal. Siempre filtra por
// el profesor de la sesión: nunca se recibe un `profesorId`.
export const profesor = new Hono<{ Bindings: Env }>()
  // Sus materias habilitadas, por nombre. `enCatalogo` es `materia.activo`: si
  // el instituto la pausó, aparece igual pero no se puede ofrecer.
  .get("/materias", conSesion({ misMaterias: ["listar"] }), async (c) => {
    const filas = await c.var.db
      .select({
        id: materia.id,
        nombre: materia.nombre,
        activa: profesorMateria.activo,
        precioPorBloque: profesorMateria.precioPorBloque,
        enCatalogo: materia.activo,
      })
      .from(profesorMateria)
      .innerJoin(materia, eq(materia.id, profesorMateria.materiaId))
      .where(
        and(
          eq(profesorMateria.profesorId, c.var.usuario.id),
          eq(profesorMateria.habilitado, true),
        ),
      )
      .orderBy(asc(materia.nombre));
    return c.json(filas);
  })
  // Ofrecerla o no y cambiar su precio, en un solo `UPDATE`: así activar y
  // poner el precio pasan juntos el `check` de la base.
  .patch(
    "/materias/:id",
    conSesion({ misMaterias: ["editar"] }),
    validar("param", idParam),
    validar("json", editarMiMateria),
    async (c) => {
      const { id } = c.req.valid("param");
      const cambios = c.req.valid("json");
      const db = c.var.db;
      const deEste = and(
        eq(profesorMateria.profesorId, c.var.usuario.id),
        eq(profesorMateria.materiaId, id),
        eq(profesorMateria.habilitado, true),
      );

      // Que sea suya y esté habilitada (si no, 404, también si es de otro), y
      // que el instituto no la haya pausado si la quiere ofrecer.
      const [actual] = await db
        .select({ enCatalogo: materia.activo })
        .from(profesorMateria)
        .innerJoin(materia, eq(materia.id, profesorMateria.materiaId))
        .where(deEste);
      if (!actual) return c.json({ error: "Materia no encontrada" }, 404);
      if (cambios.activo && !actual.enCatalogo) {
        return c.json(
          { error: "El instituto pausó esta materia: no se puede ofrecer" },
          409,
        );
      }

      try {
        const [fila] = await db
          .update(profesorMateria)
          .set(cambios)
          .where(deEste)
          .returning({
            id: profesorMateria.materiaId,
            activa: profesorMateria.activo,
            precioPorBloque: profesorMateria.precioPorBloque,
          });
        // Entre las dos consultas el admin pudo deshabilitarla.
        if (!fila) return c.json({ error: "Materia no encontrada" }, 404);
        return c.json(fila);
      } catch (err) {
        // `profesor_materia_activa_con_precio`: activa y sin precio.
        if (errorDePostgres(err)?.code === "23514") {
          return c.json(
            { error: "Para ofrecerla, primero poné un precio" },
            400,
          );
        }
        throw err;
      }
    },
  )
  // Su horario semanal, por día y hora, con su duración (la de cualquiera de
  // sus bloques: todos duran lo mismo; `null` sin bloques) y su zona horaria
  // (sin zona no ofrece turnos).
  .get("/horarios", conSesion({ misHorarios: ["listar"] }), async (c) => {
    const db = c.var.db;
    const [filas, [perfil]] = await Promise.all([
      db
        .select({
          id: reglaDisponibilidad.id,
          diaSemana: reglaDisponibilidad.diaSemana,
          horaInicio: reglaDisponibilidad.horaInicio,
          horaFin: reglaDisponibilidad.horaFin,
        })
        .from(reglaDisponibilidad)
        .where(eq(reglaDisponibilidad.profesorId, c.var.usuario.id))
        .orderBy(
          asc(reglaDisponibilidad.diaSemana),
          asc(reglaDisponibilidad.horaInicio),
        ),
      db
        .select({ zonaHoraria: user.zonaHoraria })
        .from(user)
        .where(eq(user.id, c.var.usuario.id)),
    ]);
    const horarios = filas.map((f) => ({
      id: f.id,
      diaSemana: f.diaSemana,
      inicio: hhmm(f.horaInicio),
      fin: hhmm(f.horaFin),
    }));
    const [primero] = horarios;
    return c.json({
      zonaHoraria: perfil?.zonaHoraria ?? null,
      duracionMinutos: primero
        ? aMinutos(primero.fin) - aMinutos(primero.inicio)
        : null,
      horarios,
    });
  })
  // Un bloque nuevo. El fin sale de la hora de inicio y la duración. Que no
  // se pise con otro y que dure lo mismo que los demás lo frena la base.
  .post(
    "/horarios",
    conSesion({ misHorarios: ["editar"] }),
    validar("json", crearMiHorario),
    async (c) => {
      const { diaSemana, horaInicio, duracionMinutos } = c.req.valid("json");
      const horaFin = aHora(aMinutos(horaInicio) + duracionMinutos);
      try {
        const [fila] = await c.var.db
          .insert(reglaDisponibilidad)
          .values({
            profesorId: c.var.usuario.id,
            diaSemana,
            horaInicio,
            horaFin,
          })
          .returning({ id: reglaDisponibilidad.id });
        return c.json(
          { id: fila.id, diaSemana, inicio: horaInicio, fin: horaFin },
          201,
        );
      } catch (err) {
        const pg = errorDePostgres(err);
        const mensaje = pg?.constraint && ERRORES_DE_HORARIO[pg.constraint];
        if (mensaje) {
          return c.json({ error: mensaje }, pg.code === "23P01" ? 409 : 400);
        }
        throw err;
      }
    },
  )
  // Borrar un bloque suyo. Los turnos ya reservados no dependen de la regla:
  // siguen en pie; el horario solo deja de ofrecerse.
  .delete(
    "/horarios/:id",
    conSesion({ misHorarios: ["editar"] }),
    validar("param", idParam),
    async (c) => {
      const { id } = c.req.valid("param");
      const [fila] = await c.var.db
        .delete(reglaDisponibilidad)
        .where(
          and(
            eq(reglaDisponibilidad.id, id),
            eq(reglaDisponibilidad.profesorId, c.var.usuario.id),
          ),
        )
        .returning({ id: reglaDisponibilidad.id });
      if (!fila) return c.json({ error: "Horario no encontrado" }, 404);
      return c.json(fila);
    },
  );

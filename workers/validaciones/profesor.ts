import { z } from "zod";

// Las tablas solo se usan como tipo (`satisfies CamposDe<typeof ...>`).
import type { profesorMateria, reglaDisponibilidad } from "../db";
import type { CamposDe } from "./campos";

// Lo que el profesor puede mandar sobre sus propias materias
// (`/api/profesor/materias`). El profesor sale de la sesión; la materia, del
// parámetro de la ruta.
// Ofrecerla o no (`activo`) y su precio por turno, en pesos enteros. Los dos
// van en el mismo pedido cuando hace falta: la base no deja activar una
// materia sin precio (`profesor_materia_activa_con_precio`), y lo revisa al
// terminar cada sentencia. `int32`: es lo que entra en la columna `integer`.
export const editarMiMateria = z
  .object({
    activo: z.boolean().optional(),
    precioPorBloque: z
      .int32({ error: "El precio tiene que ser un número entero" })
      .positive({ error: "El precio tiene que ser mayor que 0" })
      .optional(),
  } satisfies CamposDe<typeof profesorMateria>)
  .refine((c) => c.activo !== undefined || c.precioPorBloque !== undefined, {
    error: "No hay nada para cambiar",
  });

// Duración de una clase, en minutos: la misma que el `check`
// `regla_duracion_valida` de la base.
export const DURACION_MINIMA = 15;
export const DURACION_MAXIMA = 4 * 60;

// Hora "HH:MM" a minutos desde las 00:00.
export const aMinutos = (hora: string) =>
  Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));

// Un bloque nuevo del horario semanal: el día (1 = lunes ... 7 = domingo), la
// hora de inicio ("HH:MM", sin segundos) y la duración. El fin lo calcula el
// servidor, así siempre coincide con la duración. Que todas las clases duren
// lo mismo y que no se pisen lo frena la base (`regla_misma_duracion` y
// `regla_sin_solapamiento`). `duracionMinutos` no es una columna: va en
// `.extend()`, fuera del `satisfies`.
export const crearMiHorario = z
  .object({
    diaSemana: z.int().min(1).max(7),
    horaInicio: z.iso.time({ precision: -1 }),
  } satisfies CamposDe<typeof reglaDisponibilidad>)
  .extend({
    duracionMinutos: z
      .int()
      .min(DURACION_MINIMA, { error: "La clase tiene que durar al menos 15 minutos" })
      .max(DURACION_MAXIMA, { error: "La clase puede durar hasta 4 horas" }),
  })
  // Las horas son `time`: un bloque no cruza la medianoche. Termina, como
  // mucho, a las 24:00.
  .refine((h) => aMinutos(h.horaInicio) + h.duracionMinutos <= 24 * 60, {
    error: "La clase tiene que terminar antes de la medianoche",
    path: ["duracionMinutos"],
  });

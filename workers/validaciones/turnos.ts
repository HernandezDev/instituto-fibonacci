import { z } from "zod";

// Las tablas solo se usan como tipos (`satisfies CamposDe<typeof turno>`): con
// `import type` este archivo no arrastra Drizzle ni el esquema en ejecución.
import type { profesorMateria, turno } from "../db";
import type { CamposDe } from "./campos";

// Lo que el cliente puede mandar a la API de turnos. Se usan con `zValidator`
// y el cliente recibe el tipo por Hono RPC (Zod no llega al bundle). Lo que
// sale de la sesión (alumnoId, profesorId propio) o lo pone la base (id,
// estado, createdAt) no se acepta del cliente.

// Checkout: los turnos a reservar, de una vez. De cada uno, `terminaEn` sale de
// la regla del profesor y `alumnoId`, de la sesión. La fecha llega como texto
// ISO con zona y la ruta la recibe como Date. `precioEsperado` no es una
// columna de `turno` (por eso va en `.extend()`, fuera del `satisfies`): se
// compara con `profesor_materia.precio_por_bloque` y solo detecta si cambió
// desde que se armó el carrito. El importe real siempre se lee de la base.
export const confirmarCheckout = z.object({
  turnos: z
    .array(
      z
        .object({
          profesorId: z.uuid(),
          materiaId: z.uuid(),
          iniciaEn: z.iso
            .datetime({ offset: true })
            .transform((s) => new Date(s)),
        } satisfies CamposDe<typeof turno>)
        .extend({ precioEsperado: z.int().positive() }),
    )
    .min(1),
}).refine(
  ({ turnos }) =>
    new Set(
      turnos.map(
        ({ profesorId, materiaId, iniciaEn }) =>
          `${profesorId}-${materiaId}-${iniciaEn.toISOString()}`,
      ),
    ).size === turnos.length,
  { error: "No repitas un turno en el checkout" },
);

// Admin: habilitar una materia a un profesor (crea la fila o cambia
// `habilitado`).
export const habilitarMateria = z.object({
  profesorId: z.uuid(),
  materiaId: z.uuid(),
  habilitado: z.boolean(),
} satisfies CamposDe<typeof profesorMateria>);

// Turnos libres: opcionalmente, solo los de una materia.
export const filtroDisponibles = z.object({ materiaId: z.uuid().optional() });

// Parámetro `:id` de las rutas.
export const idParam = z.object({ id: z.uuid() });

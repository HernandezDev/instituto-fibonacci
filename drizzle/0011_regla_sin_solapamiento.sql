-- Migración propia: Drizzle no tiene `exclude()`. Dos reglas del horario
-- semanal de un profesor (`regla_disponibilidad`).
-- `btree_gist` (lo crea la 0003) permite usar `=` y `<>` sobre `uuid`,
-- `smallint` e `interval` dentro de un índice GiST.

-- Todas las clases de un profesor duran lo mismo: no pueden convivir dos
-- reglas suyas con duraciones distintas. Para cambiar la duración hay que
-- borrar primero todas sus reglas.
ALTER TABLE "regla_disponibilidad" ADD CONSTRAINT "regla_misma_duracion"
  EXCLUDE USING gist (
    "profesor_id" WITH =,
    ("hora_fin" - "hora_inicio") WITH <>
  );--> statement-breakpoint

-- Las reglas de un profesor no se pisan en el mismo día. Postgres no tiene un
-- rango de horas del día: se arma sobre una fecha fija cualquiera. `[)`
-- incluye el inicio y excluye el fin, así 10-11 y 11-12 no chocan. También
-- frena las reglas duplicadas.
ALTER TABLE "regla_disponibilidad" ADD CONSTRAINT "regla_sin_solapamiento"
  EXCLUDE USING gist (
    "profesor_id" WITH =,
    "dia_semana" WITH =,
    tsrange('2000-01-01'::date + "hora_inicio", '2000-01-01'::date + "hora_fin", '[)') WITH &&
  );

import { describe, expect, it } from "vitest";

import { crearMiHorario, editarMiMateria } from "./profesor";

const error = (datos: unknown) => {
  const r = editarMiMateria.safeParse(datos);
  return r.success ? undefined : r.error.issues[0].message;
};

describe("editarMiMateria", () => {
  it("acepta activar, desactivar, cambiar el precio o las dos cosas", () => {
    expect(editarMiMateria.parse({ activo: true })).toEqual({ activo: true });
    expect(editarMiMateria.parse({ activo: false })).toEqual({ activo: false });
    expect(editarMiMateria.parse({ precioPorBloque: 8000 })).toEqual({
      precioPorBloque: 8000,
    });
    expect(
      editarMiMateria.parse({ activo: true, precioPorBloque: 8000 }),
    ).toEqual({ activo: true, precioPorBloque: 8000 });
  });

  it("descarta lo que no puede mandar el profesor", () => {
    expect(
      editarMiMateria.parse({ activo: true, habilitado: true, profesorId: "x" }),
    ).toEqual({ activo: true });
  });

  it("rechaza un pedido vacío", () => {
    expect(error({})).toBe("No hay nada para cambiar");
  });

  it("rechaza precios que no son enteros positivos que entren en la columna", () => {
    expect(error({ precioPorBloque: 0 })).toBe(
      "El precio tiene que ser mayor que 0",
    );
    expect(error({ precioPorBloque: -100 })).toBe(
      "El precio tiene que ser mayor que 0",
    );
    expect(error({ precioPorBloque: 99.5 })).toBe(
      "El precio tiene que ser un número entero",
    );
    expect(error({ precioPorBloque: 2 ** 31 })).toBeDefined();
    expect(error({ precioPorBloque: "8000" })).toBeDefined();
  });
});

describe("crearMiHorario", () => {
  const errorDe = (datos: unknown) => {
    const r = crearMiHorario.safeParse(datos);
    return r.success ? undefined : r.error.issues[0].message;
  };
  const valido = { diaSemana: 1, horaInicio: "14:00", duracionMinutos: 60 };

  it("acepta un bloque válido, también uno que termina a la medianoche", () => {
    expect(crearMiHorario.parse(valido)).toEqual(valido);
    expect(
      crearMiHorario.parse({ ...valido, horaInicio: "23:00" }),
    ).toMatchObject({ horaInicio: "23:00" });
  });

  it("descarta lo que no puede mandar el profesor", () => {
    expect(
      crearMiHorario.parse({ ...valido, profesorId: "x", horaFin: "18:00" }),
    ).toEqual(valido);
  });

  it("rechaza duraciones fuera de 15 minutos a 4 horas", () => {
    expect(errorDe({ ...valido, duracionMinutos: 10 })).toBe(
      "La clase tiene que durar al menos 15 minutos",
    );
    expect(errorDe({ ...valido, duracionMinutos: 241 })).toBe(
      "La clase puede durar hasta 4 horas",
    );
    expect(errorDe({ ...valido, duracionMinutos: 45.5 })).toBeDefined();
  });

  it("rechaza un bloque que cruza la medianoche", () => {
    expect(errorDe({ ...valido, horaInicio: "23:30" })).toBe(
      "La clase tiene que terminar antes de la medianoche",
    );
  });

  it("rechaza días y horas inválidos", () => {
    expect(errorDe({ ...valido, diaSemana: 0 })).toBeDefined();
    expect(errorDe({ ...valido, diaSemana: 8 })).toBeDefined();
    expect(errorDe({ ...valido, horaInicio: "14:00:00" })).toBeDefined();
    expect(errorDe({ ...valido, horaInicio: "25:00" })).toBeDefined();
  });
});

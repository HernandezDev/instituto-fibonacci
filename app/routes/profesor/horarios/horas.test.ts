import { describe, expect, it } from "vitest";

import {
  finDelBloque,
  formatearHoraDelDia,
  opcionesDeInicio,
} from "./horas";

const formateador = (hourCycle: "h12" | "h23") =>
  new Intl.DateTimeFormat(new Intl.Locale("es", { region: "AR", hourCycle }), {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });

describe("finDelBloque", () => {
  it("suma la duración", () => {
    expect(finDelBloque("09:00", 60)).toBe("10:00");
    expect(finDelBloque("10:10", 50)).toBe("11:00");
  });

  it("puede terminar a las 24:00, no después", () => {
    expect(finDelBloque("23:00", 60)).toBe("24:00");
    expect(finDelBloque("23:30", 60)).toBeNull();
  });
});

describe("opcionesDeInicio", () => {
  it("cada 15 minutos, hasta la última que entra en el día", () => {
    const opciones = opcionesDeInicio(60);
    expect(opciones[0]).toBe("00:00");
    expect(opciones[1]).toBe("00:15");
    expect(opciones.at(-1)).toBe("23:00");
    expect(opciones).toHaveLength(93);
  });

  it("con 4 horas, la última es las 20:00", () => {
    expect(opcionesDeInicio(240).at(-1)).toBe("20:00");
  });

  it("suma la propuesta fuera de la grilla, en orden", () => {
    const opciones = opcionesDeInicio(50, "10:50");
    expect(opciones).toContain("10:50");
    expect(opciones.indexOf("10:50")).toBe(opciones.indexOf("10:45") + 1);
  });

  it("no suma una propuesta que no entra en el día ni repite una de la grilla", () => {
    expect(opcionesDeInicio(50, "23:20")).not.toContain("23:20");
    expect(opcionesDeInicio(60, "10:00")).toHaveLength(93);
  });
});

describe("formatearHoraDelDia", () => {
  it("24 h", () => {
    expect(formatearHoraDelDia("18:30", formateador("h23"))).toBe("18:30");
  });

  it("12 h", () => {
    expect(formatearHoraDelDia("18:30", formateador("h12"))).toMatch(
      /^6:30\sp\.\s?m\.$/,
    );
  });

  it("24:00 se muestra como las 00:00", () => {
    expect(formatearHoraDelDia("24:00", formateador("h23"))).toBe("00:00");
  });
});

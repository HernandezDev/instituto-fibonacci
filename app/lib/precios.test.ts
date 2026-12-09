import { describe, expect, it } from "vitest";

import { formatearPrecio } from "./precios";

describe("formatearPrecio", () => {
  it("muestra el monto en dólares estadounidenses", () => {
    expect(formatearPrecio(1500)).toBe("US$\u00a01.500");
  });
});

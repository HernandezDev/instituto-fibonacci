import { describe, expect, it } from "vitest";

import { mailsDesactivados } from "./email";

describe("mailsDesactivados", () => {
  it("sin la variable, los mails salen", () => {
    expect(mailsDesactivados({})).toBe(false);
  });

  it("solo \"1\" los desactiva", () => {
    expect(mailsDesactivados({ MAILS_DESACTIVADOS: "1" })).toBe(true);
  });

  it("cualquier otro valor no los desactiva", () => {
    for (const valor of ["", "0", "true", " 1", "si"]) {
      expect(mailsDesactivados({ MAILS_DESACTIVADOS: valor })).toBe(false);
    }
  });
});

export const DESTINO_CONTACTO = "contacto@fibonacci.com.ar";
export const LIMITE_PALABRAS = 400;
export const ENDPOINT_POR_DEFECTO =
  import.meta.env.VITE_FORMSPREE_ENDPOINT || "/api/contacto";

export function normalizarTextoPlano(valor: unknown): string {
  if (typeof valor !== "string") return "";
  return valor.replace(/\u0000/g, "").trim();
}

export function contarPalabras(texto: string): number {
  const limpio = normalizarTextoPlano(texto);
  if (!limpio) return 0;
  return limpio.split(/\s+/).filter(Boolean).length;
}

export function recortarAPalabras(texto: string, maxPalabras: number): string {
  const partes = texto.trim().split(/\s+/).filter(Boolean);
  if (partes.length <= maxPalabras) return texto;
  return partes.slice(0, maxPalabras).join(" ");
}
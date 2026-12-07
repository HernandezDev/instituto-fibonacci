import { type FormEvent, useState } from "react";
import { css, cx } from "styled-system/css";
import { stack, vstack } from "styled-system/patterns";

import { Button } from "~/components/Button";
import { CampoTexto } from "~/components/Campo";
import { MensajeDeError } from "~/components/MensajeDeError";

const DESTINO_CONTACTO = "contacto@fibonacci.com.ar";
const LIMITE_PALABRAS = 400;

export interface DatosContacto {
  nombre: string;
  email: string;
  asunto: string;
  mensaje: string;
}

export interface ContactoFormProps {
  onEnviar?: (datos: DatosContacto) => Promise<void> | void;
  endpoint?: string;
}

function normalizarTextoPlano(valor: unknown): string {
  if (typeof valor !== "string") return "";
  return valor.replace(/\u0000/g, "").trim();
}

function contarPalabras(texto: string): number {
  const limpio = normalizarTextoPlano(texto);
  if (!limpio) return 0;
  return limpio.split(/\s+/).filter(Boolean).length;
}

function recortarAPalabras(texto: string, maxPalabras: number): string {
  const partes = texto.trim().split(/\s+/).filter(Boolean);
  if (partes.length <= maxPalabras) return texto;
  return partes.slice(0, maxPalabras).join(" ");
}

const contenedorForm = css({
  position: "relative",
  zIndex: "10",
  layerStyle: "superficie.elevada",
  rounded: "2xl",
  p: { base: "5", md: "8" },
  maxW: "720px",
  mx: "auto",
});

const grupoTextarea = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
});

const etiquetaTextarea = css({
  textStyle: "detalle",
  color: "heading",
});

const controlTextarea = css({
  w: "full",
  px: "4",
  py: "2.5",
  rounded: "lg",
  borderWidth: "1px",
  borderColor: "border",
  bg: "bg",
  color: "text",
  resize: "vertical",
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "primary",
    outlineOffset: "2px",
  },
  "&[aria-invalid=true]": {
    borderColor: "danger",
  },
});

const contadorEstilo = css({
  textStyle: "detalle",
  fontVariantNumeric: "tabular-nums",
  textAlign: "right",
});

const avisoExito = css({
  mt: "4",
  p: "3",
  rounded: "lg",
  bg: "bg.muted",
  color: "heading",
  textStyle: "detalle",
});

export function ContactoForm({
  onEnviar,
  endpoint = "/api/contacto",
}: ContactoFormProps) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [asunto, setAsunto] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [errorMensaje, setErrorMensaje] = useState<string | undefined>(undefined);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const totalPalabras = contarPalabras(mensaje);
  const excedeLimite = totalPalabras > LIMITE_PALABRAS;

  function manejarCambioMensaje(valor: string) {
    setEnviado(false);
    setError(null);
    setErrorMensaje(undefined);
    const seguro = normalizarTextoPlano(valor);
    if (contarPalabras(seguro) > LIMITE_PALABRAS) {
      setMensaje(recortarAPalabras(seguro, LIMITE_PALABRAS));
    } else {
      setMensaje(valor);
    }
  }

  async function manejarSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    setErrorMensaje(undefined);
    setEnviado(false);

    const payload: DatosContacto = {
      nombre: normalizarTextoPlano(nombre).slice(0, 120),
      email: normalizarTextoPlano(email).slice(0, 180).toLowerCase(),
      asunto: normalizarTextoPlano(asunto).slice(0, 160),
      mensaje: normalizarTextoPlano(mensaje),
    };

    if (!payload.nombre || !payload.email || !payload.mensaje) {
      if (!payload.mensaje) {
        setErrorMensaje("Escribí tu mensaje antes de enviar.");
      }
      setError("Completá tu nombre, correo electrónico y mensaje.");
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
    if (!emailValido) {
      setError("Ingresá un correo electrónico válido.");
      return;
    }

    const palabrasFinales = contarPalabras(payload.mensaje);
    if (palabrasFinales === 0) {
      setErrorMensaje("El mensaje no puede estar vacío.");
      setError("El mensaje no puede estar vacío.");
      return;
    }
    if (palabrasFinales > LIMITE_PALABRAS) {
      const msgLimite = `El mensaje supera el límite de ${LIMITE_PALABRAS} palabras.`;
      setErrorMensaje(msgLimite);
      setError(msgLimite);
      return;
    }

    setEnviando(true);
    try {
      const cuerpoSeguro: Record<string, string> = {
        nombre: String(payload.nombre),
        email: String(payload.email),
        asunto: String(payload.asunto || "Consulta desde la landing"),
        mensaje: String(payload.mensaje),
        destinatario: DESTINO_CONTACTO,
      };

      if (onEnviar) {
        await onEnviar({
          nombre: cuerpoSeguro.nombre,
          email: cuerpoSeguro.email,
          asunto: cuerpoSeguro.asunto,
          mensaje: cuerpoSeguro.mensaje,
        });
      } else {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cuerpoSeguro),
        });
        if (!res.ok) {
          throw new Error("No se pudo enviar el mensaje.");
        }
      }

      setEnviado(true);
      setNombre("");
      setEmail("");
      setAsunto("");
      setMensaje("");
    } catch {
      setError(
        `No pudimos enviar tu consulta ahora. Intentá nuevamente o escribí a ${DESTINO_CONTACTO}.`,
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className={contenedorForm}>
      <h2 className={css({ fontSize: "2xl", fontWeight: "bold", color: "heading" })}>
        Contacto
      </h2>
      <p className={css({ textStyle: "detalle", color: "text", mt: "1", mb: "6" })}>
        Escribinos a <strong>{DESTINO_CONTACTO}</strong> (máximo {LIMITE_PALABRAS} palabras).
      </p>

      <form
        onSubmit={manejarSubmit}
        noValidate
        className={vstack({ gap: "4", alignItems: "stretch" })}
      >
        <div className={stack({ direction: { base: "column", sm: "row" }, gap: "4" })}>
          <CampoTexto
            etiqueta="Nombre"
            id="contacto-nombre"
            name="nombre"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={nombre}
            mensajeInvalido="Ingresá tu nombre."
            onChange={(e) => {
              setEnviado(false);
              setError(null);
              setNombre(e.target.value);
            }}
            placeholder="Tu nombre"
            required
          />

          <CampoTexto
            etiqueta="Correo electrónico"
            id="contacto-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={180}
            value={email}
            mensajeInvalido="Ingresá un correo electrónico válido."
            onChange={(e) => {
              setEnviado(false);
              setError(null);
              setEmail(e.target.value);
            }}
            placeholder="tu@correo.com"
            required
          />
        </div>

        <CampoTexto
          etiqueta="Asunto"
          id="contacto-asunto"
          name="asunto"
          type="text"
          maxLength={160}
          value={asunto}
          onChange={(e) => {
            setEnviado(false);
            setError(null);
            setAsunto(e.target.value);
          }}
          placeholder="Consulta sobre clases, horarios o postulación"
        />

        <div className={grupoTextarea}>
          <label htmlFor="contacto-mensaje" className={etiquetaTextarea}>
            Mensaje
          </label>
          <textarea
            id="contacto-mensaje"
            name="mensaje"
            rows={6}
            value={mensaje}
            aria-invalid={errorMensaje ? true : undefined}
            aria-describedby={errorMensaje ? "contacto-mensaje-error" : undefined}
            onChange={(e) => manejarCambioMensaje(e.target.value)}
            placeholder="Contanos en qué te podemos ayudar..."
            className={controlTextarea}
            required
          />
          {errorMensaje && (
            <MensajeDeError id="contacto-mensaje-error">
              {errorMensaje}
            </MensajeDeError>
          )}
        </div>

        <p
          aria-live="polite"
          className={cx(
            contadorEstilo,
            css({ color: excedeLimite ? "danger" : "text" }),
          )}
        >
          {totalPalabras} / {LIMITE_PALABRAS} palabras
        </p>

        {error && <MensajeDeError>{error}</MensajeDeError>}

        {enviado && (
          <p role="status" className={avisoExito}>
            Mensaje enviado a {DESTINO_CONTACTO}. Te responderemos a la brevedad.
          </p>
        )}

        <div>
          <Button type="submit" disabled={enviando || excedeLimite}>
            {enviando ? "Enviando..." : "Enviar mensaje"}
          </Button>
        </div>
      </form>
    </div>
  );
}
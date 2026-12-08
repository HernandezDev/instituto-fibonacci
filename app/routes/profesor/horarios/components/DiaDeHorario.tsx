import { MinusIcon, PlusIcon } from "@phosphor-icons/react/ssr";
import { useState } from "react";
import { useFetcher } from "react-router";
import { css } from "styled-system/css";
import { hstack, vstack } from "styled-system/patterns";

import { Button } from "~/components/Button";
import { Card, CardTitulo } from "~/components/Card";
import { CampoSelect } from "~/components/Campo";
import { MensajeDeError } from "~/components/MensajeDeError";

import type { clientAction } from "../horarios";
import { finDelBloque, opcionesDeInicio } from "../horas";
import { useHoraDelDia } from "../hooks/use-hora-del-dia";

type Bloque = { id: string; inicio: string; fin: string };

// Botón de ícono de 44 px, como en "Mis materias".
const estiloBoton = css({ display: "inline-flex", minW: "11", minH: "11" });

// Un día del horario: sus bloques, cada uno con su −, y una fila para sumar
// otro con la hora de inicio y +. El fin no se elige: sale de la duración (la
// misma para todas las clases) y se muestra al lado. La hora propuesta para el
// bloque nuevo es el fin del último, así cargar una tarde seguida es tocar +
// varias veces. Las horas se muestran con el formato del Perfil (12 o 24 h):
// por eso la hora de inicio es un selector y no un `<input type="time">`, que
// usa el formato del navegador o del sistema y no se puede cambiar.
export function DiaDeHorario({
  nombre,
  diaSemana,
  bloques,
  duracionMinutos,
}: {
  nombre: string;
  diaSemana: number;
  bloques: Bloque[];
  duracionMinutos: number;
}) {
  return (
    <Card tipo="panel">
      <CardTitulo nivel={2}>{nombre}</CardTitulo>
      {bloques.length === 0 ? (
        <p className={css({ textStyle: "detalle" })}>Sin horarios</p>
      ) : (
        <ul className={vstack({ gap: "0", alignItems: "stretch" })}>
          {bloques.map((b) => (
            <li key={b.id}>
              <FilaBloque nombreDia={nombre} bloque={b} />
            </li>
          ))}
        </ul>
      )}
      <AgregarBloque
        // Una fila nueva por cada cambio de bloques, así la hora propuesta se
        // actualiza después de agregar o borrar.
        key={bloques.map((b) => b.id).join()}
        nombreDia={nombre}
        diaSemana={diaSemana}
        propuesta={bloques.at(-1)?.fin}
        duracionMinutos={duracionMinutos}
      />
    </Card>
  );
}

function FilaBloque({ nombreDia, bloque }: { nombreDia: string; bloque: Bloque }) {
  const fetcher = useFetcher<typeof clientAction>();
  const formatear = useHoraDelDia();
  const borrando = fetcher.state !== "idle";
  const error =
    !borrando && fetcher.data && "error" in fetcher.data
      ? fetcher.data.error
      : undefined;
  const inicio = formatear(bloque.inicio);
  const fin = formatear(bloque.fin);
  const etiqueta = `Borrar ${nombreDia} de ${inicio} a ${fin}`;

  return (
    <fetcher.Form method="post">
      <input type="hidden" name="intent" value="borrar" />
      <input type="hidden" name="id" value={bloque.id} />
      <div className={hstack({ justify: "space-between", gap: "3" })}>
        <span className={css({ fontVariantNumeric: "tabular-nums" })}>
          {inicio} – {fin}
        </span>
        <Button
          type="submit"
          variant="icon"
          aria-label={etiqueta}
          title={etiqueta}
          disabled={borrando}
          className={estiloBoton}
        >
          <MinusIcon size={20} weight="bold" aria-hidden="true" />
        </Button>
      </div>
      {error && <MensajeDeError>{error}</MensajeDeError>}
    </fetcher.Form>
  );
}

function AgregarBloque({
  nombreDia,
  diaSemana,
  propuesta,
  duracionMinutos,
}: {
  nombreDia: string;
  diaSemana: number;
  propuesta: string | undefined;
  duracionMinutos: number;
}) {
  const fetcher = useFetcher<typeof clientAction>();
  const formatear = useHoraDelDia();
  const guardando = fetcher.state !== "idle";
  const error =
    !guardando && fetcher.data && "error" in fetcher.data
      ? fetcher.data.error
      : undefined;
  // Solo horas que terminan a las 24:00 como mucho. Un bloque que termina a
  // las 24:00 no deja lugar para otro ese día: la propuesta no entra.
  const opciones = opcionesDeInicio(duracionMinutos, propuesta);
  const [elegida, setElegida] = useState(propuesta ?? "");
  // Si cambia la duración (sin bloques todavía), la hora elegida puede dejar de
  // entrar: vuelve a "Hora".
  const inicio = opciones.includes(elegida) ? elegida : "";
  const fin = inicio ? finDelBloque(inicio, duracionMinutos) : null;
  const etiqueta = `Agregar un horario el ${nombreDia.toLowerCase()}`;

  return (
    <fetcher.Form method="post" className={css({ mt: "2" })}>
      <input type="hidden" name="intent" value="agregar" />
      <input type="hidden" name="diaSemana" value={diaSemana} />
      <input type="hidden" name="duracionMinutos" value={duracionMinutos} />
      {/* Alineada arriba, como en "Mis materias": si aparece un mensaje
          debajo del campo, la fila crece hacia abajo y el + no se mueve. */}
      <div className={hstack({ gap: "3", alignItems: "start" })}>
        <CampoSelect
          etiqueta={
            <span className={css({ srOnly: true })}>
              Hora de inicio del nuevo horario del {nombreDia.toLowerCase()}
            </span>
          }
          name="horaInicio"
          required
          mensajeInvalido="Elegí la hora de inicio"
          value={inicio}
          onChange={(e) => setElegida(e.target.value)}
          disabled={guardando}
          className={css({ w: "32" })}
        >
          <option value="" disabled>
            Hora
          </option>
          {opciones.map((hora) => (
            <option key={hora} value={hora}>
              {formatear(hora)}
            </option>
          ))}
        </CampoSelect>
        <span
          className={css({
            minH: "11",
            display: "flex",
            alignItems: "center",
            flex: "1",
            textStyle: "detalle",
            fontVariantNumeric: "tabular-nums",
          })}
        >
          {fin ? `a ${formatear(fin)}` : ""}
        </span>
        <Button
          type="submit"
          variant="icon"
          aria-label={etiqueta}
          title={etiqueta}
          disabled={guardando}
          className={estiloBoton}
        >
          <PlusIcon size={20} weight="bold" aria-hidden="true" />
        </Button>
      </div>
      {error && <MensajeDeError className={css({ mt: "1" })}>{error}</MensajeDeError>}
    </fetcher.Form>
  );
}

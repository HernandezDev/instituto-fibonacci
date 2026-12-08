// Horas del horario semanal ("HH:MM", 24 h): no son instantes, son "las 18:00"
// de cualquier día, en la zona del profesor. Se guardan y se mandan así; solo
// al mostrarlas se formatean según el Perfil (12 o 24 h).

const MINUTOS_DEL_DIA = 24 * 60;

// Cada cuánto se ofrece una hora de inicio en el selector.
const PASO_MINUTOS = 15;

// "HH:MM" ↔ minutos desde las 00:00. "24:00" = 1440 (fin de un bloque).
export const aMinutos = (hora: string) =>
  Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
export const aHora = (minutos: number) =>
  `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

// Fin de un bloque que empieza en `inicio`, o `null` si pasaría de las 24:00.
export function finDelBloque(inicio: string, duracionMinutos: number) {
  const fin = aMinutos(inicio) + duracionMinutos;
  return fin <= MINUTOS_DEL_DIA ? aHora(fin) : null;
}

// Las horas de inicio que se pueden elegir: cada 15 minutos, solo las que
// terminan a las 24:00 como mucho. `propuesta` (el fin del último bloque) se
// suma si no está, porque con una duración que no es múltiplo de 15 (50 min)
// cae fuera de la grilla.
export function opcionesDeInicio(duracionMinutos: number, propuesta?: string) {
  const opciones: string[] = [];
  // `m < MINUTOS_DEL_DIA`: con la duración vacía (0) no ofrece las 24:00.
  for (
    let m = 0;
    m < MINUTOS_DEL_DIA && m + duracionMinutos <= MINUTOS_DEL_DIA;
    m += PASO_MINUTOS
  ) {
    opciones.push(aHora(m));
  }
  if (
    propuesta &&
    !opciones.includes(propuesta) &&
    finDelBloque(propuesta, duracionMinutos)
  ) {
    opciones.push(propuesta);
    opciones.sort();
  }
  return opciones;
}

// La hora con el formato del Perfil. `formateador` tiene que estar en UTC
// (ver `useHoraDelDia`): la hora se arma en UTC para que ninguna zona la
// corra. "24:00" se muestra como las 00:00.
export function formatearHoraDelDia(
  hora: string,
  formateador: Intl.DateTimeFormat,
) {
  const minutos = aMinutos(hora) % MINUTOS_DEL_DIA;
  return formateador.format(
    new Date(Date.UTC(2000, 0, 1, Math.floor(minutos / 60), minutos % 60)),
  );
}

import { useMemo } from "react";

import { useLocale } from "~/lib/locale";

import { formatearHoraDelDia } from "../horas";

// Formatea una hora del horario ("HH:MM") con el formato del Perfil (12 o
// 24 h). No usa el `hora` de `useLocale()`, que pasa a la zona del usuario: una
// hora del horario no es un instante. Mismo `locale` (con el `hourCycle` del
// Perfil), pero en UTC, que es como `formatearHoraDelDia` arma la fecha.
export function useHoraDelDia() {
  const { locale } = useLocale();
  return useMemo(() => {
    const formateador = new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    });
    return (hora: string) => formatearHoraDelDia(hora, formateador);
  }, [locale]);
}

import type { ReactNode } from "react";
import { css } from "styled-system/css";

import { Card, CardTitulo } from "./Card";
import { DiagonalDashBackground } from "./DiagonalDashBackground";
import { Logo } from "./Logo";

// Pantallas de acceso (login, registro, código, recuperar la contraseña): una
// barra con el logo, como la de la landing, y una `Card` centrada sobre el
// fondo de guiones, con el título como `h1`.
type Props = { titulo: string; children: ReactNode };

export function PantallaDeAcceso({ titulo, children }: Props) {
  return (
    <>
      <DiagonalDashBackground />
      {/* El fondo es una capa fija con `zIndex: 1` por encima de la página
          (como en la landing): la barra y la card van arriba para que no las
          cruce. */}
      <div
        className={css({
          minH: "100dvh",
          display: "flex",
          flexDirection: "column",
        })}
      >
        {/* Mismo fondo, borde y márgenes que la barra de la landing, así el
            logo no cambia de lugar al pasar de una pantalla a la otra. No es
            `fixed`: va en el flujo y la card no puede quedar debajo. */}
        <header
          className={css({
            position: "relative",
            zIndex: "2",
            bg: "bg/90",
            backdropFilter: "blur(24px)",
            borderBottomWidth: "1px",
            borderColor: "border",
          })}
        >
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              px: { base: "6", md: "16" },
              py: "4",
              maxW: "1280px",
              mx: "auto",
            })}
          >
            {/* El alto de lo que acompaña al logo en la landing (el botón del
                menú en el celular, "Reservar clase" desde `md`), para que las
                dos barras midan lo mismo. */}
            <div
              className={css({
                display: "flex",
                alignItems: "center",
                minH: { base: "10", md: "11" },
              })}
            >
              <Logo />
            </div>
          </div>
        </header>
        <main
          className={css({
            position: "relative",
            zIndex: "2",
            flex: "1",
            display: "grid",
            placeItems: "center",
            px: "4",
            py: "12",
          })}
        >
          <Card tipo="panel" className={css({ w: "full", maxW: "sm", p: "8" })}>
            <CardTitulo
              nivel={1}
              className={css({ fontSize: "2xl", fontWeight: "bold" })}
            >
              {titulo}
            </CardTitulo>
            {children}
          </Card>
        </main>
      </div>
    </>
  );
}

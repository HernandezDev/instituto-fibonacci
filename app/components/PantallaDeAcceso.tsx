import type { ReactNode } from "react";
import { css } from "styled-system/css";
import { Card, CardTitulo } from "./Card";
import { DiagonalDashBackground } from "./DiagonalDashBackground";
import { Logo } from "./Logo";

type Props = { titulo: string; children: ReactNode };

export function PantallaDeAcceso({ titulo, children }: Props) {
  return (
    <>
      <DiagonalDashBackground />
        <header
          className={css({
            position: "absolute",
            top: "0",
            left: "0",
            right: "0",
            zIndex: "3",
            display: "flex",
            justifyContent: "center",
            px: "6",
            py: "4",
          })}
        >
          <Logo />
        </header>
      <main
        className={css({
          position: "relative",
          zIndex: "2",
          minH: "100dvh",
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
    </>
  );
}
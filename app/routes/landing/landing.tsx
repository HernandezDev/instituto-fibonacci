import { css } from "styled-system/css";

import { DiagonalDashBackground } from "~/components/DiagonalDashBackground";
import { seo } from "~/lib/seo";
import { ComoFuncionaCarrusel } from "./components/ComoFuncionaCarrusel";
import { Header } from "./components/LandingHeader";
import { ContactoForm } from "./components/ContactoForm";

export function meta() {
  return seo({
    title: "Instituto Fibonacci — Clases particulares de matemática online",
    description:
      "Clases particulares de matemática online. Reservá tu turno en el Instituto Fibonacci.",
    url: "https://fibonacci.com.ar",
    image: "https://fibonacci.com.ar/og-image.png",
  });
}

export default function Landing() {
  return (
    <>
      <DiagonalDashBackground />
      <Header />
      <main className={css({ pt: "24", pb: "16", px: { base: "4", md: "8" } })}>
        <section id="inicio" className={css({ maxW: "960px", mx: "auto", mb: "12" })}>
          <h1 className={css({ fontSize: { base: "3xl", md: "4xl" }, fontWeight: "bold", color: "heading" })}>
            Clases particulares online, a tu ritmo
          </h1>
          <p className={css({ mt: "3", fontSize: "lg", color: "text" })}>
            Conectamos estudiantes y profesores para coordinar clases y agendas en un solo lugar.
          </p>
        </section>

        <section id="como-funciona" aria-labelledby="titulo-como-funciona">
          <h2 id="titulo-como-funciona" className={css({ srOnly: true })}>
            Cómo funciona
          </h2>
          <ComoFuncionaCarrusel />
        </section>

        <section id="contacto" className={css({ mt: "16" })}>
          <ContactoForm />
        </section>
      </main>
    </>
  );
}
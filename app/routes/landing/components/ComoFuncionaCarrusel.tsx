import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { css, cva } from "styled-system/css";
import { hstack } from "styled-system/patterns";

export interface SlideComoFunciona {
  id: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
  imagenSrc: string;
  imagenAlt: string;
}

const SLIDES: SlideComoFunciona[] = [
  {
    id: "que-hacemos",
    etiqueta: "Cómo funciona · 01",
    titulo: "¿Qué hacemos?",
    descripcion:
      "Conectamos profesores y estudiantes para que puedan coordinar sus clases particulares estés donde estés.",
    imagenSrc:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80",
    imagenAlt: "Clase y trabajo colaborativo entre estudiantes y docente",
  },
{
    id: "estudiantes",
    etiqueta: "Cómo funciona · 02",
    titulo: "Para estudiantes",
    descripcion:
      "Si sos estudiante, te registras, buscas tu curso, reservas la clase y abonas.",
    imagenSrc:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1400&q=80",
    imagenAlt: "Estudiantes en un campus universitario",
  },
  {
    id: "profesores",
    etiqueta: "Cómo funciona · 03",
    titulo: "Para profesores",
    descripcion:
      "Si sos profesor, te registras, validas tus aptitudes, indicas tus horarios y manejas tu agenda por la página.",
    imagenSrc:
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=80",
    imagenAlt: "Profesor explicando durante una clase",
  },
];

const INTERVALO_MS = 5500;

const marcoCarrusel = css({
  position: "relative",
  zIndex: "10",
  layerStyle: "superficie.elevada",
  rounded: "2xl",
  overflow: "hidden",
  maxW: "960px",
  mx: "auto",
});

const pistaSlides = cva({
  base: {
    display: "flex",
    w: "300%",
    transitionProperty: "transform",
    transitionDuration: "500ms",
    transitionTimingFunction: "ease-out",
  },
  variants: {
    indice: {
      0: { transform: "translateX(0%)" },
      1: { transform: "translateX(-33.333333%)" },
      2: { transform: "translateX(-66.666667%)" },
    },
  },
  defaultVariants: { indice: 0 },
});

const slideItem = css({
  w: "33.333333%",
  flexShrink: "0",
  display: "flex",
  flexDirection: "column",
});

const areaImagen = css({
  position: "relative",
  w: "full",
  aspectRatio: { base: "4 / 3", md: "16 / 9" },
  maxH: { md: "440px" },
  bg: "bg.muted",
  overflow: "hidden",
});

const fotoSlide = css({
  w: "full",
  h: "full",
  objectFit: "cover",
  display: "block",
});

const botonFlecha = css({
  position: "absolute",
  top: "50%",
  transform: "translateY(-50%)",
  w: "10",
  h: "10",
  rounded: "full",
  bg: "bg/90",
  color: "heading",
  borderWidth: "1px",
  borderColor: "border",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  boxShadow: "sm",
  transitionProperty: "background-color, transform",
  transitionDuration: "150ms",
  _hover: { bg: "white" },
});

const franjaInferior = css({
  px: { base: "5", md: "8" },
  py: { base: "4", md: "5" },
  borderTopWidth: "1px",
  borderColor: "border",
  bg: "white",
  display: "flex",
  flexDirection: "column",
  gap: "3",
});

const cabeceraSlide = css({
  display: "flex",
  flexDirection: { base: "column", sm: "row" },
  sm: { alignItems: "baseline", justifyContent: "space-between", gap: "4" },
});

const etiquetaEstilo = css({
  textStyle: "detalle",
  fontWeight: "semibold",
  color: "secondary",
});

const pieControles = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  pt: "1",
});

const indicador = cva({
  base: {
    h: "2.5",
    rounded: "full",
    border: "none",
    cursor: "pointer",
    transitionProperty: "width, background-color",
    transitionDuration: "250ms",
  },
  variants: {
    activo: {
      true: { w: "8", bg: "secondary" },
      false: { w: "2.5", bg: "bg.muted", _hover: { bg: "text" } },
    },
  },
  defaultVariants: { activo: false },
});

interface ComoFuncionaCarruselProps {
  slides?: SlideComoFunciona[];
  intervaloMs?: number;
}

export function ComoFuncionaCarrusel({
  slides = SLIDES,
  intervaloMs = INTERVALO_MS,
}: ComoFuncionaCarruselProps) {
  const [activo, setActivo] = useState(0);
  const [pausado, setPausado] = useState(false);

  const total = slides.length;

  useEffect(() => {
    if (pausado || total <= 1) return;
    const timer = window.setInterval(() => {
      setActivo((actual) => (actual + 1) % total);
    }, intervaloMs);
    return () => window.clearInterval(timer);
  }, [pausado, total, intervaloMs]);

  function irA(indice: number) {
    setActivo(((indice % total) + total) % total);
  }

  function anterior() {
    irA(activo - 1);
  }

  function siguiente() {
    irA(activo + 1);
  }

  const slideActual = slides[activo] ?? slides[0];

  return (
    <div
      className={marcoCarrusel}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Cómo funciona Instituto Fibonacci"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocusCapture={() => setPausado(true)}
      onBlurCapture={() => setPausado(false)}
    >
      <div className={areaImagen}>
        <div className={pistaSlides({ indice: activo as 0 | 1 | 2 })}>
          {slides.map((slide) => (
            <div key={slide.id} className={slideItem}>
              <div className={areaImagen}>
                <img
                  src={slide.imagenSrc}
                  alt={slide.imagenAlt}
                  className={fotoSlide}
                  loading="lazy"
                />
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={anterior}
          aria-label="Diapositiva anterior"
          className={`${botonFlecha} ${css({ left: "3" })}`}
        >
          <CaretLeftIcon size={20} weight="bold" />
        </button>

        <button
          type="button"
          onClick={siguiente}
          aria-label="Siguiente diapositiva"
          className={`${botonFlecha} ${css({ right: "3" })}`}
        >
          <CaretRightIcon size={20} weight="bold" />
        </button>
      </div>

      <div className={franjaInferior} aria-live="polite">
        <div className={cabeceraSlide}>
          <h3 className={css({ textStyle: "titulo", color: "heading" })}>
            {slideActual.titulo}
          </h3>
          <span className={etiquetaEstilo}>{slideActual.etiqueta}</span>
        </div>

        <p className={css({ textStyle: "detalle", color: "text" })}>
          {slideActual.descripcion}
        </p>

        <div className={pieControles}>
          <div className={hstack({ gap: "2" })} role="tablist" aria-label="Seleccionar paso">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={activo === idx}
                aria-label={`Ir a ${slide.titulo}`}
                onClick={() => irA(idx)}
                className={indicador({ activo: activo === idx })}
              />
            ))}
          </div>

          <span className={css({ textStyle: "detalle", fontVariantNumeric: "tabular-nums" })}>
            {activo + 1} / {total}
          </span>
        </div>
      </div>
    </div>
  );
}
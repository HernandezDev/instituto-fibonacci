import { css } from "styled-system/css";

export const contenedorForm = css({
  position: "relative",
  zIndex: "10",
  layerStyle: "superficie.elevada",
  rounded: "2xl",
  p: { base: "5", md: "8" },
  w: "full",
  maxW: "full",
});

export const grupoTextarea = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
});

export const etiquetaTextarea = css({
  textStyle: "detalle",
  color: "heading",
});

export const controlTextarea = css({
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

export const contadorEstilo = css({
  textStyle: "detalle",
  fontVariantNumeric: "tabular-nums",
  textAlign: "right",
});

export const avisoExito = css({
  mt: "4",
  p: "3",
  rounded: "lg",
  bg: "bg.muted",
  color: "heading",
  textStyle: "detalle",
});
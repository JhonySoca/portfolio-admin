// Ícono de la pestaña del panel: "JS" en blanco sobre negro, como la barra lateral.
// (Reemplaza al ícono por defecto de Next.js.)
import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 16,
          background: "#0d0d10",
          color: "white",
          fontSize: 30,
          fontWeight: 700,
          letterSpacing: -1,
        }}
      >
        JS
      </div>
    ),
    size,
  );
}

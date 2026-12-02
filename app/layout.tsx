import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JSD Admin",
    template: "%s | JSD Admin",
  },
  description: "Panel de control del portfolio de Jhony Soca Diaz",
  // El panel no debe aparecer en buscadores
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      {/* suppressHydrationWarning: algunas extensiones del navegador (ej. ColorZilla)
          añaden atributos al <body> antes de que cargue React. Esto evita ese aviso
          falso; solo afecta al <body>, no oculta errores reales de tus componentes. */}
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}

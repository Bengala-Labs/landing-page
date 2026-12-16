import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans, Source_Serif_4, Space_Grotesk } from "next/font/google";

const bricolage = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  preload: false,
});

const inter = Inter({ variable: "--font-txt", subsets: ["latin"], display: "swap" });
const spaceGrotesk = Space_Grotesk({ variable: "--font-head", subsets: ["latin"], display: "swap" });
const sourceSerif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"], style: ["normal", "italic"], display: "swap", preload: false });

const title = "Bengala \\ La IA para equipos de ventas";
const description =
  "Bengala es un agente de voz con IA que llama y califica a miles de leads en minutos, para que tu equipo se dedique a cerrar ventas.";

export const metadata: Metadata = {
  metadataBase: new URL("https://bengala.ai"),
  title: { default: title, template: "%s \\ Bengala" },
  description,
  keywords: [
    "Bengala",
    "agentes de voz con IA",
    "calificación de leads",
    "bancos",
    "aseguradoras",
    "telemercadeo",
    "llamadas salientes",
    "encuestas telefónicas",
    "call center República Dominicana",
    "NPS por teléfono",
    "cobranza preventiva",
  ],
  authors: [{ name: "Bengala Labs SRL", url: "https://bengala.ai" }],
  creator: "Bengala Labs SRL",
  publisher: "Bengala Labs SRL",
  category: "technology",
  openGraph: {
    type: "website",
    locale: "es_DO",
    url: "https://bengala.ai",
    siteName: "Bengala",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: "@bengala_ai",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  other: { "format-detection": "telephone=no" },
};

export const viewport: Viewport = {
  themeColor: "#14112A",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-DO" suppressHydrationWarning className={[bricolage, jetbrainsMono, inter, spaceGrotesk, sourceSerif].map((f) => f.variable).join(" ")}>
      <body>{children}</body>
    </html>
  );
}

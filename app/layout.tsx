import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  const description = "Repositório digital dos sinos, dos toques e das memórias de Ouro Preto e Mariana.";

  return {
    metadataBase: base,
    title: "Memória Sineira | Ouro Preto e Mariana",
    description,
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: {
      title: "Memória Sineira",
      description,
      locale: "pt_BR",
      type: "website",
      images: [{ url: new URL("/og.png", base).toString(), width: 1748, height: 914, alt: "Memória Sineira — Ouro Preto e Mariana" }],
    },
    twitter: { card: "summary_large_image", title: "Memória Sineira", description, images: [new URL("/og.png", base).toString()] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}

import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "BaixaKids — Livrinhos Personalizados de Colorir",
  description: "Crie um livrinho único para seu filho! Escolha os desenhos, personalize com o nome dele e receba impresso em casa.",
  keywords: "livrinho colorir, livro infantil personalizado, desenho para colorir",
  openGraph: {
    title: "BaixaKids — Livrinhos Personalizados de Colorir",
    description: "Crie um livrinho único para seu filho em poucos minutos.",
    type: "website",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  )
}

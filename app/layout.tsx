import type { Metadata } from 'next'
import { Syne, DM_Sans } from 'next/font/google'
import './globals.css'

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['700', '800'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['400', '500', '600'],
})

export const metadata: Metadata = {
  title: 'MeterRead — Leitura Inteligente de Medidores',
  description: 'Monitore seu consumo de água e gás com inteligência artificial',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
     <html lang="pt-BR" className={`${syne.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <body className="font-body bg-slate-950 text-white antialiased">
        {children}
      </body>
    </html>
  )
}

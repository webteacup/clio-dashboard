import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Clio Integration POC',
  description: 'Clio OAuth integration with Next.js',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}

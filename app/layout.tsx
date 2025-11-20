import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'بازی سه بعدی',
  description: 'بازی تحت وب با React و Three.js',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  )
}

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { NOVATEC_INFO } from '@/lib/utils';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://novatec-taller.vercel.app'),
  title: `${NOVATEC_INFO.name} | Reparación de Celulares, Cómputo y Controles en Unión Hidalgo`,
  description:
    'Taller de reparación de celulares, computadoras, controles de consola, soldadura con cautín y mantenimiento preventivo y correctivo en Unión Hidalgo, Ocozocoautla de Espinosa. Revisión sin costo.',
  openGraph: {
    title: `${NOVATEC_INFO.name} · Servicio Técnico Electrónico`,
    description:
      'Reparación de celulares, PC, controles y soldadura con cautín en Unión Hidalgo, Ocozocoautla. Consulta el estado de tu folio en línea.',
    url: 'https://novatec-taller.vercel.app',
    siteName: NOVATEC_INFO.name,
    type: 'website',
    locale: 'es_MX',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body suppressHydrationWarning className={`${inter.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}
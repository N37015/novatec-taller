export const NOVATEC_INFO = {
  name: 'Nova Tec',
  tagline: 'Taller de reparación de equipo de cómputo, videojuegos y telefonía.',
  address: 'Primera Poniente, Unión Hidalgo, 29140 Ocozocoautla de Espinosa, Chis.',
  phoneDisplay: '961 296 2704',
  whatsappNumber: '529618570315',
  socials: {
    facebook: 'https://www.facebook.com',
    youtube: 'https://www.youtube.com',
    googleMaps:
      'https://www.google.com/maps/search/?api=1&query=Nova+Tec+Primera+Poniente+Union+Hidalgo+29140+Ocozocoautla+de+Espinosa+Chis',
  },
  schedule: [
    { days: 'Lunes a Viernes', hours: '10:00 a.m. – 3:00 p.m. y 5:00 p.m. – 8:00 p.m.' },
    { days: 'Sábado', hours: '10:00 a.m. – 3:00 p.m.' },
    { days: 'Domingo', hours: 'Cerrado' },
  ],
  policies: [
    'Revisión y diagnóstico sin costo.',
    'Garantía de funcionamiento: cualquier error o detalle debe reportarse el mismo día de entrega.',
  ],
} as const;

export function formatMXN(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(amount);
}

// Abre directo la app de WhatsApp (Android, iOS y WhatsApp Desktop) sin página intermedia
export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `whatsapp://send?phone=${NOVATEC_INFO.whatsappNumber}&text=${encoded}`;
}
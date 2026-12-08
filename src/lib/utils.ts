export const NOVATEC_INFO = {
  name: 'Nova Tec',
  tagline: 'Taller de reparación de equipo de cómputo, videojuegos y telefonía.',
  address: 'Primera Poniente, Unión Hidalgo, 29140 Ocozocoautla de Espinosa, Chis.',
  phoneDisplay: '961 296 2704',
  whatsappNumber: '529612962704',
  socials: {
    facebook: 'https://www.facebook.com/angelo.gruft',
    youtube: 'https://www.youtube.com/@novatech2684/featured',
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

// Enlace para que el cliente escriba al taller
export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `whatsapp://send?phone=${NOVATEC_INFO.whatsappNumber}&text=${encoded}`;
}

// Limpia el número del cliente y agrega 52 si tiene 10 dígitos
export function normalizeMexicoPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `52${digits}`;
  if (digits.length === 13 && digits.startsWith('521')) {
    return `52${digits.slice(3)}`;
  }
  return digits;
}

// Enlace directo de WhatsApp hacia el número del cliente
export function buildCustomerWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = normalizeMexicoPhone(phone);
  const encoded = encodeURIComponent(message);
  return `whatsapp://send?phone=${cleanPhone}&text=${encoded}`;
}

// Mensaje automático de comprobante con folio y enlace de rastreo
export function buildOrderReceiptMessage(params: {
  folio: string;
  customerName: string;
  deviceModel: string;
  technicalNote: string;
  totalAmount: number;
  siteUrl: string;
}): string {
  const totalText =
    params.totalAmount > 0 ? formatMXN(params.totalAmount) : 'Revisión sin costo / Por confirmar';

  return (
    `Hola *${params.customerName}*, tu equipo fue registrado en *${NOVATEC_INFO.name}*:\n` +
    `• *Folio:* ${params.folio}\n` +
    `• *Equipo:* ${params.deviceModel}\n` +
    `• *Observación:* ${params.technicalNote}\n` +
    `• *Total:* ${totalText}\n\n` +
    `Consulta el estado de tu reparación aquí:\n` +
    `${params.siteUrl}/#rastrear`
  );
}
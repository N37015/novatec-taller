import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { buildWhatsAppUrl } from '@/lib/utils';

interface WhatsAppButtonProps {
  message: string;
  children: React.ReactNode;
  variant?: 'whatsapp' | 'secondary';
  className?: string;
  iconClassName?: string;
}

export function WhatsAppButton({
  message,
  children,
  variant = 'whatsapp',
  className = 'px-4 py-2.5 text-sm',
  iconClassName = 'h-4 w-4',
}: WhatsAppButtonProps) {
  const baseClass =
    variant === 'whatsapp' ? 'nt-btn-whatsapp' : 'nt-btn-secondary';

  return (
    <a
      href={buildWhatsAppUrl(message)}
      className={`${baseClass} ${className}`}
    >
      <WhatsAppIcon
        className={iconClassName}
        style={variant === 'secondary' ? { color: 'var(--nt-whatsapp)' } : undefined}
      />
      <span>{children}</span>
    </a>
  );
}
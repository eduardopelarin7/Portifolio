import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface CopyEmailButtonProps {
  email: string;
  onCopied?: () => void;
  variant?: 'primary' | 'secondary';
  className?: string;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      document.body.removeChild(textarea);
      return false;
    }
  }

  return false;
}

export function CopyEmailButton({
  email,
  onCopied,
  variant = 'secondary',
  className = '',
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(email);
    if (!ok) {
      return;
    }
    setCopied(true);
    onCopied?.();

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2600);
  };

  const baseStyles =
    'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-150 cursor-pointer active:scale-[0.98]';

  const variantStyles =
    variant === 'primary'
      ? 'bg-[var(--accent)] text-white shadow-sm hover:brightness-110'
      : 'border border-[var(--border-hairline)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent-hover)] hover:text-[var(--accent-text)]';

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={
          copied ? 'E-mail copiado para a área de transferência' : `Copiar e-mail ${email}`
        }
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>E-mail copiado!</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Copiar e-mail</span>
          </>
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? `E-mail ${email} copiado para a área de transferência.` : ''}
      </span>
    </span>
  );
}

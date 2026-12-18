import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const Badge = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn('inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs font-medium', className)}
    {...props}
  />
);

export const Skeleton = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('animate-pulse rounded-md bg-muted', className)} {...props} />
);

export function EmptyState({ icon, title, description, action }: { icon?: React.ReactNode; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-6 py-12 text-center">
      {icon && <div className="mb-1 text-muted-foreground">{icon}</div>}
      <p className="font-medium">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--expense)]/40 px-6 py-10 text-center">
      <p className="font-medium text-[var(--expense)]">Algo deu errado</p>
      <p className="text-sm text-muted-foreground">Não foi possível carregar os dados.</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted/60">
          Tentar novamente
        </button>
      )}
    </div>
  );
}

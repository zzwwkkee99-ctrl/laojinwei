import React from 'react';
import { AlertCircle, CheckCircle2, Inbox } from 'lucide-react';

export function InlineAlert({
  type,
  text,
  onDismiss,
}: {
  type: 'ok' | 'err';
  text: string;
  onDismiss?: () => void;
}) {
  const isOk = type === 'ok';
  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 text-xs px-3.5 py-2.5 rounded-xl border ${
        isOk
          ? 'bg-[#EAF2EE] border-[#25604D]/25 text-[#162B25]'
          : 'bg-[#FAEEEC] border-[#A83B2E]/25 text-[#8F2E23]'
      }`}
    >
      {isOk ? (
        <CheckCircle2 className="w-4 h-4 text-[#25604D] shrink-0 mt-0.5" />
      ) : (
        <AlertCircle className="w-4 h-4 text-[#A83B2E] shrink-0 mt-0.5" />
      )}
      <span className="flex-1 leading-relaxed">{text}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-[11px] opacity-70 hover:opacity-100 shrink-0"
        >
          关闭
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bg-white border border-[#E3E6E2] rounded-xl px-6 py-10 text-center flex flex-col items-center justify-center gap-2">
      <div className="w-10 h-10 rounded-full bg-[#F5F6F4] text-[#56655F] flex items-center justify-center">
        <Inbox className="w-5 h-5" />
      </div>
      <div className="text-sm font-semibold text-[#162B25]">{title}</div>
      {description && <p className="text-xs text-[#56655F] max-w-xs leading-relaxed">{description}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 px-4 py-2 rounded-lg bg-[#162B25] text-[#F8F6F1] text-xs font-medium hover:bg-[#25604D] press-tactile"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="bg-white border border-[#E3E6E2] rounded-xl overflow-hidden">
      <div className="h-10 bg-[#F5F6F4] border-b border-[#E3E6E2] px-4 flex items-center gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-3 rounded skeleton-shimmer flex-1 max-w-[120px]" />
        ))}
      </div>
      <div className="divide-y divide-[#E3E6E2]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="h-12 px-4 flex items-center gap-4">
            {Array.from({ length: cols }).map((__, c) => (
              <div
                key={c}
                className={`h-3 rounded skeleton-shimmer ${c === 0 ? 'w-36' : 'flex-1 max-w-[110px]'}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="card-boutique rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-28 rounded skeleton-shimmer" />
            <div className="h-3.5 w-16 rounded skeleton-shimmer" />
          </div>
          <div className="h-3 w-4/5 rounded skeleton-shimmer" />
          <div className="h-3 w-3/5 rounded skeleton-shimmer" />
        </div>
      ))}
    </div>
  );
}

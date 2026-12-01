import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface VerificationBadgeProps {
  status: string;
  label?: string;
}

export const VerifiedBlueTick: React.FC<{ title?: string }> = ({ title = 'Verified Official Profile' }) => (
  <span
    className="inline-flex items-center justify-center shrink-0"
    title={title}
    aria-label={title}
  >
    <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#1D9BF0]" fill="currentColor" aria-hidden="true">
      <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z" />
    </svg>
  </span>
);

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ status, label }) => {
  const isVerified = status === 'verified';
  if (isVerified) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
        <CheckCircle2 className="w-3 h-3 text-[#1D9BF0]" />
        <span>{label || 'Verified Official Record'}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-200">
      <AlertCircle className="w-3 h-3 text-amber-600" />
      <span>{label || 'Pending Official Confirmation'}</span>
    </span>
  );
};

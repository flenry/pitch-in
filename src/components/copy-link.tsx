'use client';

import { useState } from 'react';
import { Row } from '@/factory/ui/group';

/** A link as a list row: what it is, the whole address as plain wrapping text, and a 44px Copy action. */
export function CopyLink({ label, url }: { label: string; url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Row trailing={
      <button type="button" aria-label={`Copy ${label.toLowerCase()}`}
        className="min-h-11 rounded-full px-2 text-[15px] font-bold text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-outline"
        onClick={async () => { await navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    }>
      <p className="text-[15px]">{label}</p>
      <p data-link={label} className="text-[13px] break-all text-muted-foreground select-all">{url}</p>
    </Row>
  );
}

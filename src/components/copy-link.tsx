'use client';

import { useState } from 'react';
import { Row } from '@/factory/ui/group';

/** A link as a list row: what it is, the address, and a Copy action. */
export function CopyLink({ label, url }: { label: string; url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Row trailing={
      <button type="button" className="min-h-11 px-2 text-[15px] font-bold text-link hover:underline underline-offset-4"
        onClick={async () => { await navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    }>
      <p className="text-[15px]">{label}</p>
      <input readOnly value={url} aria-label={label} onFocus={(e) => e.currentTarget.select()}
        className="w-full truncate bg-transparent text-[13px] text-muted-foreground outline-none" />
    </Row>
  );
}

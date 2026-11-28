'use client';

import { useState } from 'react';
import { buttonVariants } from '@/factory/ui/button';

export function CopyLink({ label, url, hint }: { label: string; url: string; hint: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex gap-2">
        <input readOnly value={url} aria-label={label} onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 rounded-md border border-border bg-accent px-3 py-2 font-mono text-sm text-foreground" />
        <button type="button" className={buttonVariants({ variant: 'outline' })}
          onClick={async () => { await navigator.clipboard?.writeText(url); setCopied(true); }}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className="text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

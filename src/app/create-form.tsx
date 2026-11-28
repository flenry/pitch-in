'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/factory/ui/button';
import { cn } from '@/factory/ui/cn';
import { Notice } from '@/components/notice';
import { createSheetAction, type CreateState } from './actions';

const field = 'w-full rounded-md border border-border bg-accent px-3 py-2 text-foreground placeholder:text-muted-foreground/70';
const starter = [{ label: 'Bake stall', capacity: 2 }, { label: 'Tidy up', capacity: 1 }];

export function CreateForm() {
  const [state, action, pending] = useActionState<CreateState, FormData>(createSheetAction, { errors: [] });
  const [rows, setRows] = useState(starter.map((s, key) => ({ ...s, key })));
  const [nextKey, setNextKey] = useState(starter.length);

  return (
    <form action={action} className="space-y-6">
      {state.errors.length > 0 && <Notice tone="error">{state.errors.join(' ')}</Notice>}
      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium">What is it for?</label>
        <input id="title" name="title" required maxLength={80} placeholder="Spring fair helpers" className={field} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <label htmlFor="eventDate" className="text-sm font-medium">Date</label>
          <input id="eventDate" name="eventDate" type="date" required className={field} />
        </div>
        <div className="space-y-2">
          <label htmlFor="eventTime" className="text-sm font-medium">Time <span className="font-normal text-muted-foreground">(optional)</span></label>
          <input id="eventTime" name="eventTime" type="time" className={field} />
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="place" className="text-sm font-medium">Where <span className="font-normal text-muted-foreground">(optional)</span></label>
        <input id="place" name="place" maxLength={80} placeholder="School hall" className={field} />
      </div>
      <div className="space-y-2">
        <label htmlFor="note" className="text-sm font-medium">Note for helpers <span className="font-normal text-muted-foreground">(optional)</span></label>
        <textarea id="note" name="note" maxLength={500} rows={2} placeholder="Please bring cakes in a labelled tin." className={field} />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Slots and places</legend>
        {rows.map((row, i) => (
          <div key={row.key} className="flex items-center gap-2">
            <input name="slotLabel" aria-label={`Slot ${i + 1} name`} defaultValue={row.label} maxLength={60} placeholder="e.g. Raffle table" className={cn(field, 'min-w-0 flex-1')} />
            <input name="slotCapacity" aria-label={`Slot ${i + 1} places`} type="number" min={1} max={50} defaultValue={row.capacity} className={cn(field, 'w-20 shrink-0 tabular-nums')} />
            <button type="button" aria-label={`Remove slot ${i + 1}`} disabled={rows.length === 1}
              onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
              className="rounded-md px-2 py-2 text-muted-foreground hover:text-foreground disabled:opacity-30">✕</button>
          </div>
        ))}
        <button type="button" disabled={rows.length >= 30}
          onClick={() => { setRows([...rows, { label: '', capacity: 1, key: nextKey }]); setNextKey(nextKey + 1); }}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline disabled:opacity-40">+ Add a slot</button>
      </fieldset>

      <Button type="submit" disabled={pending} className="w-full py-3 text-base sm:w-auto sm:px-6">{pending ? 'Creating…' : 'Create sheet'}</Button>
    </form>
  );
}

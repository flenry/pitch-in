'use client';

import { useActionState, useState } from 'react';
import { Button } from '@/factory/ui/button';
import { Group, Row } from '@/factory/ui/group';
import { Notice } from '@/factory/ui/notice';
import { Stepper } from '@/factory/ui/stepper';
import { createSheetAction, type CreateState } from './actions';

/** Borderless input that sits inside a list row, like iOS Settings. */
const rowInput = 'w-full bg-transparent text-[17px] text-foreground placeholder:text-muted-foreground outline-none';
const starter = [{ label: 'Bake stall', capacity: 2 }, { label: 'Tidy up', capacity: 1 }];

export function CreateForm() {
  const [state, action, pending] = useActionState<CreateState, FormData>(createSheetAction, { errors: [] });
  const [rows, setRows] = useState(starter.map((s, key) => ({ ...s, key })));
  const [nextKey, setNextKey] = useState(starter.length);

  return (
    <form action={action} className="space-y-8">
      {state.errors.length > 0 && <Notice tone="error">{state.errors.join(' ')}</Notice>}

      <Group title="Event">
        <Row className="py-1"><input name="title" required maxLength={80} placeholder="Title, e.g. Spring fair helpers" aria-label="Title" className={`${rowInput} h-11`} /></Row>
        <Row className="py-1" trailing={<input name="eventDate" type="date" required aria-label="Date" className="h-11 bg-transparent text-right text-[17px] text-link outline-none" />}>
          <span className="text-[17px]">Date</span>
        </Row>
        <Row className="py-1" trailing={<input name="eventTime" type="time" aria-label="Time" className="h-11 bg-transparent text-right text-[17px] text-link outline-none" />}>
          <span className="text-[17px]">Time</span> <span className="text-[15px] text-muted-foreground">optional</span>
        </Row>
        <Row className="py-1"><input name="place" maxLength={80} placeholder="Place (optional)" aria-label="Place" className={`${rowInput} h-11`} /></Row>
        <Row className="py-1"><textarea name="note" maxLength={500} rows={2} placeholder="Note for helpers (optional)" aria-label="Note for helpers" className={`${rowInput} min-h-11 resize-none py-2.5`} /></Row>
      </Group>

      <Group title="Slots" footer="Each slot is a job people can sign up for. Set how many people each one needs.">
        {rows.map((row, i) => (
          <Row key={row.key} className="py-1" trailing={
            <div className="flex items-center gap-2">
              <Stepper name="slotCapacity" label={`Slot ${i + 1} places`} min={1} max={50} defaultValue={row.capacity} />
              <button type="button" aria-label={`Remove slot ${i + 1}`} disabled={rows.length === 1}
                onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
                className="flex size-11 items-center justify-center rounded-full text-destructive transition-opacity hover:bg-destructive/10 disabled:opacity-0">
                <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor" /><rect x="5.5" y="9.1" width="9" height="1.8" rx=".9" fill="#fff" /></svg>
              </button>
            </div>
          }>
            <input name="slotLabel" aria-label={`Slot ${i + 1} name`} defaultValue={row.label} maxLength={60} placeholder="Slot name" className={`${rowInput} h-11`} />
          </Row>
        ))}
        <Row className="py-1">
          <button type="button" disabled={rows.length >= 30}
            onClick={() => { setRows([...rows, { label: '', capacity: 1, key: nextKey }]); setNextKey(nextKey + 1); }}
            className="flex min-h-11 items-center gap-2 text-[17px] font-bold text-link disabled:opacity-40">
            <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="currentColor" /><path d="M10 5.5v9M5.5 10h9" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" /></svg>
            Add Slot
          </button>
        </Row>
      </Group>

      <Button type="submit" size="lg" disabled={pending} className="w-full">{pending ? 'Creating…' : 'Create Sheet'}</Button>
    </form>
  );
}

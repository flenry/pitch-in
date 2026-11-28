/** Places as a row of dots (filled = taken) with the count. Large slots show only the count. */
export function Places({ taken, capacity }: { taken: number; capacity: number }) {
  const left = capacity - taken;
  return (
    <span className="flex items-center gap-2">
      {capacity <= 10 ? (
        <span className="flex gap-[3px]" aria-hidden="true">
          {Array.from({ length: capacity }, (_, i) => (
            <span key={i} className={`size-[7px] rounded-full ${i < taken ? 'bg-primary' : 'bg-fill ring-1 ring-inset ring-border'}`} />
          ))}
        </span>
      ) : null}
      <span className={`text-[15px] tabular-nums ${left === 0 ? 'text-muted-foreground' : 'text-foreground'}`}>
        {left === 0 ? 'Full' : `${left} of ${capacity} open`}
      </span>
    </span>
  );
}

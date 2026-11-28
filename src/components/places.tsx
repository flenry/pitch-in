/** One dot per place: filled when taken, open when free. Large slots collapse to a number. */
export function Places({ taken, capacity }: { taken: number; capacity: number }) {
  const left = capacity - taken;
  const label = left === 0 ? 'Full' : `${left} of ${capacity} place${capacity === 1 ? '' : 's'} left`;
  return (
    <div className="flex items-center gap-2.5">
      {capacity <= 12 ? (
        <span className="flex flex-wrap gap-1" aria-hidden="true">
          {Array.from({ length: capacity }, (_, i) => (
            <span key={i} className={`size-2.5 rounded-full ${i < taken ? 'bg-primary' : 'border border-muted-foreground/70'}`} />
          ))}
        </span>
      ) : null}
      <span className={`text-sm tabular-nums ${left === 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>{label}</span>
    </div>
  );
}

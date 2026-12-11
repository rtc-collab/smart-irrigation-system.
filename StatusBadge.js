// One badge style for every status in the app. Tones: ok, warn, fault, info, muted.
const tones = {
  ok: 'border-leaf/40 bg-leaf/10 text-leaf',
  warn: 'border-amber-400/40 bg-amber-400/10 text-amber-300',
  fault: 'border-alarm/50 bg-alarm/10 text-alarm',
  info: 'border-cyan/40 bg-cyan/10 text-cyan',
  muted: 'border-white/15 bg-white/5 text-slate-300',
};

export default function StatusBadge({ tone = 'muted', children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  );
}

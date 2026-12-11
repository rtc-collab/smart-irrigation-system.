import { Droplets, Cpu, GitBranch, Gauge, Cog, ToggleRight, Radio, Clock, HardDrive } from 'lucide-react';
import { card, label, heading } from '../../lib/ui';

const water = '#22d3ee';
const signal = '#fbbf24';
const mech = '#94a3b8';

const parts = [
  { icon: Droplets, name: 'Inlet channel', text: 'Main supply that carries water toward the field. Flow runs left to right.' },
  { icon: Gauge, name: 'Sensor H1', text: 'Ultrasonic sensor above the inlet. Measures the water level available before the branch.' },
  { icon: Cpu, name: 'ESP32', text: 'Main controller. Reads H1 and H2, applies control rules K1–K5 locally, and logs all events.' },
  { icon: GitBranch, name: 'Diverter gate', text: 'Pivoting plate at the branch point. It sends flow to Position A or Position B.' },
  { icon: Droplets, name: 'Position A · rice field', text: 'Upper branch. Water enters the rice field when the plate is in this position.' },
  { icon: Droplets, name: 'Position B · bypass', text: 'Lower branch. Water is routed past the field when the field is full or inlet supply is low.' },
  { icon: Gauge, name: 'Sensor H2', text: 'Ultrasonic sensor in the rice field. Measures standing water depth at a representative point.' },
  { icon: Cog, name: 'Actuator', text: 'DC gearbox motor or linear actuator. Moves the plate through a mechanical link.' },
  { icon: ToggleRight, name: 'Limit switches', text: 'Confirm the actual plate position at end A and end B. Without confirmation, the controller raises a fault.' },
];

export default function SystemOverview() {
  return (
    <div className="mx-auto max-w-6xl space-y-16 px-5 py-14">
      <header className="max-w-3xl">
        <h1 className={heading}>System Overview</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-300">
          Two water-level points feed one controller. The controller sets a two-position diverter that sends water
          either to the rice field or to the bypass.
        </p>
      </header>

      <section aria-labelledby="schematic" className={`${card} p-3 sm:p-6`}>
        <h2 id="schematic" className="sr-only">Schematic diagram</h2>
        <div className="overflow-x-auto"><svg viewBox="0 0 960 500" className="min-w-[720px] w-full" role="img" aria-labelledby="schematic-title schematic-desc">
          <title id="schematic-title">Diverter schematic</title>
          <desc id="schematic-desc">
            Inlet channel feeds a diverter. Position A leads to the rice field with sensor H2. Position B leads to a bypass.
            ESP32 connects to H1, H2 and the limit switch. An actuator moves the plate.
          </desc>
          <defs>
            <marker id="arrowWater" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 0 L10 5 L0 10 z" fill={water} />
            </marker>
          </defs>

          {/* Water: inlet */}
          <path d="M30 230 H330" stroke={water} strokeWidth="40" opacity="0.3" />
          <path d="M120 230 H200" stroke={water} strokeWidth="3" markerEnd="url(#arrowWater)" />
          <text x="40" y="200" fill="#cbd5e1" fontSize="14">Inlet flow</text>

          {/* Water: Position A → rice field */}
          <path d="M330 230 L520 130 L800 130" stroke="#34d399" strokeWidth="34" fill="none" strokeLinejoin="round" opacity="0.3" />
          <path d="M600 130 H680" stroke="#34d399" strokeWidth="3" markerEnd="url(#arrowWater)" />
          <rect x="800" y="90" width="120" height="80" rx="8" fill="#0b1d3d" stroke="#34d399" />
          <text x="860" y="158" textAnchor="middle" fill="#e2e8f0" fontSize="13">Rice field</text>
          <text x="640" y="100" textAnchor="middle" fill="#34d399" fontSize="13">Position A</text>

          {/* Water: Position B → bypass */}
          <path d="M330 230 L520 330 L800 330" stroke={water} strokeWidth="34" fill="none" strokeLinejoin="round" opacity="0.5" />
          <path d="M600 330 H680" stroke={water} strokeWidth="3" markerEnd="url(#arrowWater)" />
          <rect x="800" y="380" width="120" height="50" rx="8" fill="#0b1d3d" stroke="#1f6bff" />
          <text x="860" y="410" textAnchor="middle" fill="#e2e8f0" fontSize="14">Bypass</text>
          <text x="860" y="450" textAnchor="middle" fill="#1f6bff" fontSize="13">Position B</text>

          {/* Diverter plate, drawn in Position A */}
          <line x1="330" y1="230" x2="412" y2="158" stroke={signal} strokeWidth="7" strokeLinecap="round" />
          <circle cx="330" cy="230" r="9" fill="#e2e8f0" />
          <text x="342" y="268" fill="#cbd5e1" fontSize="12">Pivot</text>
          <text x="448" y="118" fill="#fbbf24" fontSize="12">Plate (A shown)</text>

          {/* Mechanical link: actuator to pivot */}
          <rect x="190" y="300" width="110" height="46" rx="6" fill="#132c55" stroke={mech} />
          <text x="245" y="328" textAnchor="middle" fill="#e2e8f0" fontSize="12">Actuator</text>
          <line x1="300" y1="300" x2="330" y2="239" stroke={mech} strokeWidth="4" />

          {/* Limit switches */}
          <rect x="400" y="146" width="12" height="20" rx="2" fill={signal} />
          <text x="392" y="161" textAnchor="end" fill="#cbd5e1" fontSize="12">LS A</text>
          <rect x="300" y="306" width="12" height="20" rx="2" fill={signal} />
          <text x="322" y="322" fill="#cbd5e1" fontSize="12">LS B</text>

          {/* H1 sensor */}
          <circle cx="110" cy="230" r="14" fill={water} />
          <text x="110" y="290" textAnchor="middle" fill="#e2e8f0" fontSize="14">H1</text>
          <text x="110" y="308" textAnchor="middle" fill="#94a3b8" fontSize="11">Inlet sensor</text>

          {/* H2 sensor */}
          <circle cx="860" cy="128" r="14" fill="#34d399" />
          <text x="860" y="132.5" textAnchor="middle" fill="#060f24" fontSize="12" fontWeight="700">H2</text>

          {/* ESP32 */}
          <rect x="380" y="20" width="150" height="46" rx="8" fill="#132c55" stroke={signal} />
          <text x="455" y="48" textAnchor="middle" fill="#e2e8f0" fontSize="15">ESP32</text>

          {/* Signal wiring (dashed amber) */}
          <g fill="none" stroke={signal} strokeWidth="2" strokeDasharray="6 5">
            <path d="M110 216 V58 H380" />
            <path d="M860 116 V43 H530" />
            <path d="M418 156 V66" />
          </g>
          <text x="180" y="50" fill="#fbbf24" fontSize="12">H1 signal</text>
          <text x="700" y="36" fill="#fbbf24" fontSize="12">H2 signal</text>

          {/* Legend */}
          <g fontSize="13" fill="#cbd5e1">
            <line x1="40" y1="478" x2="80" y2="478" stroke={water} strokeWidth="10" opacity="0.5" />
            <text x="90" y="482">Water flow</text>
            <line x1="220" y1="478" x2="260" y2="478" stroke={signal} strokeWidth="2" strokeDasharray="6 5" />
            <text x="270" y="482">Electronic signal</text>
            <line x1="420" y1="478" x2="460" y2="478" stroke={mech} strokeWidth="4" />
            <text x="470" y="482">Mechanical link</text>
          </g>
        </svg></div>
        <p className="mt-2 px-2 text-xs text-slate-400">
          Schematic, not to scale. Plate is drawn in Position A. Limit switch wiring to the ESP32 is simplified here.
        </p>
      </section>

      <section aria-labelledby="flows" className="space-y-6">
        <h2 id="flows" className="text-2xl font-semibold tracking-tight">Information and water flow</h2>
        <div className={card}>
          <p className={label}>Signal path (electronic)</p>
          <ol className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            {['H1 & H2 readings', 'ESP32 control logic', 'Motor driver', 'Actuator moves plate', 'Limit switch confirms', 'MicroSD log & telemetry'].map((step, i, arr) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-amber-200">{step}</span>
                {i < arr.length - 1 && <span aria-hidden="true" className="text-slate-500">→</span>}
              </li>
            ))}
          </ol>
        </div>
        <div className={card}>
          <p className={label}>Water path (hydraulic)</p>
          <ol className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            {['Inlet channel', 'H1 measures level', 'Diverter plate', 'Position A: rice field, H2 measures', 'or Position B: bypass'].map((step, i, arr) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-lg border border-cyan/40 bg-cyan/10 px-3 py-2 text-cyan">{step}</span>
                {i < arr.length - 1 && <span aria-hidden="true" className="text-slate-500">→</span>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="parts" className="space-y-6">
        <h2 id="parts" className="text-2xl font-semibold tracking-tight">What each part does</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {parts.map(({ icon: Icon, name, text }) => (
            <li key={name} className={card}>
              <Icon className="text-cyan" size={22} aria-hidden="true" />
              <h3 className="mt-3 font-semibold">{name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1"><Clock size={14} aria-hidden="true" /> RTC time stamps</span>
          <span className="flex items-center gap-1"><HardDrive size={14} aria-hidden="true" /> MicroSD local storage</span>
          <span className="flex items-center gap-1"><Radio size={14} aria-hidden="true" /> LoRa or GSM/4G telemetry</span>
        </p>
      </section>
    </div>
  );
}

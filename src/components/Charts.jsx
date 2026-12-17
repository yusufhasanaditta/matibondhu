import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useLang } from '../context/AppContext'

const axis = { fontSize: 11, fill: 'rgb(var(--ink-3))' }
const grid = { stroke: 'rgb(var(--line))', strokeDasharray: '3 3' }

function Tip({ active, payload, label, unit = '' }) {
  const { n } = useLang()
  if (!active || !payload?.length) return null
  return (
    <div className="card px-3 py-2 text-xs shadow-lift">
      <div className="font-semibold text-ink mb-1">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 text-ink-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          {p.name}: <span className="font-semibold text-ink num">{n(p.value)}{unit}</span>
        </div>
      ))}
    </div>
  )
}

export function TrendArea({ data, x, y, name, unit = '%', height = 180, domain = [0, 100], color = '#23894A' }) {
  const { n } = useLang()
  return (
    <div style={{ height }} role="img" aria-label={`${name} trend`}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id={`g-${y}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid {...grid} vertical={false} />
          <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis domain={domain} tick={axis} tickLine={false} axisLine={false} tickFormatter={(v) => `${n(v)}${unit}`} />
          <Tooltip content={<Tip unit={unit} />} />
          <Area isAnimationActive={false} type="monotone" dataKey={y} name={name} stroke={color} strokeWidth={2.2} fill={`url(#g-${y})`} dot={{ r: 2.5, fill: color }} activeDot={{ r: 5 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function GroupedBars({ data, x, bars, height = 240, unit = '' }) {
  const { n } = useLang()
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 18, right: 4, left: -22, bottom: 0 }} barGap={4}>
          <CartesianGrid {...grid} vertical={false} />
          <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={false} />
          <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={(v) => n(v)} />
          <Tooltip content={<Tip unit={unit} />} cursor={{ fill: 'rgb(var(--subtle))' }} />
          {bars.map((b) => (
            <Bar isAnimationActive={false} key={b.key} dataKey={b.key} name={b.name} fill={b.color} radius={[6, 6, 0, 0]} maxBarSize={30} label={b.label ? { position: 'top', fontSize: 10, fill: 'rgb(var(--ink-2))', formatter: (v) => n(v) } : false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function SimpleBars({ data, x, y, name, height = 200, color = '#23894A', unit = '' }) {
  const { n } = useLang()
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
          <CartesianGrid {...grid} vertical={false} />
          <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={false} />
          <YAxis tick={axis} tickLine={false} axisLine={false} tickFormatter={(v) => (v >= 1000 ? `${n(v / 1000)}K` : n(v))} />
          <Tooltip content={<Tip unit={unit} />} cursor={{ fill: 'rgb(var(--subtle))' }} />
          <Bar isAnimationActive={false} dataKey={y} name={name} radius={[6, 6, 0, 0]} maxBarSize={22}>
            {data.map((_, i) => (
              <Cell key={i} fill={i === data.length - 1 ? '#0F4F2B' : color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function DualLine({ data, x, lines, height = 220 }) {
  const { n } = useLang()
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 0, left: -20, bottom: 0 }}>
          <CartesianGrid {...grid} vertical={false} />
          <XAxis dataKey={x} tick={axis} tickLine={false} axisLine={false} />
          <YAxis yAxisId="l" tick={axis} tickLine={false} axisLine={false} tickFormatter={(v) => n(v)} />
          <YAxis yAxisId="r" orientation="right" tick={axis} tickLine={false} axisLine={false} tickFormatter={(v) => `${n(v)}%`} />
          <Tooltip content={<Tip />} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} verticalAlign="top" height={28} />
          {lines.map((l) => (
            <Line isAnimationActive={false} key={l.key} yAxisId={l.axis} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} strokeWidth={2.2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function Donut({ data, center, sub, size = 170 }) {
  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`${center} ${sub}`}>
      <ResponsiveContainer>
        <PieChart>
          <Pie isAnimationActive={false} data={data} dataKey="value" innerRadius="72%" outerRadius="100%" paddingAngle={2} startAngle={90} endAngle={-270} stroke="none">
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="text-3xl font-bold text-ink num leading-none">{center}</div>
          <div className="text-sm text-ink-2 mt-1">{sub}</div>
        </div>
      </div>
    </div>
  )
}

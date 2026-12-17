import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BellRing, Cpu, Download, PhoneCall, PhoneMissed, UserRound, Users } from 'lucide-react'
import { GroupedBars } from '../../components/Charts'
import { LEAD_STAGES } from '../../shared/core'
import { PageHead, Stat, timeAgo, useAdminDb } from './kit'

function BarList({ rows, total }) {
  return (
    <ul className="space-y-2.5">
      {rows.map(([label, value]) => (
        <li key={label}>
          <div className="flex justify-between text-sm">
            <span className="text-ink-2 capitalize">{label}</span>
            <span className="font-semibold text-ink num">{value}</span>
          </div>
          <div className="h-2 rounded-full bg-subtle mt-1 overflow-hidden">
            <div className="h-full rounded-full bg-brand-500" style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Overview() {
  const { db } = useAdminDb()
  const stats = useMemo(() => {
    const now = Date.now()
    const within = (iso, days) => iso && now - new Date(iso).getTime() < days * 86400000
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (13 - i))
      return d.toISOString().slice(0, 10)
    })
    const perDay = days.map((day) => {
      const calls = db.calls.filter((c) => c.createdAt?.slice(0, 10) === day)
      return { day: day.slice(5).replace('-', '/'), ai: calls.filter((c) => c.type !== 'missed').length, missed: calls.filter((c) => c.type === 'missed').length }
    })
    const byDistrict = Object.entries(db.farmers.reduce((m, f) => ((m[f.district || 'Unknown'] = (m[f.district || 'Unknown'] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1])
    const byStage = LEAD_STAGES.map((s) => [s, db.leads.filter((l) => l.stage === s).length])
    const byTier = [0, 1, 2].map((t) => [`Tier ${t}`, db.farmers.filter((f) => Number(f.tier) === t).length])
    return {
      perDay,
      byDistrict,
      byStage,
      byTier,
      activeFarmers: db.farmers.filter((f) => f.status === 'active').length,
      newLeads: db.leads.filter((l) => l.stage === 'new').length,
      calls7: db.calls.filter((c) => within(c.createdAt, 7) && c.type !== 'missed').length,
      missedQueued: db.calls.filter((c) => c.status === 'callback-queued').length,
      online: db.devices.filter((d) => d.online).length,
      downloads: db.downloads.reduce((s, d) => s + (d.count ?? 0), 0),
      alerts30: db.alerts.filter((a) => within(a.sentAt, 30)).length,
      reach30: db.alerts.filter((a) => within(a.sentAt, 30)).reduce((s, a) => s + (a.reach ?? 0), 0),
    }
  }, [db])

  return (
    <div>
      <PageHead title="Dashboard" sub="Farmers, conversations, alerts and devices at a glance." actions={<Link to="/admin/broadcast" className="btn-primary"><BellRing className="w-4 h-4" /> Send alert</Link>} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat icon={Users} label="Farmers" value={db.farmers.length} hint={`${stats.activeFarmers} active`} />
        <Stat icon={UserRound} label="New leads" value={stats.newLeads} hint={`${db.leads.length} total in pipeline`} tone="text-violet-600 bg-violet-50 dark:bg-violet-500/15 dark:text-violet-300" />
        <Stat icon={PhoneCall} label="AI calls (7 days)" value={stats.calls7} hint={`${stats.missedQueued} missed calls awaiting callback`} tone="text-sky-600 bg-sky-50 dark:bg-sky-500/15 dark:text-sky-300" />
        <Stat icon={Cpu} label="Devices online" value={`${stats.online}/${db.devices.length}`} hint={`${stats.downloads} total downloads`} tone="text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300" />
      </div>

      <div className="mt-5 grid xl:grid-cols-3 gap-5">
        <section className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="section-title"><PhoneCall className="w-[18px] h-[18px] text-brand-600" /> Calls per day (last 14 days)</h2>
            <Link to="/admin/calls" className="link-arrow">Call log <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          <div className="mt-3">
            <GroupedBars data={stats.perDay} x="day" height={240} bars={[{ key: 'ai', name: 'AI calls', color: '#23894A' }, { key: 'missed', name: 'Missed calls', color: '#F5B640' }]} />
          </div>
          <p className="sr-only">Calls per day for the last 14 days: {stats.perDay.map((d) => `${d.day}: ${d.ai} AI, ${d.missed} missed`).join('; ')}</p>
          <div className="flex gap-4 text-xs text-ink-2 mt-1">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-brand-600" /> AI calls</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Missed calls</span>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="section-title mb-4"><BellRing className="w-[18px] h-[18px] text-brand-600" /> Alerts (30 days)</h2>
          <p className="text-4xl font-extrabold text-ink num">{stats.alerts30}</p>
          <p className="text-sm text-ink-2">alerts sent · <span className="font-semibold text-ink num">{stats.reach30}</span> farmer deliveries</p>
          <ul className="mt-4 space-y-2">
            {db.alerts.slice(0, 4).map((a) => (
              <li key={a.id} className="flex items-center gap-2 text-sm">
                <span className={`w-2 h-2 rounded-full shrink-0 ${a.level === 'danger' ? 'bg-red-500' : a.level === 'warning' ? 'bg-amber-500' : 'bg-sky-500'}`} />
                <span className="flex-1 truncate text-ink">{a.title?.en || a.title?.bn}</span>
                <span className="text-xs text-ink-3 whitespace-nowrap">{timeAgo(a.sentAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-5 grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        <section className="card p-5">
          <h2 className="section-title mb-4">Farmers by district</h2>
          <BarList rows={stats.byDistrict} total={db.farmers.length} />
        </section>
        <section className="card p-5">
          <h2 className="section-title mb-4">Farmers by tier</h2>
          <BarList rows={stats.byTier} total={db.farmers.length} />
          <p className="text-xs text-ink-3 mt-3">Tier 0 = any phone · 1 = smartphone · 2 = sensor node</p>
        </section>
        <section className="card p-5">
          <h2 className="section-title mb-4">Lead pipeline</h2>
          <BarList rows={stats.byStage} total={db.leads.length} />
          <Link to="/admin/leads" className="link-arrow mt-4">Open pipeline <ArrowRight className="w-3.5 h-3.5" /></Link>
        </section>
        <section className="card p-5">
          <h2 className="section-title mb-3">Recent activity</h2>
          <ul className="space-y-3 max-h-72 overflow-y-auto scrollbar-thin pr-1">
            {db.activity.slice(0, 20).map((a) => (
              <li key={a.id} className="text-sm">
                <p className="text-ink">{a.text}</p>
                <p className="text-xs text-ink-3">{timeAgo(a.t)} · {a.kind}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-5 grid sm:grid-cols-3 gap-4">
        {[
          [PhoneMissed, 'Missed calls waiting', stats.missedQueued, '/admin/calls'],
          [Download, 'Downloads', stats.downloads, '/admin/downloads'],
          [Cpu, 'Unpaired devices', db.devices.filter((d) => !d.paired).length, '/admin/devices'],
        ].map(([Icon, label, v, to]) => (
          <Link key={label} to={to} className="card p-4 flex items-center gap-3 hover:shadow-lift transition">
            <Icon className="w-5 h-5 text-brand-600" />
            <span className="flex-1 text-sm text-ink-2">{label}</span>
            <span className="font-bold text-ink num">{v}</span>
            <ArrowRight className="w-4 h-4 text-ink-3" />
          </Link>
        ))}
      </div>
    </div>
  )
}

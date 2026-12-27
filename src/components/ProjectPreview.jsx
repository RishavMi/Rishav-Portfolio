function Chrome({ title, children, tone = 'light' }) {
  const dark = tone === 'dark'
  return (
    <div className={`preview-shell ${dark ? 'bg-[#102033] text-white' : 'bg-white text-[var(--color-ink)]'}`}>
      <div className={`flex items-center gap-2 border-b px-3 py-2 ${dark ? 'border-white/10' : 'border-[var(--color-line)]'}`}>
        <span className="h-2.5 w-2.5 rounded-full bg-[#e26d5a]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#e0b15a]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#6aaa7a]" />
        <span className={`ml-2 truncate text-xs ${dark ? 'text-white/60' : 'text-[var(--color-muted)]'}`}>{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}

function AgrospacePreview() {
  return (
    <Chrome title="agrospace · analytics" tone="dark">
      <div className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-emerald-300">Field performance</p>
          <p className="mt-1 font-serif text-2xl">Narrative yield view</p>
          <div className="mt-4 flex h-28 items-end gap-2">
            {[42, 68, 54, 80, 63, 91, 74].map((height, index) => (
              <span key={index} className="flex-1 rounded-t bg-emerald-400/80" style={{ height: `${height}%` }} />
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {['Narrative summary', 'Trend view', 'Field notes'].map((item) => (
            <div key={item} className="rounded-lg bg-white/10 px-3 py-2 text-sm text-white/85">
              {item}
            </div>
          ))}
        </div>
      </div>
    </Chrome>
  )
}

function OceanPreview() {
  return (
    <Chrome title="oceanq · operations" tone="dark">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Wave height', 'Live'],
          ['Current', 'Live'],
          ['Conditions', 'Live'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-white/10 p-3">
            <p className="text-xs text-sky-200">{label}</p>
            <p className="mt-1 font-serif text-2xl">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 h-24 rounded-xl bg-[linear-gradient(180deg,#1d4e89,0%,#0b2744)] p-3">
        <svg viewBox="0 0 320 70" className="h-full w-full" aria-hidden="true">
          <path d="M0 40 C 40 20, 80 55, 120 38 S 200 18, 240 36 S 300 50, 320 30" fill="none" stroke="#8fd3ff" strokeWidth="2.5" />
          <path d="M0 52 C 50 38, 90 62, 140 48 S 220 30, 270 46 S 310 58, 320 44" fill="none" stroke="#4aa3d8" strokeWidth="2" />
        </svg>
      </div>
    </Chrome>
  )
}

function CrmPreview() {
  const columns = [
    ['Qualified', 'New inquiry', 'Follow-up due'],
    ['Proposal', 'Scope sent', 'Review call'],
    ['Won', 'Onboarding', 'Active account'],
  ]
  return (
    <Chrome title="idurar · pipeline">
      <div className="grid gap-3 sm:grid-cols-3">
        {columns.map(([title, ...cards]) => (
          <div key={title} className="rounded-xl bg-[var(--color-paper)] p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">{title}</p>
            <div className="mt-2 space-y-2">
              {cards.map((card) => (
                <div key={card} className="rounded-lg border border-[var(--color-line)] bg-white px-3 py-2 text-sm">
                  {card}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Chrome>
  )
}

function CommercePreview() {
  return (
    <Chrome title="wellness · storefront + admin">
      <div className="grid gap-3 sm:grid-cols-[1.1fr_0.9fr]">
        <div className="grid grid-cols-2 gap-2">
          {['Daily kit', 'Recovery oil', 'Travel set', 'Night cream'].map((item) => (
            <div key={item} className="rounded-xl border border-[var(--color-line)] p-3">
              <div className="h-12 rounded-lg bg-[#efe6d6]" />
              <p className="mt-2 text-sm font-semibold">{item}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-[var(--color-navy)] p-3 text-white">
          <p className="text-xs uppercase tracking-[0.14em] text-white/60">Admin console</p>
          <div className="mt-3 space-y-2 text-sm">
            {['Orders', 'Catalog', 'Customers'].map((label) => (
              <div key={label} className="flex justify-between border-b border-white/10 pb-2">
                <span className="text-white/70">{label}</span>
                <span>Manage</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Chrome>
  )
}

function CommunityPreview() {
  return (
    <Chrome title="dheodha vikas samiti">
      <div className="rounded-xl bg-[#f6efe3] p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">Community development</p>
        <p className="mt-2 font-serif text-2xl">Village initiatives, reported in public.</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            ['14', 'Completed'],
            ['6', 'Upcoming'],
            ['15+', 'Sites'],
          ].map(([value, label]) => (
            <div key={label} className="rounded-lg bg-white px-2 py-3">
              <p className="font-serif text-xl">{value}</p>
              <p className="text-xs text-[var(--color-muted)]">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </Chrome>
  )
}

const previews = {
  agrospace: AgrospacePreview,
  oceanq: OceanPreview,
  crm: CrmPreview,
  commerce: CommercePreview,
  community: CommunityPreview,
}

export default function ProjectPreview({ type }) {
  const Preview = previews[type] || AgrospacePreview
  return <Preview />
}

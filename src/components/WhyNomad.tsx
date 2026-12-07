import { Compass, Globe2, Route, TrainFront } from 'lucide-react';

const REASONS = [
  {
    step: '01',
    icon: Globe2,
    accent: 'text-terracotta-600 dark:text-amber-400 bg-terracotta-500/10',
    title: 'Celebrating India’s Living Diversity',
    body: 'Every Indian region holds distinct traditions—from Pattachitra craft alleys in Odisha and Khasi root bridges in Meghalaya to mud-walled monasteries in Spiti. Most trip planners only surface top-10 city lists.',
  },
  {
    step: '02',
    icon: TrainFront,
    accent: 'text-peacock-600 dark:text-teal-400 bg-peacock-500/10',
    title: 'Solving the Railhead & Bus Puzzle',
    body: 'Official railway portals require station codes, and bus operators split state by state. When a hidden canyon or craft village has no railway station of its own, finding the nearest railhead and local bus takes hours.',
  },
  {
    step: '03',
    icon: Route,
    accent: 'text-indigo-600 dark:text-sky-400 bg-indigo-500/10',
    title: 'Every Spot Linked Straight to Its Route',
    body: 'Nomad bridges discovery with real logistics: enter a place, browse both Must-Visit landmarks and Hidden Gems, and click any spot to jump directly to its verified Train, Bus, and Step-by-Step guide.',
  },
];

export function WhyNomad() {
  return (
    <section id="why-nomad" className="scroll-mt-20 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
            <Compass className="w-4 h-4" />
            <span>Why We Created Nomad</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Travel blogs inspire you with a photo. Nomad tells you which train and bus actually get you there.
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {REASONS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.step}
              className="group rounded-2xl border border-sand-200 dark:border-slate-800 bg-white/90 dark:bg-indigoNight-900/90 p-6 space-y-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-terracotta-500/60 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500 group-hover:text-terracotta-500 transition">
                  {item.step}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.body}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

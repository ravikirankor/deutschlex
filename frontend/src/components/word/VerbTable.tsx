import type { VerbInfo } from '@/types/word';

const TENSE_LABELS: Record<string, string> = {
  present:       'Präsens',
  simple_past:   'Präteritum',
  perfect:       'Perfekt',
  future:        'Futur I',
  konjunktiv_ii: 'Konjunktiv II',
};

const PERSONS = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];

export default function VerbTable({ verb }: { verb: VerbInfo }) {
  return (
    <section className="mb-8">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500">
          Conjugation
        </h2>
        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400">
          {verb.auxiliary}
        </span>
        {verb.isSeparable && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400">
            separable
          </span>
        )}
        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400">
          {verb.isRegular ? 'regular' : 'irregular'}
        </span>
        {verb.pastParticiple && (
          <span className="text-slate-500 text-sm">
            Partizip II: <span className="text-slate-300">{verb.pastParticiple}</span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(verb.conjugationTable ?? {}).map(([tense, forms]) => (
          <div key={tense} className="rounded-xl border border-slate-800 overflow-hidden">
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-800">
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                {TENSE_LABELS[tense] ?? tense}
              </span>
            </div>
            <table className="w-full text-sm">
              <tbody>
                {PERSONS.map((p) => (
                  <tr key={p} className="border-b border-slate-800/50 last:border-0">
                    <td className="px-4 py-2 text-slate-500 w-1/3">{p}</td>
                    <td className="px-4 py-2 text-white">{forms[p] || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
  );
}

import type { NounInfo, GrammaticalCase } from '@/types/word';

const CASES: GrammaticalCase[] = ['nominative', 'accusative', 'dative', 'genitive'];

const CASE_LABELS: Record<GrammaticalCase, string> = {
  nominative: 'Nominativ',
  accusative: 'Akkusativ',
  dative: 'Dativ',
  genitive: 'Genitiv',
};

const ARTICLE_CLASS: Record<string, string> = {
  der: 'article-der',
  die: 'article-die',
  das: 'article-das',
};

export default function NounTable({ noun }: { noun: NounInfo }) {
  return (
    <section className="mb-8">
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500">
          Declension
        </h2>
        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400">
          {noun.gender.charAt(0) + noun.gender.slice(1).toLowerCase()}
        </span>
        {noun.pluralForm && (
          <span className="text-slate-500 text-sm">
            Plural:{' '}
            <span className="text-slate-300">die {noun.pluralForm}</span>
          </span>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/60">
              <th className="px-4 py-3 text-left text-slate-500 font-medium w-1/3">Case</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">Singular</th>
              <th className="px-4 py-3 text-left text-slate-400 font-medium">Plural</th>
            </tr>
          </thead>
          <tbody>
            {CASES.map((c, i) => {
              const sg = noun.caseTable?.[c]?.singular ?? '—';
              const pl = noun.caseTable?.[c]?.plural ?? '—';
              return (
                <tr
                  key={c}
                  className={`border-b border-slate-800/40 last:border-0 ${
                    i % 2 === 0 ? 'bg-slate-900/30' : ''
                  }`}
                >
                  <td className="px-4 py-3 text-slate-500 font-medium">{CASE_LABELS[c]}</td>
                  <td className={`px-4 py-3 ${ARTICLE_CLASS[noun.article] ?? 'text-white'}`}>
                    {sg}
                  </td>
                  <td className="px-4 py-3 article-die">{pl}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

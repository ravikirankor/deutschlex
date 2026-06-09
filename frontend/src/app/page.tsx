import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl">
        <p className="text-sm uppercase tracking-widest text-blue-400 mb-4 font-medium">
          Lexical Intelligence
        </p>
        <h1 className="font-playfair text-6xl font-bold text-white mb-6">
          Deutsch<span className="text-blue-400">Lex</span>
        </h1>
        <p className="text-slate-400 text-lg mb-10 leading-relaxed">
          Articles, genders, declensions, conjugations, compound breakdowns,
          and AI grammar explanations — for any German word, instantly.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/search"
            className="px-8 py-3 bg-blue-500 hover:bg-blue-400 text-white font-medium rounded-lg transition-colors"
          >
            Look up a word
          </Link>
          <Link
            href="/learn"
            className="px-8 py-3 border border-slate-700 hover:border-slate-500 text-slate-300 font-medium rounded-lg transition-colors"
          >
            Start learning
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-6 text-center">
          {[
            { label: 'Words indexed', value: '10M+' },
            { label: 'CEFR levels', value: 'A1–C2' },
            { label: 'Grammar tables', value: 'Full' },
          ].map(({ label, value }) => (
            <div key={label} className="border border-slate-800 rounded-xl p-4">
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

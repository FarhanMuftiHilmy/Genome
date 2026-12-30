import { GenomeMark } from './GenomeMark';

interface SignInViewProps {
  onSignIn: () => Promise<void>;
  signingIn: boolean;
  error: string | null;
}

const EXAMPLE_DIMENSIONS = [
  { name: 'Engineer', description: 'Software engineering and technical development.' },
  { name: 'Entrepreneur', description: 'Business ventures, research, and opportunities.' },
  { name: 'Athlete', description: 'Training sessions and physical discipline.' },
  { name: 'Scholar', description: 'Reading, study notes, and formal learning.' },
];

export function SignInView({ onSignIn, signingIn, error }: SignInViewProps) {
  return (
    <div className="min-h-screen bg-[#F7F8F7] text-[#141918] flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <GenomeMark className="w-5 h-5" />
          <span className="font-display text-base font-bold tracking-[0.14em] text-[#141918]">
            GENOME
          </span>
        </div>
        <button
          type="button"
          onClick={() => void onSignIn()}
          disabled={signingIn}
          className="px-4 py-2 text-sm font-medium text-[#141918] bg-white border border-[#E2E6E4] rounded-md hover:border-[#C9D0CE] hover:bg-[#F0F2F1] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {signingIn ? 'Signing in...' : 'Sign in'}
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 py-12 lg:py-20 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h1
              className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#141918] leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              One identity. Multiple characters. Every action recorded.
            </h1>

            <p className="mt-6 text-base text-[#4B5452] leading-relaxed max-w-xl">
              GENOME is a quiet personal activity journal. Separate the different dimensions of your real life into distinct characters, and record what each one actually does over time.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={() => void onSignIn()}
                disabled={signingIn}
                className="inline-flex items-center justify-center gap-3 px-6 py-3 text-sm font-medium text-white bg-[#0F5C5C] rounded-md hover:bg-[#0B4747] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                  />
                </svg>
                <span>{signingIn ? 'Opening Google sign-in...' : 'Continue with Google'}</span>
              </button>
              <span className="text-xs text-[#66706E]">
                Private to your account. No points, streaks, or noise.
              </span>
            </div>

            {error && (
              <div
                className="mt-5 px-4 py-3 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#FECDCA] rounded-md max-w-md"
                role="alert"
              >
                {error}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full bg-white border border-[#E2E6E4] rounded-lg p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#66706E] tracking-wide">
                  Example structure
                </p>
                <div className="mt-5 divide-y divide-[#E2E6E4] border-t border-b border-[#E2E6E4]">
                  {EXAMPLE_DIMENSIONS.map((dimension, index) => (
                    <div
                      key={dimension.name}
                      className="py-4 flex items-baseline justify-between gap-6"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs tabular-nums text-[#66706E]">
                            0{index + 1}.
                          </span>
                          <h2 className="text-base font-semibold text-[#141918]">
                            {dimension.name}
                          </h2>
                        </div>
                        <p className="mt-1 pl-7 text-sm text-[#4B5452]">
                          {dimension.description}
                        </p>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#66706E] whitespace-nowrap shrink-0">
                        Own timeline
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-1 flex items-center justify-between text-xs text-[#66706E]">
                <span>Chronological record</span>
                <span aria-hidden="true">·</span>
                <span>Independent characters</span>
                <span aria-hidden="true">·</span>
                <span>Persistent history</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 sm:px-10 py-6 border-t border-[#E2E6E4] flex items-center justify-between text-xs text-[#66706E]">
        <span>GENOME</span>
        <span>Personal Character Activity Journal</span>
      </footer>
    </div>
  );
}

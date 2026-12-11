import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  Code2,
  Download,
  LogIn,
  RotateCcw,
  Search,
  Upload,
} from 'lucide-react';
import type { CMatch, MatchInfo, Student } from '../types/skillswap';
import { computeMatchInfo, normalizeSkill, splitSkills } from '../utils/matching';

interface DiscoverSectionProps {
  isSignedIn: boolean;
  loading: boolean;
  students: Student[];
  activeStudent: Student | undefined;
  cMatches: CMatch[];
  onSignIn: () => void;
  onRequestExchange: (target: Student, match: MatchInfo) => void;
  onExportForC: () => void;
  onLoadCResults: (file: File) => void;
  onClearCResults: () => void;
  onOpenCModal: () => void;
}

export const DiscoverSection: React.FC<DiscoverSectionProps> = ({
  isSignedIn,
  loading,
  students,
  activeStudent,
  cMatches,
  onSignIn,
  onRequestExchange,
  onExportForC,
  onLoadCResults,
  onClearCResults,
  onOpenCModal,
}) => {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'match'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = normalizeSkill(query);

  const enriched = students
    .filter((s) => !activeStudent || s.uid !== activeStudent.uid)
    .map((s) => ({
      student: s,
      match: computeMatchInfo(activeStudent, s, cMatches),
    }))
    .filter(({ student }) => {
      if (!normalizedQuery) return true;
      const haystack = normalizeSkill([student.name, student.teach, student.learn].join(' '));
      return haystack.includes(normalizedQuery);
    });

  const filtered =
    filterMode === 'match'
      ? enriched
          .filter((item) => item.match.score > 0)
          .sort((a, b) => b.match.score - a.match.score)
      : activeStudent
        ? [...enriched].sort((a, b) => b.match.score - a.match.score)
        : enriched;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLoadCResults(file);
    }
    e.target.value = '';
  };

  return (
    <section id="discover" className="mx-auto max-w-[1200px] px-5 pt-20 pb-8 sm:px-8">
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-[#6e7e73]">
            Find Your People
          </p>
          <h2 className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-extrabold tracking-tight text-[#173b32]">
            Discover skill matches
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-[#627067]">
          Explore live student profiles across devices and find someone whose skills complement
          yours.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#e3e7e0] bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#77857c]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search students or skills..."
              aria-label="Search students or skills"
              className="min-h-[44px] w-full rounded-lg border border-[#dce2d9] bg-[#fcfcfa] py-2.5 pr-4 pl-10 text-sm text-[#1d2925] outline-none transition-colors focus:border-[#7da188] focus:bg-white"
            />
          </div>

          <div
            role="group"
            aria-label="Filter student matches"
            className="flex items-center gap-1 self-start rounded-lg bg-[#f3f5f0] p-1 lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`min-h-[40px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-white text-[#173b32] shadow-xs'
                  : 'text-[#5f6d65] hover:text-[#173b32]'
              }`}
            >
              All students
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('match')}
              className={`min-h-[40px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterMode === 'match'
                  ? 'bg-white text-[#173b32] shadow-xs'
                  : 'text-[#5f6d65] hover:text-[#173b32]'
              }`}
            >
              Best matches
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0ea] pt-3">
          <p className="text-xs text-[#66746b]">
            C workflow: export <code className="font-mono text-[#173b32]">students.txt</code>, run{' '}
            <code className="font-mono text-[#173b32]">main.c</code>, then load{' '}
            <code className="font-mono text-[#173b32]">matches.txt</code>.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenCModal}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#dce3da] bg-white px-3 py-2 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#f5f7f3] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              View main.c
            </button>

            <button
              type="button"
              onClick={onExportForC}
              disabled={!isSignedIn || students.length === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#173b32] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#245546] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export for C
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={!isSignedIn}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#dce3da] bg-white px-3.5 py-2 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#f5f7f3] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Load C results
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,text/plain"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Load matches.txt generated by C program"
            />

            {cMatches.length > 0 && (
              <button
                type="button"
                onClick={onClearCResults}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-[#707d74] transition-colors hover:text-[#173b32] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear C results
              </button>
            )}
          </div>
        </div>
      </div>

      {!isSignedIn ? (
        <div className="rounded-2xl border border-dashed border-[#d5ded3] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#5c6a61]">
            Sign in with Google to view live student profiles and find real-time matches across
            devices.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#173b32] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#245546] cursor-pointer"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Sign in with Google
          </button>
        </div>
      ) : loading ? (
        <div className="rounded-2xl border border-[#e3e7e0] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#5c6a61]">Loading student profiles...</p>
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ student, match }) => {
            const teachList = splitSkills(student.teach);
            const learnList = splitSkills(student.learn);
            const canLearnSet = new Set(match.canLearn.map(normalizeSkill));
            const canTeachSet = new Set(match.canTeach.map(normalizeSkill));

            return (
              <article
                key={student.uid}
                className="flex flex-col justify-between rounded-2xl border border-[#e3e7e0] bg-white p-6 transition-colors hover:border-[#c9d4c6]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e3ece2] font-display text-base font-extrabold text-[#173b32]">
                        {student.name.trim().charAt(0).toUpperCase() || '?'}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold text-[#173b32]">
                          {student.name}
                        </h3>
                        <p className="text-xs text-[#6f7d74] tabular-nums">
                          Student #{student.id}
                          {match.score > 0 && (
                            <>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span className="font-semibold text-[#2d6243]">
                                {match.reciprocal
                                  ? 'Reciprocal match'
                                  : `${match.score} skill ${match.score === 1 ? 'match' : 'matches'}`}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#eff2ec] pt-4">
                    <p className="text-xs font-semibold text-[#6b7870]">Can teach</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#26332d]">
                      {teachList.length > 0 ? (
                        teachList.map((skill, idx) => {
                          const isMatch = canLearnSet.has(normalizeSkill(skill));
                          return (
                            <React.Fragment key={`${skill}-${idx}`}>
                              {idx > 0 && (
                                <span className="mx-1.5 text-[#b1bcb4]" aria-hidden="true">
                                  ·
                                </span>
                              )}
                              <span
                                className={
                                  isMatch
                                    ? 'inline-flex items-center gap-1 font-semibold text-[#173b32] underline decoration-[#90b69d] decoration-2 underline-offset-4'
                                    : ''
                                }
                              >
                                {isMatch && (
                                  <Check className="h-3.5 w-3.5 text-[#2d6243]" aria-hidden="true" />
                                )}
                                {skill}
                              </span>
                            </React.Fragment>
                          );
                        })
                      ) : (
                        <span className="text-[#94a098]">Not specified</span>
                      )}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-[#eff2ec] pt-4">
                    <p className="text-xs font-semibold text-[#6b7870]">Wants to learn</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#26332d]">
                      {learnList.length > 0 ? (
                        learnList.map((skill, idx) => {
                          const isMatch = canTeachSet.has(normalizeSkill(skill));
                          return (
                            <React.Fragment key={`${skill}-${idx}`}>
                              {idx > 0 && (
                                <span className="mx-1.5 text-[#b1bcb4]" aria-hidden="true">
                                  ·
                                </span>
                              )}
                              <span
                                className={
                                  isMatch
                                    ? 'inline-flex items-center gap-1 font-semibold text-[#7d521a] underline decoration-[#e0b87f] decoration-2 underline-offset-4'
                                    : ''
                                }
                              >
                                {isMatch && (
                                  <ArrowLeftRight
                                    className="h-3 w-3 text-[#9e6a26]"
                                    aria-hidden="true"
                                  />
                                )}
                                {skill}
                              </span>
                            </React.Fragment>
                          );
                        })
                      ) : (
                        <span className="text-[#94a098]">Not specified</span>
                      )}
                    </p>
                  </div>

                  {match.score > 0 && (
                    <div className="mt-4 rounded-lg bg-[#f3f7f1] px-3.5 py-2.5 text-xs leading-relaxed text-[#3a5743]">
                      {match.canTeach.length > 0 && (
                        <span>
                          You can teach them{' '}
                          <strong className="font-semibold">{match.canTeach.join(', ')}</strong>.{' '}
                        </span>
                      )}
                      {match.canLearn.length > 0 && (
                        <span>
                          They can teach you{' '}
                          <strong className="font-semibold">{match.canLearn.join(', ')}</strong>.{' '}
                        </span>
                      )}
                      {match.fromC && (
                        <span className="font-semibold text-[#173b32]">
                          (Calculated by C)
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onRequestExchange(student, match)}
                  className="mt-5 flex min-h-[44px] w-full items-center justify-between rounded-lg bg-[#173b32] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#245546] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173b32]"
                >
                  <span>Request skill exchange</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#d5ded3] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#5c6a61]">
            {students.length < 2
              ? 'No other student profiles are in the directory yet. Share the link with classmates so they can publish their skills!'
              : filterMode === 'match'
                ? 'No skill matches yet for your profile. Try switching to "All students" or adding more skills.'
                : 'No profiles match your search.'}
          </p>
        </div>
      )}

      {isSignedIn && (
        <p className="mt-4 text-xs text-[#6e7b72] tabular-nums" aria-live="polite">
          {activeStudent ? (
            <>
              Matching as <strong className="font-semibold text-[#173b32]">{activeStudent.name}</strong>
              <span className="mx-2" aria-hidden="true">·</span>
              {cMatches.length > 0
                ? `${cMatches.length} match pair(s) loaded from matches.txt`
                : 'Live matches synced across devices'}
            </>
          ) : (
            'Publish your profile above to calculate personalized skill matches.'
          )}
        </p>
      )}
    </section>
  );
};

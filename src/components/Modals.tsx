import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Upload, X } from 'lucide-react';
import type { MatchInfo, Student } from '../types/skillswap';
import { MAIN_C_SOURCE, downloadTextFile, splitSkills } from '../utils/matching';

interface ExchangeModalProps {
  me: Student | undefined;
  target: Student | null;
  match: MatchInfo | null;
  onClose: () => void;
  onConfirm: (offer: string, want: string) => void;
}

export const ExchangeRequestModal: React.FC<ExchangeModalProps> = ({
  me,
  target,
  match,
  onClose,
  onConfirm,
}) => {
  const mySkills = me ? splitSkills(me.teach) : [];
  const theirSkills = target ? splitSkills(target.teach) : [];

  const [offer, setOffer] = useState('');
  const [want, setWant] = useState('');

  useEffect(() => {
    if (target && me) {
      setOffer(match?.canTeach[0] || mySkills[0] || '');
      setWant(match?.canLearn[0] || theirSkills[0] || '');
    }
  }, [target, me, match]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target || !me) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer || !want) return;
    onConfirm(offer, want);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exchange-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#10241d]/40 p-3 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#e3e7e0] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#edf0ea] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#6e7e73]">Send Exchange Request</p>
            <h3
              id="exchange-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#173b32]"
            >
              Swap skills with {target.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#6e7b72] transition-colors hover:bg-[#f2f4ef] hover:text-[#173b32] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="offer-skill-select"
              className="mb-1.5 block text-xs font-semibold text-[#415047]"
            >
              Skill you offer to teach
            </label>
            <select
              id="offer-skill-select"
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#dce2d9] bg-[#fcfcfa] px-3.5 py-2.5 text-sm text-[#1d2925] outline-none focus:border-[#7da188]"
            >
              {mySkills.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="want-skill-select"
              className="mb-1.5 block text-xs font-semibold text-[#415047]"
            >
              Skill you want to learn from {target.name}
            </label>
            <select
              id="want-skill-select"
              value={want}
              onChange={(e) => setWant(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[#dce2d9] bg-[#fcfcfa] px-3.5 py-2.5 text-sm text-[#1d2925] outline-none focus:border-[#7da188]"
            >
              {theirSkills.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-[#dce3da] bg-white px-4 py-2.5 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#f5f7f3] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!offer || !want}
              className="min-h-[44px] rounded-lg bg-[#173b32] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#245546] disabled:opacity-50 cursor-pointer"
            >
              Send request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CMatcherModalProps {
  open: boolean;
  studentCount: number;
  cMatchesCount: number;
  onClose: () => void;
  onExportStudents: () => void;
  onLoadMatchesFile: (file: File) => void;
}

export const CMatcherModal: React.FC<CMatcherModalProps> = ({
  open,
  studentCount,
  cMatchesCount,
  onClose,
  onExportStudents,
  onLoadMatchesFile,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(MAIN_C_SOURCE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="c-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#10241d]/40 p-3 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#e3e7e0] bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#edf0ea] px-6 py-4">
          <div>
            <p className="text-xs font-semibold text-[#6e7e73]">C Integration (Option A)</p>
            <h3
              id="c-modal-title"
              className="mt-1 font-display text-xl font-bold text-[#173b32]"
            >
              SkillSwap C Matcher (<code className="font-mono text-base">main.c</code>)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close C matcher modal"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#6e7b72] transition-colors hover:bg-[#f2f4ef] hover:text-[#173b32] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#e3e7e0] bg-[#fcfcfa] p-4">
              <p className="font-display text-xs font-extrabold text-[#879989] tabular-nums">01</p>
              <p className="mt-1 text-sm font-bold text-[#173b32]">Export students.txt</p>
              <p className="mt-1 text-xs leading-relaxed text-[#627067]">
                Save all {studentCount} synced profiles in pipe-delimited format beside{' '}
                <code className="font-mono">main.c</code>.
              </p>
            </div>
            <div className="rounded-xl border border-[#e3e7e0] bg-[#fcfcfa] p-4">
              <p className="font-display text-xs font-extrabold text-[#879989] tabular-nums">02</p>
              <p className="mt-1 text-sm font-bold text-[#173b32]">Run skillswap.exe</p>
              <p className="mt-1 text-xs leading-relaxed text-[#627067]">
                Compile and run <code className="font-mono">main.c</code> to compute skill overlaps
                and write <code className="font-mono">matches.txt</code>.
              </p>
            </div>
            <div className="rounded-xl border border-[#e3e7e0] bg-[#fcfcfa] p-4">
              <p className="font-display text-xs font-extrabold text-[#879989] tabular-nums">03</p>
              <p className="mt-1 text-sm font-bold text-[#173b32]">Load matches.txt</p>
              <p className="mt-1 text-xs leading-relaxed text-[#627067]">
                Import <code className="font-mono">matches.txt</code> back into the Discover grid
                ({cMatchesCount} loaded).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportStudents}
                disabled={studentCount === 0}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#173b32] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#245546] disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Export students.txt
              </button>

              <label className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#dce3da] bg-white px-3.5 py-2 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#f5f7f3] cursor-pointer">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Load matches.txt
                <input
                  type="file"
                  accept=".txt,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onLoadMatchesFile(file);
                      onClose();
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#dce3da] bg-white px-3 py-2 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#f5f7f3] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2d6243]" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy main.c
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => downloadTextFile('main.c', MAIN_C_SOURCE)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#dce3da] bg-white px-3 py-2 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#f5f7f3] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download main.c
              </button>
            </div>
          </div>

          <pre className="max-h-72 overflow-auto rounded-xl border border-[#e3e7e0] bg-[#16231e] p-4 font-mono text-xs leading-relaxed text-[#dde9e1]">
            <code>{MAIN_C_SOURCE}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};

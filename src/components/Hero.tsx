import React from 'react';
import { ArrowDown, ArrowLeftRight, ArrowUpRight, Code2, Palette } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroProps {
  studentCount: number;
  activeStudentName?: string;
}

export const Hero: React.FC<HeroProps> = ({ studentCount, activeStudentName }) => {
  return (
    <section id="top" className="mx-auto max-w-[1200px] px-5 pt-8 pb-8 sm:px-8 lg:pt-16">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12">
        <div className="flex flex-col justify-center py-2">
          <p className="mb-4 text-xs font-semibold tracking-wider text-[#6e7e73]">
            Students Teaching Students
          </p>
          <h1 className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight text-[#173b32]">
            Share what you know.{' '}
            <span className="text-[#728878]">Learn what you love.</span>
          </h1>
          <p className="mt-5 max-w-[490px] text-base leading-relaxed text-[#5e6c63]">
            Your next skill is closer than you think. Pair up with fellow students who want to
            learn what you teach—and run matches locally or with the SkillSwap C program.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#discover"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#173b32] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#245546] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173b32]"
            >
              Find your skill match
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <PWAInstallButton />
            <a
              href="#profile"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-2 py-2 text-sm font-semibold text-[#3f5447] transition-colors hover:text-[#173b32] whitespace-nowrap shrink-0"
            >
              Create your profile
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-10 border-t border-[#e3e7e0] pt-5 text-xs text-[#66746b] tabular-nums">
            {activeStudentName ? (
              <span>
                Signed in locally as <strong className="font-semibold text-[#173b32]">{activeStudentName}</strong>
                <span className="mx-2" aria-hidden="true">·</span>
                {studentCount} student {studentCount === 1 ? 'profile' : 'profiles'} in directory
              </span>
            ) : (
              <span>
                Every skill has value
                <span className="mx-2" aria-hidden="true">·</span>
                {studentCount} student {studentCount === 1 ? 'profile' : 'profiles'} ready to match
              </span>
            )}
          </div>
        </div>

        <div
          aria-label="Skill exchange illustration"
          className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#e9eee5] p-6 sm:p-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[320px] w-[320px] rounded-full border border-[#cfdbce]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[230px] w-[230px] rounded-full border border-[#c3d3c3]"
          />

          <div className="relative z-10 flex w-full max-w-[380px] flex-col items-center gap-5">
            <div className="flex w-full items-center gap-3 self-start rounded-xl border border-[#dde4d9] bg-white p-3.5 shadow-sm sm:max-w-[260px]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#e6e0f7] text-[#5c4896]">
                <Palette className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#173b32]">Graphic Design</p>
                <p className="text-xs text-[#6e7b72]">Can teach</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6e7b72]" aria-hidden="true" />
            </div>

            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[#c0d4c3] bg-[#d8e6d9]">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#173b32] text-white shadow-sm">
                <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <div className="flex w-full items-center gap-3 self-end rounded-xl border border-[#dde4d9] bg-white p-3.5 shadow-sm sm:max-w-[260px]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#fae7c6] text-[#8a5b21]">
                <Code2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#173b32]">C Programming</p>
                <p className="text-xs text-[#6e7b72]">Wants to learn</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6e7b72]" aria-hidden="true" />
            </div>
          </div>

          <p className="relative z-10 mt-6 text-xs font-medium text-[#5e6e63]">
            A little knowledge can go a long way.
          </p>
        </div>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#e3e7e0] py-6 sm:grid-cols-4">
        <div className="flex items-baseline gap-3 sm:border-r sm:border-[#e3e7e0] sm:pr-4">
          <span className="font-display text-lg font-extrabold text-[#879989] tabular-nums">01</span>
          <span className="text-sm font-semibold text-[#3f5046]">Share your skills</span>
        </div>
        <div className="flex items-baseline gap-3 sm:border-r sm:border-[#e3e7e0] sm:pr-4">
          <span className="font-display text-lg font-extrabold text-[#879989] tabular-nums">02</span>
          <span className="text-sm font-semibold text-[#3f5046]">Find your match</span>
        </div>
        <div className="flex items-baseline gap-3 sm:border-r sm:border-[#e3e7e0] sm:pr-4">
          <span className="font-display text-lg font-extrabold text-[#879989] tabular-nums">03</span>
          <span className="text-sm font-semibold text-[#3f5046]">Exchange knowledge</span>
        </div>
        <div className="flex items-baseline gap-3">
          <span className="font-display text-lg font-extrabold text-[#879989] tabular-nums">04</span>
          <span className="text-sm font-semibold text-[#3f5046]">Grow together</span>
        </div>
      </div>
    </section>
  );
};

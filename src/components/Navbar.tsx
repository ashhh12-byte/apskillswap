import React from 'react';

interface NavbarProps {
  pendingCount: number;
  isSignedIn: boolean;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenCModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  pendingCount,
  isSignedIn,
  authLoading,
  onSignIn,
  onSignOut,
  onOpenCModal,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e8ece4] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8 md:h-16">
        <a
          href="#top"
          className="font-display text-xl font-extrabold tracking-tight text-[#173b32] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#173b32]"
        >
          SkillSwap
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526058]"
        >
          <a
            href="#discover"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#173b32] hover:underline underline-offset-4"
          >
            Discover
          </a>
          <a
            href="#profile"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#173b32] hover:underline underline-offset-4"
          >
            Your Profile
          </a>
          <a
            href="#requests"
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#173b32] hover:underline underline-offset-4 tabular-nums"
          >
            Requests{pendingCount > 0 ? ` (${pendingCount})` : ''}
          </a>
          <button
            type="button"
            onClick={onOpenCModal}
            className="whitespace-nowrap shrink-0 py-1 text-left transition-colors hover:text-[#173b32] hover:underline underline-offset-4 cursor-pointer"
          >
            C Matcher
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              disabled={authLoading}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#dce3da] bg-white px-4 py-2 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#f5f7f3] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#173b32] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#245546] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

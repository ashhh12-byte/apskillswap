import React from 'react';
import { ArrowLeftRight, Code2, Compass, User } from 'lucide-react';

interface MobileBottomNavProps {
  pendingCount: number;
  onOpenCModal: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  pendingCount,
  onOpenCModal,
}) => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#e5e9e1] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        <a
          href="#discover"
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[#49574e] transition-colors active:text-[#173b32]"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span className="text-[11px] font-semibold">Discover</span>
        </a>

        <a
          href="#profile"
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[#49574e] transition-colors active:text-[#173b32]"
        >
          <User className="h-4 w-4" aria-hidden="true" />
          <span className="text-[11px] font-semibold">Profile</span>
        </a>

        <a
          href="#requests"
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[#49574e] transition-colors active:text-[#173b32]"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          <span className="text-[11px] font-semibold tabular-nums">
            Requests{pendingCount > 0 ? ` (${pendingCount})` : ''}
          </span>
        </a>

        <button
          type="button"
          onClick={onOpenCModal}
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[#49574e] transition-colors active:text-[#173b32] cursor-pointer"
        >
          <Code2 className="h-4 w-4" aria-hidden="true" />
          <span className="text-[11px] font-semibold">C Matcher</span>
        </button>
      </div>
    </nav>
  );
};

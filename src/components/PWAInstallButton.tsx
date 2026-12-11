import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#dce3da] bg-white px-4 py-2.5 text-sm font-semibold text-[#173b32] transition-colors hover:bg-[#eef2ea] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Add to Home Screen
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#dce3da] bg-white px-4 py-2.5 text-sm font-semibold text-[#173b32] transition-colors hover:bg-[#eef2ea] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          Add to Home Screen
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#10241d]/40 p-4 backdrop-blur-[2px] sm:items-center"
          >
            <div className="w-full max-w-sm rounded-2xl border border-[#e3e7e0] bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="font-display text-lg font-bold text-[#173b32]"
                >
                  Add SkillSwap to iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#6e7b72] hover:bg-[#f2f4ef]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#4f5d54]">
                <li className="flex items-start gap-2">
                  <span className="font-semibold text-[#173b32] tabular-nums">1.</span>
                  <span>
                    Tap the{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#173b32]">
                      <Share className="h-3.5 w-3.5" aria-hidden="true" /> Share
                    </span>{' '}
                    button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-semibold text-[#173b32] tabular-nums">2.</span>
                  <span>
                    Scroll down and tap <strong className="text-[#173b32]">Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-lg bg-[#173b32] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#245546] cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

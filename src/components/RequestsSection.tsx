import React from 'react';
import { ArrowLeftRight, CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { ExchangeRequest, RequestStatus, Student } from '../types/skillswap';

interface RequestsSectionProps {
  isSignedIn: boolean;
  currentUid: string | undefined;
  students: Student[];
  requests: ExchangeRequest[];
  onUpdateStatus: (requestId: string, status: RequestStatus) => Promise<void>;
  onWithdrawRequest: (requestId: string) => Promise<void>;
}

const STATUS_META: Record<
  RequestStatus,
  { label: string; colorClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  Pending: {
    label: 'Pending',
    colorClass: 'text-[#8c6122]',
    Icon: Clock,
  },
  Accepted: {
    label: 'Accepted',
    colorClass: 'text-[#29633d]',
    Icon: CheckCircle2,
  },
  Rejected: {
    label: 'Declined',
    colorClass: 'text-[#964234]',
    Icon: XCircle,
  },
};

export const RequestsSection: React.FC<RequestsSectionProps> = ({
  isSignedIn,
  currentUid,
  students,
  requests,
  onUpdateStatus,
  onWithdrawRequest,
}) => {
  const relevant = requests
    .filter((r) => currentUid && (r.toUid === currentUid || r.fromUid === currentUid))
    .map((r) => ({
      ...r,
      direction: r.toUid === currentUid ? ('Incoming' as const) : ('Sent' as const),
    }));

  return (
    <section id="requests" className="mx-auto max-w-[1200px] px-5 pt-16 pb-20 sm:px-8">
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-[#6e7e73]">
            Make It Happen
          </p>
          <h2 className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-extrabold tracking-tight text-[#173b32]">
            Skill exchange requests
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-[#627067]">
          Requests you send and receive sync live here. Accept or decline incoming requests.
        </p>
      </div>

      {!isSignedIn ? (
        <div className="rounded-2xl border border-dashed border-[#d5ded3] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#5c6a61]">
            Sign in with Google to view your incoming and sent skill exchange requests.
          </p>
        </div>
      ) : relevant.length > 0 ? (
        <div className="space-y-3">
          {relevant.map((req) => {
            const otherUid = req.direction === 'Incoming' ? req.fromUid : req.toUid;
            const other = students.find((s) => s.uid === otherUid);
            const otherName =
              other?.name ||
              (req.direction === 'Incoming' ? req.fromName : req.toName) ||
              'Student';
            const statusInfo = STATUS_META[req.status];
            const StatusIcon = statusInfo.Icon;

            return (
              <article
                key={req.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#e3e7e0] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e3ece2] font-display text-base font-extrabold text-[#173b32]">
                    {otherName.charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h3 className="font-display text-base font-bold text-[#173b32]">
                        {otherName}
                      </h3>
                      <span className="text-xs text-[#7d8a81]" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${statusInfo.colorClass}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        {statusInfo.label}
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs text-[#6f7d74]">
                      {req.direction === 'Incoming'
                        ? 'Wants to exchange skills with you'
                        : 'Your outgoing skill exchange request'}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#2c4435]">
                      <span className="rounded-md bg-[#edf3ec] px-2.5 py-1">
                        {req.direction === 'Incoming' ? 'Offers: ' : 'You offer: '}
                        <strong className="font-semibold">{req.offer}</strong>
                      </span>
                      <ArrowLeftRight className="h-3.5 w-3.5 text-[#87988a]" aria-hidden="true" />
                      <span className="rounded-md bg-[#f6efe2] px-2.5 py-1 text-[#6e4d1e]">
                        {req.direction === 'Incoming' ? 'Wants: ' : 'You learn: '}
                        <strong className="font-semibold">{req.want}</strong>
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#89958c]">
                      {req.direction} request
                    </p>
                  </div>
                </div>

                {req.direction === 'Incoming' && req.status === 'Pending' && (
                  <div className="flex items-center gap-2 pl-15 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => void onUpdateStatus(req.id, 'Accepted')}
                      className="min-h-[44px] rounded-lg bg-[#173b32] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#245546] whitespace-nowrap cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => void onUpdateStatus(req.id, 'Rejected')}
                      className="min-h-[44px] rounded-lg border border-[#dce3da] bg-white px-4 py-2 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#f5f7f3] whitespace-nowrap cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                )}

                {req.direction === 'Sent' && req.status === 'Pending' && (
                  <div className="flex items-center pl-15 sm:pl-0 shrink-0">
                    <button
                      type="button"
                      onClick={() => void onWithdrawRequest(req.id)}
                      className="min-h-[44px] rounded-lg border border-[#dce3da] bg-white px-3.5 py-2 text-xs font-semibold text-[#5f6d65] transition-colors hover:text-[#173b32] hover:bg-[#f5f7f3] whitespace-nowrap cursor-pointer"
                    >
                      Withdraw
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#d5ded3] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[#5c6a61]">
            No exchange requests yet. Visit Discover to send your first skill exchange request.
          </p>
        </div>
      )}
    </section>
  );
};

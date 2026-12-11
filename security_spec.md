# SkillSwap Security Specification (Phase 0)

## 1. Data Invariants
1. **Profile Ownership**: A student profile at `/students/{studentId}` can only be created, updated, or deleted when `request.auth.uid == studentId` and `incoming().ownerUid == request.auth.uid`, with `request.auth.token.email_verified == true`.
2. **PII Isolation**: Contact emails are never stored in `/students/{studentId}`. Optional contact emails reside strictly in `/users/{userId}/private/contact` where only `request.auth.uid == userId` may read or write.
3. **Exchange Request Integrity**: An exchange request at `/requests/{requestId}` can only be created by `fromUid == request.auth.uid`, must reference two existing distinct student profiles (`fromUid != toUid`), must start with `status == 'Pending'`, and must have `participants == [fromUid, toUid]`.
4. **Terminal State Locking**: Once an exchange request transitions from `'Pending'` to `'Accepted'` or `'Rejected'`, no further status or field updates are permitted. Only the recipient (`toUid`) may update `status` and `updatedAt`. Only the sender (`fromUid`) may withdraw (delete) a `'Pending'` request.
5. **Temporal Integrity & Field Allowlisting**: All `createdAt` and `updatedAt` timestamps must equal `request.time`; `createdAt` and identity fields (`ownerUid`, `fromUid`, `toUid`, `participants`, `numericId`) are immutable after creation.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unverified email create**: Create `/students/{uid}` with `email_verified: false`.
2. **Identity spoofing on profile**: Create `/students/otherUid` while signed in as `uidA`.
3. **Shadow field injection**: Create `/students/{uid}` with extra field `isAdmin: true` or `verified: true`.
4. **Oversized string DoS**: Create `/students/{uid}` with `teach` string > 300 characters.
5. **Path ID poisoning**: Attempt `get` or `create` at `/students/invalid$id!` failing `^[a-zA-Z0-9_\-]+$`.
6. **Cross-user PII read**: Signed in as `uidB`, attempt `get` on `/users/uidA/private/contact`.
7. **Self-request creation**: Create `/requests/req1` where `fromUid == toUid`.
8. **Pre-accepted request creation**: Create `/requests/req1` with `status: 'Accepted'` instead of `'Pending'`.
9. **Sender self-accept**: Signed in as `fromUid`, update `/requests/req1` setting `status: 'Accepted'`.
10. **Terminal state mutation**: Update `/requests/req1` when `existing().status == 'Accepted'`.
11. **Non-participant list scraping**: Query `/requests` without `where('participants', 'array-contains', uid)` or attempt to read another pair's request.
12. **Client timestamp forgery**: Create `/students/{uid}` or `/requests/req1` with a backdated `createdAt` timestamp instead of `request.time`.

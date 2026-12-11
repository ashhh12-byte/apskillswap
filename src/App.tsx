import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp, CheckCircle2, Info, XCircle } from 'lucide-react';
import {
  type User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DiscoverSection } from './components/DiscoverSection';
import { Hero } from './components/Hero';
import { MobileBottomNav } from './components/MobileBottomNav';
import { CMatcherModal, ExchangeRequestModal } from './components/Modals';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfileBuilder } from './components/ProfileBuilder';
import { RequestsSection } from './components/RequestsSection';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from './firebase';
import type {
  CMatch,
  ExchangeRequest,
  MatchInfo,
  RequestStatus,
  Student,
  ToastNotice,
} from './types/skillswap';
import {
  deriveNumericId,
  downloadTextFile,
  parseMatchesFromC,
  serializeStudentsForC,
  splitSkills,
} from './utils/matching';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [requests, setRequests] = useState<ExchangeRequest[]>([]);
  const [privateEmail, setPrivateEmail] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [cMatches, setCMatches] = useState<CMatch[]>([]);
  const [cModalOpen, setCModalOpen] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<{
    student: Student;
    match: MatchInfo;
  } | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const showToast = (tone: ToastNotice['tone'], message: string) => {
    setToast({ id: Date.now(), tone, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setStudents([]);
        setRequests([]);
        setPrivateEmail('');
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid;
  const emailVerified = Boolean(user?.emailVerified);

  useEffect(() => {
    if (!authReady || !uid || !emailVerified) return;

    setStudentsLoading(true);
    const studentsPath = 'students';
    const studentsQuery = query(
      collection(db, studentsPath),
      where('isPublic', '==', true),
      limit(100)
    );

    const unsubscribeStudents = onSnapshot(
      studentsQuery,
      (snapshot) => {
        const loaded: Student[] = [...snapshot.docs]
          .sort((a, b) => {
            const ta = a.data().updatedAt?.toMillis?.() ?? 0;
            const tb = b.data().updatedAt?.toMillis?.() ?? 0;
            return tb - ta;
          })
          .map((docSnap) => {
            const data = docSnap.data();
            return {
              id: Number(data.numericId) || deriveNumericId(docSnap.id),
              uid: docSnap.id,
              name: String(data.name || ''),
              email: '',
              teach: String(data.teach || ''),
              learn: String(data.learn || ''),
            };
          });
        setStudents(loaded);
        setStudentsLoading(false);
      },
      (error) => {
        setStudentsLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, studentsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    const requestsPath = 'requests';
    const requestsQuery = query(
      collection(db, requestsPath),
      where('participants', 'array-contains', uid),
      limit(100)
    );

    const unsubscribeRequests = onSnapshot(
      requestsQuery,
      (snapshot) => {
        const loaded: ExchangeRequest[] = [...snapshot.docs]
          .sort((a, b) => {
            const ta = a.data().createdAt?.toMillis?.() ?? 0;
            const tb = b.data().createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          })
          .map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              fromUid: String(data.fromUid || ''),
              toUid: String(data.toUid || ''),
              fromName: String(data.fromName || ''),
              toName: String(data.toName || ''),
              offer: String(data.offer || ''),
              want: String(data.want || ''),
              status: (data.status as RequestStatus) || 'Pending',
            };
          });
        setRequests(loaded);
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, requestsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    const contactPath = `users/${uid}/private/contact`;
    void getDoc(doc(db, 'users', uid, 'private', 'contact'))
      .then((snap) => {
        if (snap.exists()) {
          setPrivateEmail(String(snap.data().email || ''));
        }
      })
      .catch((error) => {
        try {
          handleFirestoreError(error, OperationType.GET, contactPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      });

    return () => {
      unsubscribeStudents();
      unsubscribeRequests();
    };
  }, [authReady, uid, emailVerified]);

  const activeStudent = useMemo(
    () => (uid ? students.find((s) => s.uid === uid) : undefined),
    [students, uid]
  );

  const pendingIncomingCount = useMemo(
    () =>
      requests.filter(
        (r) => uid && r.toUid === uid && r.status === 'Pending'
      ).length,
    [requests, uid]
  );

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('success', 'Signed in. Syncing live student profiles.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-blocked')) {
        showToast('error', 'Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else if (!msg.includes('popup-closed-by-user')) {
        showToast('error', 'Could not sign in with Google. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
      setCMatches([]);
      showToast('info', 'Signed out.');
    } catch {
      showToast('error', 'Could not sign out cleanly.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async (input: {
    name: string;
    email: string;
    teach: string;
    learn: string;
  }) => {
    if (!uid || !emailVerified) {
      showToast('info', 'Please sign in with a verified Google account first.');
      return;
    }

    setSavingProfile(true);
    const studentPath = `students/${uid}`;
    const contactPath = `users/${uid}/private/contact`;
    const cleanName = input.name.trim().slice(0, 60);
    const cleanTeach = input.teach.trim().slice(0, 300);
    const cleanLearn = input.learn.trim().slice(0, 300);
    const cleanEmail = input.email.trim().slice(0, 100);

    try {
      const studentRef = doc(db, 'students', uid);
      if (activeStudent) {
        await updateDoc(studentRef, {
          name: cleanName,
          teach: cleanTeach,
          learn: cleanLearn,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(studentRef, {
          ownerUid: uid,
          numericId: deriveNumericId(uid),
          name: cleanName,
          teach: cleanTeach,
          learn: cleanLearn,
          isPublic: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const contactRef = doc(db, 'users', uid, 'private', 'contact');
      const existingContact = await getDoc(contactRef);
      if (existingContact.exists()) {
        await updateDoc(contactRef, {
          email: cleanEmail,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(contactRef, {
          ownerUid: uid,
          email: cleanEmail,
          updatedAt: serverTimestamp(),
        });
      }

      setPrivateEmail(cleanEmail);
      setCMatches([]);
      showToast('success', `Profile synced to cloud for ${cleanName}.`);
      document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `${studentPath} / ${contactPath}`);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRequestExchangeClick = (target: Student, match: MatchInfo) => {
    if (!uid || !activeStudent) {
      showToast('info', 'Publish your student profile first to send a skill exchange request.');
      document.getElementById('profile')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (
      splitSkills(activeStudent.teach).length === 0 ||
      splitSkills(target.teach).length === 0
    ) {
      showToast('error', 'Both profiles need at least one teachable skill.');
      return;
    }

    const alreadyPending = requests.some(
      (r) => r.fromUid === uid && r.toUid === target.uid && r.status === 'Pending'
    );
    if (alreadyPending) {
      showToast('info', `You already have a pending request to ${target.name}.`);
      return;
    }

    setPendingTarget({ student: target, match });
  };

  const handleConfirmExchange = async (offer: string, want: string) => {
    if (!uid || !activeStudent || !pendingTarget) return;

    const target = pendingTarget.student;
    const requestsPath = 'requests';
    try {
      await addDoc(collection(db, requestsPath), {
        fromUid: uid,
        toUid: target.uid,
        fromName: activeStudent.name.trim().slice(0, 60),
        toName: target.name.trim().slice(0, 60),
        offer: offer.trim().slice(0, 100),
        want: want.trim().slice(0, 100),
        status: 'Pending',
        participants: [uid, target.uid],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('success', `Skill exchange request sent to ${target.name}.`);
      setPendingTarget(null);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, requestsPath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  };

  const handleUpdateRequestStatus = async (requestId: string, status: RequestStatus) => {
    const reqPath = `requests/${requestId}`;
    try {
      await updateDoc(doc(db, 'requests', requestId), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(
        'success',
        status === 'Accepted' ? 'Exchange request accepted.' : 'Exchange request declined.'
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, reqPath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  };

  const handleWithdrawRequest = async (requestId: string) => {
    const reqPath = `requests/${requestId}`;
    try {
      await deleteDoc(doc(db, 'requests', requestId));
      showToast('info', 'Exchange request withdrawn.');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, reqPath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  };

  const handleExportForC = () => {
    if (students.length === 0) {
      showToast('error', 'No student profiles available to export yet.');
      return;
    }
    const content = serializeStudentsForC(students);
    downloadTextFile('students.txt', content);
    showToast(
      'success',
      'Downloaded students.txt. Place it beside main.c and run skillswap.exe to generate matches.txt.'
    );
  };

  const handleLoadCResults = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseMatchesFromC(text);
      if (parsed.length === 0) {
        showToast(
          'error',
          'No valid match rows found. Select matches.txt created by skillswap.exe.'
        );
        return;
      }
      setCMatches(parsed);
      showToast('success', `Loaded ${parsed.length} match result(s) calculated by C.`);
    } catch {
      showToast('error', 'Could not read that file. Please select matches.txt.');
    }
  };

  const isSignedIn = Boolean(user && user.emailVerified);
  const needsVerification = Boolean(user && !user.emailVerified);

  return (
    <div className="min-h-screen bg-[#f8f8f3] pb-16 text-[#1d2925] md:pb-0">
      <Navbar
        pendingCount={pendingIncomingCount}
        isSignedIn={Boolean(user)}
        authLoading={authLoading || !authReady}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
        onOpenCModal={() => setCModalOpen(true)}
      />

      {needsVerification && (
        <div
          role="alert"
          className="mx-auto mt-4 max-w-[1200px] px-5 sm:px-8"
        >
          <div className="rounded-xl border border-[#e6d5b5] bg-[#fdf6ea] px-4 py-3 text-xs font-medium text-[#7a5117]">
            Your Google account email is not verified yet. Please verify your email or sign in with
            a verified Google account to publish and match.
          </div>
        </div>
      )}

      <main>
        <Hero
          studentCount={students.length}
          activeStudentName={activeStudent?.name || user?.displayName || undefined}
        />

        <ProfileBuilder
          isSignedIn={isSignedIn}
          defaultDisplayName={user?.displayName || ''}
          defaultEmail={user?.email || ''}
          activeStudent={activeStudent}
          privateEmail={privateEmail}
          saving={savingProfile}
          onSignIn={() => void handleSignIn()}
          onSaveProfile={handleSaveProfile}
        />

        <DiscoverSection
          isSignedIn={isSignedIn}
          loading={studentsLoading}
          students={students}
          activeStudent={activeStudent}
          cMatches={cMatches}
          onSignIn={() => void handleSignIn()}
          onRequestExchange={handleRequestExchangeClick}
          onExportForC={handleExportForC}
          onLoadCResults={handleLoadCResults}
          onClearCResults={() => {
            setCMatches([]);
            showToast('info', 'Switched back to live cloud matching.');
          }}
          onOpenCModal={() => setCModalOpen(true)}
        />

        <RequestsSection
          isSignedIn={isSignedIn}
          currentUid={uid}
          students={students}
          requests={requests}
          onUpdateStatus={handleUpdateRequestStatus}
          onWithdrawRequest={handleWithdrawRequest}
        />

        <section className="mx-auto max-w-[1200px] px-5 pb-14 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#173b32] p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wider text-[#b8cabb]">
                Your Next Skill Starts Here
              </p>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Teach a little. Learn a lot.
              </h2>
            </div>
            <a
              href="#profile"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-semibold text-[#173b32] transition-colors hover:bg-[#eef2ea] whitespace-nowrap shrink-0"
            >
              Join the exchange
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e3e8df] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <a
            href="#top"
            className="font-display text-base font-extrabold tracking-tight text-[#173b32]"
          >
            SkillSwap
          </a>
          <p className="text-xs text-[#6f7b72]">
            A student-powered skill exchange platform synced live across devices.
          </p>
          <button
            type="button"
            onClick={() => setCModalOpen(true)}
            className="min-h-[44px] text-xs font-semibold text-[#56665b] underline-offset-4 hover:text-[#173b32] hover:underline cursor-pointer"
          >
            Open C matcher guide
          </button>
        </div>
      </footer>

      <MobileBottomNav
        pendingCount={pendingIncomingCount}
        onOpenCModal={() => setCModalOpen(true)}
      />

      <OfflineIndicator />

      <ExchangeRequestModal
        me={activeStudent}
        target={pendingTarget?.student || null}
        match={pendingTarget?.match || null}
        onClose={() => setPendingTarget(null)}
        onConfirm={(offer, want) => void handleConfirmExchange(offer, want)}
      />

      <CMatcherModal
        open={cModalOpen}
        studentCount={students.length}
        cMatchesCount={cMatches.length}
        onClose={() => setCModalOpen(false)}
        onExportStudents={handleExportForC}
        onLoadMatchesFile={handleLoadCResults}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border border-[#dce3da] bg-white px-4 py-3 text-xs font-medium text-[#1d2925] shadow-lg md:right-5 md:bottom-5"
        >
          {toast.tone === 'success' && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#29633d]" aria-hidden="true" />
          )}
          {toast.tone === 'error' && (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#964234]" aria-hidden="true" />
          )}
          {toast.tone === 'info' && (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#173b32]" aria-hidden="true" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

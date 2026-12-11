import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpDown, LogIn } from 'lucide-react';
import type { Student } from '../types/skillswap';
import { splitSkills } from '../utils/matching';

interface ProfileBuilderProps {
  isSignedIn: boolean;
  defaultDisplayName: string;
  defaultEmail: string;
  activeStudent: Student | undefined;
  privateEmail: string;
  saving: boolean;
  onSignIn: () => void;
  onSaveProfile: (input: {
    name: string;
    email: string;
    teach: string;
    learn: string;
  }) => Promise<void>;
}

export const ProfileBuilder: React.FC<ProfileBuilderProps> = ({
  isSignedIn,
  defaultDisplayName,
  defaultEmail,
  activeStudent,
  privateEmail,
  saving,
  onSignIn,
  onSaveProfile,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [teach, setTeach] = useState('');
  const [learn, setLearn] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeStudent) {
      setName(activeStudent.name);
      setEmail(privateEmail || defaultEmail || '');
      setTeach(activeStudent.teach);
      setLearn(activeStudent.learn);
    } else if (isSignedIn) {
      setName(defaultDisplayName.slice(0, 60));
      setEmail(defaultEmail.slice(0, 100));
      setTeach('');
      setLearn('');
    } else {
      setName('');
      setEmail('');
      setTeach('');
      setLearn('');
    }
    setError('');
  }, [activeStudent, privateEmail, isSignedIn, defaultDisplayName, defaultEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim().slice(0, 60);
    const cleanEmail = email.trim().slice(0, 100);
    const cleanTeach = teach.trim().slice(0, 300);
    const cleanLearn = learn.trim().slice(0, 300);

    if (!cleanName || !cleanTeach || !cleanLearn) {
      setError('Please enter your name, skills you can teach, and skills you want to learn.');
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }

    setError('');
    await onSaveProfile({
      name: cleanName,
      email: cleanEmail,
      teach: cleanTeach,
      learn: cleanLearn,
    });
  };

  return (
    <section id="profile" className="mx-auto max-w-[1200px] px-5 pt-20 pb-8 sm:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-[#6e7e73]">
            Your Learning Journey
          </p>
          <h2 className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-extrabold tracking-tight text-[#173b32]">
            Build your student profile
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-[#627067]">
          Save your skills to the shared directory so other students can discover and match with you
          from any device.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        {!isSignedIn ? (
          <div className="flex flex-col justify-between rounded-2xl border border-[#e3e7e0] bg-white p-8">
            <div>
              <div className="mb-6 flex items-center gap-3.5 border-b border-[#edf0ea] pb-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dcebe2] font-display text-sm font-extrabold text-[#173b32] tabular-nums">
                  01
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#173b32]">
                    Sign in to publish your profile
                  </h3>
                  <p className="text-xs text-[#6f7d74]">
                    Syncs across phones and laptops via Firebase.
                  </p>
                </div>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#5e6c63]">
                Sign in with your Google account to create your student skill profile, appear in the
                live directory for other students, and send or accept exchange requests.
              </p>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg bg-[#173b32] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#245546] cursor-pointer"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in with Google
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-[#e3e7e0] bg-white p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center gap-3.5 border-b border-[#edf0ea] pb-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dcebe2] font-display text-sm font-extrabold text-[#173b32] tabular-nums">
                01
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-[#173b32]">
                  {activeStudent ? `Editing ${activeStudent.name}` : 'Your details'}
                </h3>
                <p className="text-xs text-[#6f7d74]">
                  Synced live with the SkillSwap student directory.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="student-name"
                  className="mb-1.5 block text-xs font-semibold text-[#415047]"
                >
                  Full name
                </label>
                <input
                  id="student-name"
                  name="name"
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aanya Sharma"
                  className="min-h-[44px] w-full rounded-lg border border-[#dce2d9] bg-[#fcfcfa] px-3.5 py-2.5 text-sm text-[#1d2925] outline-none transition-colors focus:border-[#7da188] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="student-email"
                  className="mb-1.5 block text-xs font-semibold text-[#415047]"
                >
                  Private contact email (optional, visible only to you)
                </label>
                <input
                  id="student-email"
                  name="email"
                  type="email"
                  maxLength={100}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. aanya@example.com"
                  className="min-h-[44px] w-full rounded-lg border border-[#dce2d9] bg-[#fcfcfa] px-3.5 py-2.5 text-sm text-[#1d2925] outline-none transition-colors focus:border-[#7da188] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="teach-skills"
                    className="mb-1.5 block text-xs font-semibold text-[#415047]"
                  >
                    Skills I can teach
                  </label>
                  <textarea
                    id="teach-skills"
                    name="teach"
                    required
                    maxLength={300}
                    rows={3}
                    value={teach}
                    onChange={(e) => setTeach(e.target.value)}
                    placeholder="HTML, C Programming, Sketching"
                    className="w-full resize-y rounded-lg border border-[#dce2d9] bg-[#fcfcfa] px-3.5 py-2.5 text-sm text-[#1d2925] outline-none transition-colors focus:border-[#7da188] focus:bg-white"
                  />
                  <p className="mt-1 text-xs text-[#79867d]">Separate skills with commas.</p>
                </div>

                <div>
                  <label
                    htmlFor="learn-skills"
                    className="mb-1.5 block text-xs font-semibold text-[#415047]"
                  >
                    Skills I want to learn
                  </label>
                  <textarea
                    id="learn-skills"
                    name="learn"
                    required
                    maxLength={300}
                    rows={3}
                    value={learn}
                    onChange={(e) => setLearn(e.target.value)}
                    placeholder="CSS, Photography, Public Speaking"
                    className="w-full resize-y rounded-lg border border-[#dce2d9] bg-[#fcfcfa] px-3.5 py-2.5 text-sm text-[#1d2925] outline-none transition-colors focus:border-[#7da188] focus:bg-white"
                  />
                  <p className="mt-1 text-xs text-[#79867d]">Separate skills with commas.</p>
                </div>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-[#ecc8c0] bg-[#fdf3f1] px-3.5 py-2.5 text-xs font-medium text-[#983e2f]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="mt-6 flex min-h-[44px] w-full items-center justify-between rounded-lg bg-[#173b32] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#245546] disabled:opacity-60 cursor-pointer"
            >
              <span>
                {saving
                  ? 'Saving to cloud...'
                  : activeStudent
                    ? 'Update my profile'
                    : 'Publish my profile'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="mt-3 text-center text-xs text-[#7b877e]">
              Your name and skills update live for other students. Email stays private to your account.
            </p>
          </form>
        )}

        <aside className="flex flex-col gap-5">
          <div className="rounded-2xl bg-[#e7eee4] p-7">
            <p className="mb-2 text-xs font-semibold tracking-wider text-[#6a7a6e]">
              A Good Exchange
            </p>
            <h3 className="font-display text-xl font-extrabold leading-snug text-[#173b32]">
              Everyone has something worth sharing.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#5c6d60]">
              List specific skills, even if you are still learning. You do not need to be an expert
              to help someone take their first step.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e3e7e0] bg-white p-6">
            <p className="mb-5 text-xs font-semibold tracking-wider text-[#6f7b72]">
              {activeStudent ? 'Your Live Profile' : 'Exchange Example'}
            </p>

            {activeStudent ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcebe2] font-display text-sm font-extrabold text-[#173b32]">
                    {activeStudent.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#173b32]">
                      {activeStudent.name}
                    </p>
                    <p className="text-xs text-[#6f7b72] tabular-nums">
                      Student #{activeStudent.id}
                      {privateEmail ? ` · ${privateEmail}` : ''}
                    </p>
                  </div>
                </div>
                <div className="border-t border-[#edf0ea] pt-3">
                  <p className="text-xs font-semibold text-[#5a6a5f]">Can teach</p>
                  <p className="mt-1 text-sm text-[#1d2925]">
                    {splitSkills(activeStudent.teach).join(' · ') || 'Not specified'}
                  </p>
                </div>
                <div className="border-t border-[#edf0ea] pt-3">
                  <p className="text-xs font-semibold text-[#5a6a5f]">Wants to learn</p>
                  <p className="mt-1 text-sm text-[#1d2925]">
                    {splitSkills(activeStudent.learn).join(' · ') || 'Not specified'}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#dfece1] font-display text-sm font-extrabold text-[#173b32]">
                    A
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#173b32]">Aanya teaches HTML</p>
                    <p className="text-xs text-[#778279]">Wants to learn C</p>
                  </div>
                </div>
                <div className="my-3 flex items-center gap-2 pl-2.5 text-xs text-[#6a7a6e]">
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Knowledge goes both ways</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7e7cd] font-display text-sm font-extrabold text-[#97692d]">
                    R
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#173b32]">Rahul teaches C</p>
                    <p className="text-xs text-[#778279]">Wants to learn HTML</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
};

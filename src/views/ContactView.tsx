import { FormEvent, useEffect, useRef, useState } from 'react';
import { JoinCommunitySection } from '../components/JoinCommunitySection';
import { Panel } from '../components/Panel';
import { Reveal } from '../components/Reveal';
import { PageBand } from '../components/SectionDivider';
import { getRoutePath, handleSpaClick, RouteId } from '../data/worbData';

interface ContactViewProps {
  messageDraft: string;
  onMessageDraftChange: (value: string) => void;
  focusMessageTrigger: number;
  onNavigate?: (route: RouteId) => void;
}

type RecipientKey = 'project' | 'master';

const RECIPIENTS: Record<
  RecipientKey,
  {
    key: RecipientKey;
    label: string;
    role: string;
    email: string;
    description: string;
  }
> = {
  project: {
    key: 'project',
    label: 'Project WoRB',
    role: 'General & Franchise Enquiries',
    email: 'project.worb@gmail.com',
    description: 'General questions, community feedback, partnerships, and creative pitches.',
  },
  master: {
    key: 'master',
    label: 'The Master Himself',
    role: 'Direct to Rohan Baldua',
    email: 'rohan.baldua2@gmail.com',
    description: 'Talk directly with The Master Himself (Rohan Baldua).',
  },
};

export function ContactView({
  messageDraft,
  onMessageDraftChange,
  focusMessageTrigger,
  onNavigate,
}: ContactViewProps) {
  const [recipient, setRecipient] = useState<RecipientKey>('project');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [draftCopied, setDraftCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [lastFormattedBody, setLastFormattedBody] = useState('');

  const msgTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const activeRecipient = RECIPIENTS[recipient];

  useEffect(() => {
    if (focusMessageTrigger > 0) {
      const timer = setTimeout(() => {
        msgTextareaRef.current?.focus();
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [focusMessageTrigger]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const first = firstName.trim();
    const last = lastName.trim();
    const senderEmail = email.trim();
    const senderPhone = phone.trim();
    const msg = messageDraft.trim();
    const targetEmail = activeRecipient.email;

    const subjectText =
      recipient === 'master'
        ? `Direct Message for The Master Himself from ${first} ${last}`
        : `Project WoRB Inquiry from ${first} ${last}`;

    const bodyLines = [
      `Name: ${first} ${last}`,
      `Email: ${senderEmail}`,
      senderPhone ? `Phone: ${senderPhone}` : null,
      '',
      'Message:',
      msg,
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    setLastFormattedBody(`To: ${targetEmail}\nSubject: ${subjectText}\n\n${bodyLines}`);
    setStatusMessage(
      `Opening your email app to send this message to ${activeRecipient.label} (${targetEmail}). You can also copy the full draft below.`
    );

    const mailtoUrl = `mailto:${targetEmail}?subject=${encodeURIComponent(
      subjectText
    )}&body=${encodeURIComponent(bodyLines)}`;
    window.location.href = mailtoUrl;
  }

  async function handleCopyDraft() {
    if (!lastFormattedBody) return;
    try {
      await navigator.clipboard.writeText(lastFormattedBody);
      setDraftCopied(true);
      setTimeout(() => setDraftCopied(false), 2500);
    } catch {
      setDraftCopied(false);
    }
  }

  return (
    <section className="worb-view-enter" aria-labelledby="contact-title">
      <JoinCommunitySection placement="top" />

      <PageBand tone="deep" isLast>
        <Reveal direction="up" distance={20}>
          <h1
            id="contact-title"
            className="text-[clamp(2rem,4.8vw,3.15rem)] text-[#06184c] mt-0 mb-4"
          >
            Send a Message
          </h1>
        </Reveal>

        <Reveal direction="up" distance={24} delay={0.04}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {(['project', 'master'] as const).map((key) => {
              const item = RECIPIENTS[key];
              const isSelected = recipient === key;
              return (
                <div
                  key={item.key}
                  className={`rounded-[14px] border-[3px] p-5 transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#002e8b] text-white border-[#06184c] shadow-[5px_5px_0_#06184c]'
                      : 'bg-white text-[#06184c] border-[#3868d6] shadow-[4px_4px_0_#06184c]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-xs font-display uppercase tracking-[0.06em] ${
                        isSelected ? 'text-[#a9c7ff]' : 'text-[#0a3ea8]'
                      }`}
                    >
                      {item.role}
                    </span>
                    <button
                      type="button"
                      onClick={() => setRecipient(item.key)}
                      aria-pressed={isSelected}
                      className={`font-display text-xs px-3 py-1 rounded-md border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-white text-[#06184c] border-white'
                          : 'bg-[#eef3ff] text-[#06184c] border-[#3868d6] hover:bg-[#dce6ff]'
                      }`}
                    >
                      {isSelected ? 'Selected in Form' : 'Use in Form'}
                    </button>
                  </div>
                  <h2
                    className={`text-2xl m-0 mb-1 ${
                      isSelected ? 'text-white' : 'text-[#06184c]'
                    }`}
                  >
                    {item.label}
                  </h2>
                  <p
                    className={`text-[0.95rem] m-0 mb-3 ${
                      isSelected ? 'text-[#dce6ff]' : 'text-[#1e356d]'
                    }`}
                  >
                    {item.description}
                  </p>
                  <a
                    href={`mailto:${item.email}`}
                    className={`inline-block font-display text-base underline underline-offset-4 ${
                      isSelected
                        ? 'text-white hover:text-[#dce6ff]'
                        : 'text-[#002e8b] hover:text-[#0a3ea8]'
                    }`}
                  >
                    {item.email}
                  </a>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal direction="up" distance={26} delay={0.08}>
          <Panel variant="deep" id="contact-form">
            <p className="text-[#1e356d] mb-6">
              If you want to talk directly to <strong className="text-[#06184c]">The Master Himself</strong>, email{' '}
              <a
                href={`mailto:${RECIPIENTS.master.email}`}
                className="text-[#002e8b] font-bold underline underline-offset-2"
              >
                {RECIPIENTS.master.email}
              </a>
              . Otherwise, send Project WoRB enquiries to{' '}
              <a
                href={`mailto:${RECIPIENTS.project.email}`}
                className="text-[#002e8b] font-bold underline underline-offset-2"
              >
                {RECIPIENTS.project.email}
              </a>{' '}
              using the selector above or the form below.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <span className="block font-display text-xl text-[#06184c] mb-2">
                  Send to
                </span>
                <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Choose email recipient">
                  {(['project', 'master'] as const).map((key) => {
                    const item = RECIPIENTS[key];
                    const isSelected = recipient === key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setRecipient(item.key)}
                        className={`font-display text-base px-4 py-2 rounded-lg border-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#002e8b] text-white border-[#06184c]'
                            : 'bg-white text-[#06184c] border-[#3868d6] hover:bg-[#eef3ff]'
                        }`}
                      >
                        {item.label} ({item.email})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="first" className="block font-display text-xl text-[#06184c] mb-1.5">
                    First name
                  </label>
                  <input
                    id="first"
                    name="First name"
                    type="text"
                    required
                    autoComplete="given-name"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full font-sans text-[#06184c] bg-white border-2 border-[#3868d6] rounded-lg px-3.5 py-2.5 placeholder:text-[#4e67a3] focus:border-[#002e8b]"
                  />
                </div>
                <div>
                  <label htmlFor="last" className="block font-display text-xl text-[#06184c] mb-1.5">
                    Last name
                  </label>
                  <input
                    id="last"
                    name="Last name"
                    type="text"
                    required
                    autoComplete="family-name"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full font-sans text-[#06184c] bg-white border-2 border-[#3868d6] rounded-lg px-3.5 py-2.5 placeholder:text-[#4e67a3] focus:border-[#002e8b]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className="block font-display text-xl text-[#06184c] mb-1.5">
                    Email
                  </label>
                  <input
                    id="email"
                    name="Email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full font-sans text-[#06184c] bg-white border-2 border-[#3868d6] rounded-lg px-3.5 py-2.5 placeholder:text-[#4e67a3] focus:border-[#002e8b]"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block font-display text-xl text-[#06184c] mb-1.5">
                    Phone (optional)
                  </label>
                  <input
                    id="phone"
                    name="Phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="Optional"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full font-sans text-[#06184c] bg-white border-2 border-[#3868d6] rounded-lg px-3.5 py-2.5 placeholder:text-[#4e67a3] focus:border-[#002e8b]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="msg" className="block font-display text-xl text-[#06184c] mb-1.5">
                  Message
                </label>
                <textarea
                  ref={msgTextareaRef}
                  id="msg"
                  name="Message"
                  rows={6}
                  required
                  placeholder={
                    recipient === 'master'
                      ? 'Write directly to The Master Himself (Rohan Baldua)...'
                      : 'Share your feedback, inquiry, or pitch for Project WoRB...'
                  }
                  value={messageDraft}
                  onChange={(e) => onMessageDraftChange(e.target.value)}
                  className="w-full font-sans text-[#06184c] bg-white border-2 border-[#3868d6] rounded-lg px-3.5 py-2.5 placeholder:text-[#4e67a3] focus:border-[#002e8b]"
                />
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="font-display text-[1.25rem] bg-[#002e8b] text-white border-[3px] border-[#06184c] rounded-[10px] shadow-[4px_4px_0_#06184c] px-5 py-2.5 cursor-pointer whitespace-nowrap transition-all duration-150 hover:bg-[#0a3ea8] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0_#06184c]"
                >
                  Send message
                </button>
                <p className="text-[0.95rem] text-[#0a3ea8] m-0">
                  Sending opens your email app with your message pre-filled to{' '}
                  <strong className="text-[#06184c]">{activeRecipient.label}</strong> at{' '}
                  <strong className="text-[#06184c]">{activeRecipient.email}</strong>.
                </p>
              </div>
              <p className="text-[0.88rem] text-[#1e356d] m-0">
                Your form details are not stored in a website database—only received if you choose
                to send the email. Read the full{' '}
                <a
                  href={getRoutePath('privacy')}
                  onClick={(e) => {
                    if (onNavigate) handleSpaClick(e, 'privacy', onNavigate);
                  }}
                  className="text-[#002e8b] font-bold underline underline-offset-2"
                >
                  Privacy Policy
                </a>
                .
              </p>

              {statusMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 bg-[#002e8b] text-white border-[3px] border-[#06184c] rounded-lg p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <span className="font-display text-lg">{statusMessage}</span>
                  <button
                    type="button"
                    onClick={handleCopyDraft}
                    className="font-display text-base bg-white text-[#06184c] border-2 border-white rounded-lg px-3.5 py-1.5 cursor-pointer whitespace-nowrap hover:bg-[#dce6ff] transition-colors"
                  >
                    {draftCopied ? 'Copied message draft' : 'Copy message draft'}
                  </button>
                </div>
              )}
            </form>
          </Panel>
        </Reveal>
      </PageBand>
    </section>
  );
}

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface TeamMember {
  id: string;
  initial: string;
  name: string;
  email: string;
  role: string;
  avatarBg: string;
  provisioning?: boolean;
}

const INITIAL_MEMBERS: TeamMember[] = [
  {
    id: 'angela',
    initial: 'A',
    name: 'Angela',
    email: 'angela@acme.com',
    role: 'admin',
    avatarBg: 'bg-[#2fe29b]',
  },
  {
    id: 'ben',
    initial: 'B',
    name: 'Ben',
    email: 'ben@acme.com',
    role: 'approver',
    avatarBg: 'bg-[#7fe3c0]',
  },
  {
    id: 'tony',
    initial: 'T',
    name: 'Tony',
    email: 'tony@acme.com',
    role: 'viewer',
    avatarBg: 'bg-[#b6f0d8]',
  },
  {
    id: 'aisha',
    initial: 'A',
    name: 'Aisha',
    email: 'aisha@acme.com',
    role: 'analyst',
    avatarBg: 'bg-[#4cc79a]',
    provisioning: true,
  },
];

const CAPABILITIES = [
  'Separate workspaces',
  'Roles for everyone',
  'Self-expiring sign-ins',
  'Passkey login',
] as const;

interface TokenSegment {
  text: string;
  highlight?: boolean;
}

function buildTokenSegments(member: TeamMember): TokenSegment[] {
  return [
    { text: '{\n  "user":    "' },
    { text: member.name, highlight: true },
    { text: '",\n  "company": "' },
    { text: 'acme', highlight: true },
    { text: '",\n  "role":    "' },
    { text: member.role, highlight: true },
    { text: '",\n  "expires": "' },
    { text: '15 min', highlight: true },
    { text: '"\n}' },
  ];
}

export function ArchitectureSection() {
  const { ref, visible } = useScrollReveal<HTMLDivElement>();
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_MEMBERS);
  const [selectedId, setSelectedId] = useState<string>('angela');
  const [inviteValue, setInviteValue] = useState('');
  const [autoCycle, setAutoCycle] = useState(true);
  const [visibleMemberCount, setVisibleMemberCount] = useState(3);
  const [typedChars, setTypedChars] = useState(0);
  const [passNonce, setPassNonce] = useState(0);

  const selectedMember = members.find((m) => m.id === selectedId) ?? members[0];
  const segments = useMemo(() => buildTokenSegments(selectedMember), [selectedMember]);
  const totalTokenChars = useMemo(
    () => segments.reduce((sum, seg) => sum + seg.text.length, 0),
    [segments],
  );

  // Staggered person appearing & auto-demo cycling when scrolled into view
  useEffect(() => {
    if (!visible) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisibleMemberCount(members.length);
      return;
    }

    if (!autoCycle) {
      setVisibleMemberCount(members.length);
      return;
    }

    // Start by revealing first 3 members, then having the 4th person appear dynamically
    setVisibleMemberCount(3);
    const appearTimer = window.setTimeout(() => {
      setVisibleMemberCount(members.length);
    }, 900);

    const cycleInterval = window.setInterval(() => {
      setSelectedId((prev) => {
        const idx = members.findIndex((m) => m.id === prev);
        const nextIdx = (idx + 1) % members.length;
        if (nextIdx === 0) {
          // Briefly re-appear the 4th person on each cycle loop
          setVisibleMemberCount(3);
          window.setTimeout(() => setVisibleMemberCount(members.length), 650);
        }
        return members[nextIdx].id;
      });
    }, 3400);

    return () => {
      window.clearTimeout(appearTimer);
      window.clearInterval(cycleInterval);
    };
  }, [visible, autoCycle, members]);

  // Write out the Sign-in pass character-by-character whenever the active person changes
  useEffect(() => {
    if (!visible) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedChars(totalTokenChars);
      return;
    }

    let count = 0;
    setTypedChars(0);

    const interval = window.setInterval(() => {
      count += 2;
      if (count >= totalTokenChars) {
        setTypedChars(totalTokenChars);
        window.clearInterval(interval);
      } else {
        setTypedChars(count);
      }
    }, 24);

    return () => window.clearInterval(interval);
  }, [visible, selectedMember.id, passNonce, totalTokenChars]);

  const handleSelectMember = (id: string) => {
    setAutoCycle(false);
    setVisibleMemberCount(members.length);
    setSelectedId(id);
    setPassNonce((n) => n + 1);
  };

  const handleInvite = (e: FormEvent) => {
    e.preventDefault();
    const raw = inviteValue.trim();
    if (!raw) return;

    setAutoCycle(false);
    const cleanName = raw.includes('@') ? raw.split('@')[0] : raw;
    const formattedName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
    const email = raw.includes('@') ? raw.toLowerCase() : `${cleanName.toLowerCase()}@acme.com`;

    const newMember: TeamMember = {
      id: `member-${Date.now()}`,
      initial: formattedName.charAt(0).toUpperCase(),
      name: formattedName,
      email,
      role: 'member',
      avatarBg: 'bg-[#2fe29b]',
      provisioning: true,
    };

    const nextList = [...members.slice(0, 3), newMember];
    setMembers(nextList);
    setVisibleMemberCount(nextList.length);
    setSelectedId(newMember.id);
    setPassNonce((n) => n + 1);
    setInviteValue('');
  };

  const isWriting = typedChars < totalTokenChars;

  // Render typed slice across syntax-highlighted segments
  let remaining = typedChars;
  const renderedSegments = segments.map((seg, idx) => {
    if (remaining <= 0) return null;
    const slice = seg.text.slice(0, remaining);
    remaining -= slice.length;
    return (
      <span key={idx} className={seg.highlight ? 'text-[#2fe29b]' : undefined}>
        {slice}
      </span>
    );
  });

  return (
    <section
      id="architecture"
      className="relative overflow-hidden border-b border-line py-20 md:py-[120px] px-6 bg-[#08100d]"
    >
      {/* Layered dark-green radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(800px 520px at 78% 55%, rgba(47,226,155,0.16), transparent 62%), radial-gradient(600px 400px at 5% 0%, rgba(11,61,43,0.6), transparent 65%)',
        }}
      />

      <div
        ref={ref}
        data-visible={visible}
        className="authx-reveal relative max-w-[1180px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-14 lg:gap-16 items-center"
      >
        {/* Left Pitch Column */}
        <div>
          <h2 className="font-headline text-[clamp(34px,4.6vw,52px)] leading-[1.06] tracking-[-0.035em] font-bold text-[#eef5f1] mb-5 max-w-[13ch]">
            Every customer stays in their own lane
          </h2>

          <p className="font-body text-[18px] leading-[1.6] text-[#93a79d] max-w-[40ch] mb-8">
            AuthX handles sign-in for your app, so each company only sees its own people and data.
          </p>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-3.5 max-w-[420px] mb-10">
            {CAPABILITIES.map((cap) => (
              <li
                key={cap}
                className="flex items-center gap-2.5 font-semibold text-[15.5px] text-[#eef5f1]"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2fe29b"
                  strokeWidth="2"
                  className="shrink-0"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="m7.5 12.5 3 3 6-6.5" />
                </svg>
                <span>{cap}</span>
              </li>
            ))}
          </ul>

          <a
            href="#pricing"
            className="inline-block px-[26px] py-[14px] rounded-[10px] bg-[#eef5f1] text-[#06150f] font-bold text-[15.5px] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(47,226,155,0.25)] focus-visible:outline-2 focus-visible:outline-[#2fe29b] focus-visible:outline-offset-[3px]"
          >
            See how it works
          </a>
        </div>

        {/* Right Interactive Layered Stage */}
        <div className="relative min-h-0 sm:min-h-[485px] grid sm:block gap-3.5">
          {/* Team Card */}
          <div className="sm:absolute sm:top-0 sm:left-0 sm:right-[8%] rounded-2xl border border-[#2a4a3c] bg-gradient-to-b from-[#12201a]/95 to-[#0a120e]/95 shadow-[0_30px_80px_rgba(0,0,0,0.55),0_0_0_1px_rgba(47,226,155,0.05)] pt-[18px] px-[18px] pb-3">
            <div className="flex items-center justify-between text-[13px] text-[#93a79d] mb-3.5">
              <strong className="text-[#eef5f1] font-semibold">Acme team</strong>
              <span>Tap a person</span>
            </div>

            <form onSubmit={handleInvite} className="flex gap-2.5 mb-2">
              <input
                type="text"
                value={inviteValue}
                onChange={(e) => setInviteValue(e.target.value)}
                placeholder="Enter name or email"
                aria-label="Enter name or email to invite"
                className="flex-1 min-w-0 rounded-lg border border-[#1f3029] bg-transparent px-3 py-2 text-[13px] text-[#eef5f1] placeholder:text-[#5f776c] focus:border-[#2fe29b] focus:outline-none"
              />
              <button
                type="submit"
                className="bg-[#2fe29b] text-[#04281a] font-bold text-[13px] rounded-lg px-[18px] py-2 hover:brightness-105 transition-all cursor-pointer shrink-0"
              >
                Invite
              </button>
            </form>

            <div className="flex flex-col min-h-[208px]">
              {members.slice(0, visibleMemberCount).map((member, idx) => {
                const isSelected = member.id === selectedMember.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectMember(member.id)}
                    style={{ animationDelay: `${idx * 110}ms` }}
                    className={`authx-member-appear flex items-center gap-3 w-full text-left rounded-[10px] px-2 py-[9px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#2fe29b] focus-visible:outline-offset-[3px] cursor-pointer ${
                      isSelected ? 'bg-[#2fe29b]/[0.10]' : 'hover:bg-[#2fe29b]/[0.06]'
                    }`}
                  >
                    <span
                      className={`shrink-0 w-[34px] h-[34px] rounded-full grid place-items-center text-[13px] font-bold text-[#04281a] ${member.avatarBg}`}
                    >
                      {member.initial}
                    </span>
                    <span className="flex-1 min-w-0 text-[14px] font-semibold leading-[1.3] text-[#eef5f1]">
                      {member.name}
                      <small className="block text-[#6d857a] font-normal text-[12px] truncate">
                        {member.email}
                      </small>
                    </span>
                    {member.provisioning ? (
                      <span className="authx-shimmer text-[12px] font-semibold text-[#93a79d] border border-[#1f3029] rounded-[6px] px-2.5 py-0.5 shrink-0">
                        Adding…
                      </span>
                    ) : (
                      <span className="text-[12px] font-semibold text-[#2fe29b] bg-[#0e2a20] rounded-[6px] px-2.5 py-0.5 shrink-0">
                        {member.role}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Layered Sign-in Pass Token Card (writes out live for active/appearing person) */}
          <div className="sm:absolute sm:right-0 sm:bottom-0 sm:w-[56%] z-[2] rounded-2xl border border-[#2a4a3c] bg-gradient-to-b from-[#12201a]/95 to-[#0a120e]/95 shadow-[0_30px_80px_rgba(0,0,0,0.55),0_0_0_1px_rgba(47,226,155,0.05)] px-[18px] py-4">
            <div className="flex items-center justify-between text-[13px] text-[#93a79d] mb-2.5">
              <strong className="text-[#eef5f1] font-semibold">Sign-in pass</strong>
              <span className={isWriting ? 'text-[#2fe29b]' : undefined}>
                {isWriting ? `writing ${selectedMember.name.toLowerCase()}…` : 'auto-expires'}
              </span>
            </div>
            <div className="relative">
              {/* Invisible full-token spacer prevents height jump while typing */}
              <pre
                aria-hidden="true"
                className="m-0 text-[12.5px] leading-[1.75] opacity-0 select-none pointer-events-none whitespace-pre-wrap"
                style={{ fontFamily: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace' }}
              >
                {segments.map((seg, i) => (
                  <span key={i}>{seg.text}</span>
                ))}
              </pre>
              <pre
                aria-live="polite"
                className="m-0 absolute inset-0 text-[12.5px] leading-[1.75] text-[#b9cfc4] whitespace-pre-wrap"
                style={{ fontFamily: '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace' }}
              >
                {renderedSegments}
                <span className="authx-caret-blink inline-block align-middle ml-0.5 w-[2px] h-[1.1em] bg-[#2fe29b] rounded-full" />
              </pre>
            </div>
          </div>

          {/* Floating Tenant Isolation Chip (placed cleanly left of Sign-in pass without overlap) */}
          <div className="sm:absolute sm:left-0 sm:bottom-[18px] z-[3] justify-self-start inline-flex items-center gap-2 text-[13px] font-semibold text-[#eef5f1] bg-[#0b1511] border border-[#2a4a3c] rounded-full px-4 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.5)]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2fe29b"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            <span>Other companies can&apos;t see this</span>
          </div>
        </div>
      </div>
    </section>
  );
}

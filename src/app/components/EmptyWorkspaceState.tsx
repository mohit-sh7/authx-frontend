import { motion } from 'motion/react';
import { ArrowRight, Building2, FolderKanban, Sparkles } from 'lucide-react';
import { useRouter } from '../lib/router';

interface EmptyWorkspaceStateProps {
  kind?: 'project' | 'organization';
  title?: string;
  description?: string;
  ctaLabel?: string;
  onAction?: () => void;
}

export function EmptyWorkspaceState({
  kind = 'project',
  title,
  description,
  ctaLabel,
  onAction,
}: EmptyWorkspaceStateProps) {
  const { navigate } = useRouter();

  const isOrg = kind === 'organization';
  const resolvedTitle =
    title ??
    (isOrg ? "You don't have an organization yet" : "You don't have a project yet");
  const resolvedDesc =
    description ??
    (isOrg
      ? 'Organizations group your users, roles, and scoped API keys. Start now to create your first organization.'
      : 'Create your first AuthX project to configure login providers, customize your auth UI, and get your API keys.');
  const resolvedCta = ctaLabel ?? (isOrg ? 'Start now — Create organization' : 'Start now — Create project');

  function handleClick() {
    if (onAction) {
      onAction();
      return;
    }
    navigate(isOrg ? '/organizations' : '/projects');
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl border bg-card p-8 text-center shadow-sm sm:p-12"
    >
      {/* Subtle animated ambient glow */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.35, 0.6, 0.35], scale: [1, 1.06, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-96 -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-500/20 via-green-500/15 to-black/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-md space-y-5">
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500/15 via-green-500/15 to-neutral-950/30 ring-1 ring-emerald-500/30"
        >
          {isOrg ? (
            <Building2 className="size-7 text-emerald-400" aria-hidden="true" />
          ) : (
            <FolderKanban className="size-7 text-emerald-400" aria-hidden="true" />
          )}
        </motion.div>

        <div className="space-y-2">
          <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            {resolvedTitle}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {resolvedDesc}
          </p>
        </div>

        <div className="pt-2 flex justify-center">
          <div className="relative inline-flex group">
            {/* Animated gradient outer glow */}
            <motion.span
              aria-hidden="true"
              animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
              style={{ backgroundSize: '200% 200%' }}
              className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-emerald-500 via-green-400 to-emerald-600 opacity-65 blur-md transition-opacity duration-300 group-hover:opacity-100"
            />
            <motion.button
              type="button"
              onClick={handleClick}
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
              transition={{
                backgroundPosition: { duration: 4, repeat: Infinity, ease: 'linear' },
                scale: { type: 'spring', stiffness: 420, damping: 24 },
              }}
              style={{ backgroundSize: '200% 200%' }}
              className="relative inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-gradient-to-r from-neutral-950 via-emerald-900 to-emerald-500 px-6 py-3 text-sm font-bold text-white ring-1 ring-emerald-400/50 shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Sparkles className="size-4 animate-pulse text-emerald-300" aria-hidden="true" />
              <span>{resolvedCta}</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

import { createContext, useEffect, useState, type ReactNode } from 'react';

import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { getDatabase } from '@/database/database';
import type { Db } from '@/database/types';
import { useI18n } from '@/hooks/useI18n';

export const DatabaseContext = createContext<Db | null>(null);

type OpenOutcome = { status: 'ready'; db: Db } | { status: 'error' };

/** The answer of one attempt to open the database, with what was asked. */
interface SettledAttempt {
  openDb: () => Promise<Db>;
  attempt: number;
  outcome: OpenOutcome;
}

interface DatabaseProviderProps {
  children: ReactNode;
  /** Replaceable in tests. */
  openDb?: () => Promise<Db>;
}

/**
 * Opens SQLite (running migrations) before anything that needs data is rendered.
 * While it opens: a spinner. If it fails: an error with a "Try again" button.
 */
export function DatabaseProvider({ children, openDb = getDatabase }: DatabaseProviderProps) {
  const { t } = useI18n();
  const [settled, setSettled] = useState<SettledAttempt | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    openDb()
      .then((db) => {
        if (!cancelled) setSettled({ openDb, attempt, outcome: { status: 'ready', db } });
      })
      .catch((error) => {
        console.warn('Could not open the database', error);
        if (!cancelled) setSettled({ openDb, attempt, outcome: { status: 'error' } });
      });
    return () => {
      cancelled = true;
    };
  }, [openDb, attempt]);

  // Loading until the current attempt has answered: a retry (or another openDb) starts over.
  const outcome = settled && settled.openDb === openDb && settled.attempt === attempt ? settled.outcome : null;

  if (!outcome) return <LoadingState />;
  if (outcome.status === 'error') {
    return <ErrorState message={t('errors.loadFailed')} onRetry={() => setAttempt((n) => n + 1)} />;
  }
  return <DatabaseContext.Provider value={outcome.db}>{children}</DatabaseContext.Provider>;
}

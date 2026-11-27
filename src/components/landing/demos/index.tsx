'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import type { Theme } from '@/components/stageshow/kit';
import { FwdHero } from './fwd-hero';
import { FwdBento } from './fwd-bento';

const noop = () => () => {};

// The landing page's illustrations follow the site theme. Until the theme is
// known on the client, render light so server and client markup agree.
function useStageTheme(): Theme {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  return mounted && resolvedTheme === 'dark' ? 'dark' : 'light';
}

export function HeroDemo() {
  const theme = useStageTheme();
  return <FwdHero theme={theme} />;
}

export function FeatureBento() {
  const theme = useStageTheme();
  return <FwdBento theme={theme} />;
}

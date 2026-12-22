import { lazy } from 'react';

/** Loaded the first time it is opened: whoever contemplates never downloads it. */
export const OpenKnowledge = lazy(() => import('./OpenKnowledge').then((m) => ({ default: m.OpenKnowledge })));

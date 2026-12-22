import { useEffect, useState } from 'react';

/**
 * Creates a GPU resource when the component mounts and disposes it when it unmounts or when
 * `create` changes. `create` must be memoised; null means that a dependency is not ready.
 *
 * It lives in an effect rather than in useMemo because only effects guarantee a matching cleanup,
 * including under StrictMode, where a memoised resource would be disposed and then reused.
 *
 * A resource is hidden from the very render that makes it stale, before it is disposed: three.js
 * silently uploads again whatever is drawn after its disposal, and nothing would free that copy.
 */
export function useDisposable<T extends { dispose: () => void }>(create: (() => T) | null): T | null {
  const [held, setHeld] = useState<{ create: () => T; resource: T } | null>(null);
  useEffect(() => {
    if (!create) return;
    const resource = create();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the resource is the external system
    setHeld({ create, resource });
    return () => resource.dispose();
  }, [create]);
  return held?.create === create ? held.resource : null;
}

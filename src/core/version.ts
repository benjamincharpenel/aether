/** Written into the application when it is built or served, by tools/build-info.ts. */
export interface BuildInfo {
  /** Semantic version, from package.json, the only place where it is written. */
  version: string;
  name: string;
  phase: string;
  /** Short identifier of the Git commit; null when it cannot be known. */
  commit: string | null;
  /** True when files differed from that commit; null when it cannot be known. */
  modified: boolean | null;
  /** ISO 8601, in universal time. */
  date: string;
  /** `private`: carries music that may not be shared. */
  kind: 'local' | 'ci' | 'preview' | 'private' | 'server';
}

declare const __BUILD__: BuildInfo;
export const BUILD: BuildInfo = __BUILD__;
export const VERSION = BUILD.version;

export type Channel = 'development' | 'candidate' | 'stable';

/** Said by the version itself: 0.3.0-dev.6, 0.3.0-rc.1, 0.3.0. */
export const channelOf = (version: string): Channel => (/-rc\.\d+$/.test(version) ? 'candidate' : version.includes('-') ? 'development' : 'stable');

import 'react';

declare module 'react' {
  // Must stay an interface to merge with the one of React.
  // eslint-disable-next-line @typescript-eslint/consistent-indexed-object-style
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined;
  }
}

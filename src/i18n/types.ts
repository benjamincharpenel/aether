export type Language = 'fr' | 'en';
export const LANGUAGES: readonly Language[] = ['fr', 'en'];

/** The same content in every language; the French version sets the shape. */
export type Localized<T> = Readonly<Record<Language, T>>;

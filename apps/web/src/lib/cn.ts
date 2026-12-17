export type ClassValue = string | false | null | undefined;

/** Concatène conditionnellement des classes CSS. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}

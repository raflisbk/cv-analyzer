export const MAX_NAME_LENGTH = 120;

export type NameProblem = "empty" | "invalid" | null;

export function nameProblem(raw: string): NameProblem {
  const name = raw.trim();
  if (!name) {
    return "empty";
  }
  return name.length > MAX_NAME_LENGTH || /[/\\]/.test(name) ? "invalid" : null;
}

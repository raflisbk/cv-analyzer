export const MAX_SELECTION = 500;

export const CHIPS = [
  { key: "shorter", instruction: "Make this shorter" },
  {
    key: "addNumbers",
    instruction:
      "Suggest where a user-provided number would clarify this. Use a placeholder, never invent a number.",
  },
  {
    key: "strongerVerb",
    instruction: "Use a stronger action verb without adding facts",
  },
] as const;

export type ChipKey = (typeof CHIPS)[number]["key"];

export function instructionFor(
  typed: string,
  chip: ChipKey | null,
  chipLabel: string,
): string {
  const found = CHIPS.find((item) => item.key === chip);
  if (found && typed.trim() === chipLabel) {
    return found.instruction;
  }
  return typed.trim();
}

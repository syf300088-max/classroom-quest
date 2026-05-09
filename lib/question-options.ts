export const FIXED_OPTIONS = ["A", "B", "C", "D"] as const;

export function formatAnswer(answer: string) {
  return answer
    .split(/[,，|]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .join("，");
}

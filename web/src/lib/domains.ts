// Scientific domains. A new subject = one entry here + its `domain.<id>` UI string.
export const domains = [
  { id: "math", color: "#2563eb" },
  { id: "physics", color: "#f59e0b" },
] as const;

export type DomainId = (typeof domains)[number]["id"];
export const domainIds = domains.map((d) => d.id) as [DomainId, ...DomainId[]];

export function domainColor(id: string): string {
  return domains.find((d) => d.id === id)?.color ?? "#888888";
}

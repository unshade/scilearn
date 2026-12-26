import { Theme } from "mafs";

/** Roles, not colours: widgets say what a shape is, the palette decides how it looks. */
export const palette = {
  curve: Theme.foreground,
  /** What the learner drags. */
  handle: Theme.blue,
  /** A second, related object (secant, second vector). */
  secondary: Theme.orange,
  /** The result / the thing being taught (tangent, sum). */
  result: Theme.green,
  wrong: Theme.red,
  /** Background reference (target shapes, guides). */
  muted: "#d4d4d4",
};

// Releases are cut by CI (.github/workflows/release.yml) from conventional commits on main.
// release-it only creates the tag and the GitHub release; it never commits to main, so branch
// protection stays simple. Container images are built from that tag by the same workflow.
//
// Versioning while we are 0.x:   feat -> minor, fix/perf/revert -> patch, breaking -> minor.
// From 1.0.0 on:                 breaking -> major as usual.
// chore/docs/ci/test/refactor/style/build alone do not release.
const { execSync } = require("node:child_process");

const releasing = new Set(["feat", "fix", "perf", "revert"]);

// Major version of the latest release tag (0 before the first release).
function latestMajor() {
  try {
    const tag = execSync("git describe --tags --match=v* --abbrev=0", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return Number(tag.replace(/^v/, "").split(".")[0]) || 0;
  } catch {
    return 0;
  }
}

module.exports = {
  git: {
    commit: false,
    tag: true,
    tagName: "v${version}",
    tagAnnotation: "v${version}",
    push: true,
    pushArgs: ["--follow-tags"],
    requireBranch: "main",
    requireCleanWorkingDir: true,
    requireUpstream: true,
    requireCommits: true,
  },
  github: { release: true, releaseName: "v${version}", autoGenerate: false, tokenRef: "GITHUB_TOKEN" },
  npm: false,
  plugins: {
    "@release-it/conventional-changelog": {
      preset: { name: "conventionalcommits" },
      infile: false,
      whatBump(commits) {
        const major = latestMajor();
        let level = null; // 0 major, 1 minor, 2 patch
        for (const c of commits) {
          const breaking = (c.notes || []).some((n) => /BREAKING/i.test(n.title)) || /^\w+(\(.+\))?!:/.test(c.header || "");
          if (breaking) level = Math.min(level ?? 9, major >= 1 ? 0 : 1);
          else if (c.type === "feat") level = Math.min(level ?? 9, 1);
          else if (releasing.has(c.type)) level = Math.min(level ?? 9, 2);
        }
        return level === null ? { level: null, reason: "no releasable commit" } : { level, reason: "conventional commits" };
      },
    },
  },
};

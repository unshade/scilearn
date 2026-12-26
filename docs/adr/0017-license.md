# 0017 — License: AGPL-3.0-or-later for code and content

## Status
Accepted (2026-12-26)

## Context
The repository goes public. The owner wants an open-source license that is as protective as
possible: nobody should be able to take the project, improve it and run it as a closed service.
The course content (MDX notes, exercises) is as much the value of the project as the code, and
the two are mixed in the same files (MDX imports widgets).

## Decision
- The whole repository, code and course content, is licensed under the **GNU AGPL v3.0 or
  later** (`LICENSE`, `"license": "AGPL-3.0-or-later"` in `package.json` files).
- AGPL is the strongest OSI-approved copyleft: derivatives must stay AGPL, and §13 requires
  anyone who lets users interact with a **modified** version over a network to offer them its
  source. A plain GPL would not cover a hosted site.
- One license for everything (no separate Creative Commons for the notes) keeps it simple: the
  notes and the widgets they import cannot drift apart in terms of licensing.
- Contributions are accepted under the same license (inbound = outbound, see `CONTRIBUTING.md`).

## Consequences
- Commercial use by others is allowed (OSI definition), but only under the same terms; a
  source-available license (e.g. PolyForm Noncommercial) was not chosen because it is not open
  source.
- The deployed site should link to its source code (it is the owner's own instance, so §13 does
  not bind the copyright holder, but it shows the obligation to anyone reusing it).
- Third-party dependencies keep their own (permissive) licenses; all are AGPL-compatible.

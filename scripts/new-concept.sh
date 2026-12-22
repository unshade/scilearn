#!/usr/bin/env bash
# Creates a concept skeleton: scripts/new-concept.sh <id> [lang]
# The id is the file name (lowercase, digits, dashes) and the target of [[id]] links.
set -euo pipefail
id="${1:-}"; lang="${2:-fr}"
if [[ ! "$id" =~ ^[a-z0-9-]+$ ]]; then
  echo "usage: $0 <id> [lang]   (id: lowercase letters, digits, dashes)" >&2
  exit 1
fi
ROOT="$(git rev-parse --show-toplevel)"
file="$ROOT/web/src/content/concepts/$lang/$id.mdx"
if [[ -e "$file" ]]; then
  echo "$file already exists" >&2
  exit 1
fi
mkdir -p "$(dirname "$file")"
cat > "$file" <<EOF
---
title: $id
summary: Une phrase qui résume le concept.
domain: math
tags: []
prerequisites: []
draft: true
---

Introduction : pourquoi ce concept existe, avec un lien vers un autre concept comme [[fonction]].

> [!definition] $id
> La définition, avec des maths : \$f(x) = x^2\$.

## Exercices

<Quiz>
  La question ?

  <Choice correct>La bonne réponse</Choice>
  <Choice>Une mauvaise réponse</Choice>

  <Explanation>Pourquoi.</Explanation>
</Quiz>
EOF
echo "created $file (draft: set draft: false to publish)"

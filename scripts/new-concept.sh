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
level: 0
tags: []
prerequisites: []
draft: true
---

Une ou deux phrases : la question à laquelle ce concept répond, avec un lien comme [[addition]].

## Voir

Ce qu'il faut essayer dans l'animation.

{/* import Widget from "../../../widgets/Widget"; puis <Widget client:visible /> */}

> [!simple]
> L'idée en mots de tous les jours, sans symbole.

> [!analogy] Une image
> Une situation de la vie courante qui ressemble à ce concept.

## La version abstraite

> [!definition] $id
> La définition précise, avec des maths : \$a + b\$.

## Exercices

<Quiz>
  La question ?

  <Choice correct>La bonne réponse</Choice>
  <Choice>Une mauvaise réponse</Choice>

  <Explanation>Pourquoi.</Explanation>
</Quiz>
EOF
echo "created $file (draft: set draft: false to publish)"

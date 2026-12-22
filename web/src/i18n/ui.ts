import { defaultLocale, isLocale, type Locale } from "./config";

// UI strings. `fr` is the reference: every other locale must provide the same keys.
const fr = {
  "site.name": "scilearn",
  "site.tagline": "Comprendre les sciences, un concept à la fois.",
  "nav.concepts": "Concepts",
  "nav.graph": "Graphe",
  "nav.menu": "Menu",
  "home.intro":
    "Chaque page est un concept : une pièce de science, avec ses prérequis, ses animations et ses exercices. Suivez les liens, ou explorez le graphe.",
  "home.openGraph": "Explorer le graphe",
  "home.count": "concepts",
  "concept.prerequisites": "Prérequis",
  "concept.domain": "Domaine",
  "concept.noPrerequisites": "Aucun prérequis : un bon point de départ.",
  "concept.next": "Pour aller plus loin",
  "concept.backlinks": "Mentionné dans",
  "concept.showInGraph": "Voir dans le graphe",
  "graph.title": "Graphe des connaissances",
  "graph.intro": "Une flèche va d'un prérequis vers le concept qui en dépend. Cliquez sur un concept pour l'ouvrir.",
  "graph.prerequisite": "prérequis",
  "graph.mention": "mention",
  "graph.search": "Rechercher un concept…",
  "domain.math": "Mathématiques",
  "domain.physics": "Physique",
  "callout.definition": "Définition",
  "callout.theorem": "Théorème",
  "callout.property": "Propriété",
  "callout.proof": "Démonstration",
  "callout.example": "Exemple",
  "callout.note": "Remarque",
  "callout.tip": "Astuce",
  "callout.warning": "Attention",
  "callout.intuition": "Intuition",
  "quiz.correct": "Bonne réponse !",
  "quiz.wrong": "Pas tout à fait, réessayez.",
  "quiz.retry": "Recommencer",
  "answer.check": "Vérifier",
  "answer.placeholder": "Votre réponse",
  "answer.invalid": "Entrez un nombre (ex. 2,5 ou 1/3).",
  "widget.slope": "pente",
  "widget.secant": "sécante",
  "widget.tangent": "tangente",
  "widget.function": "Fonction",
  "widget.play": "Lancer",
  "widget.reset": "Réinitialiser",
  "widget.speed": "Vitesse initiale",
  "widget.angle": "Angle",
  "widget.gravity": "Gravité",
  "widget.range": "Portée",
  "widget.maxHeight": "Hauteur max",
  "widget.flightTime": "Durée du vol",
  "widget.target": "Cible",
  "widget.hit": "Cible atteinte !",
  "widget.miss": "Manqué de",
  "widget.check": "Vérifier",
  "widget.dragHint": "Déplacez les points",
  "notFound.title": "Page introuvable",
  "notFound.back": "Retour à l'accueil",
} as const;

export type UIKey = keyof typeof fr;

const dictionaries: Record<Locale, Record<UIKey, string>> = { fr };

/** Returns the translator for a locale (falls back to the default locale). */
export function useTranslations(lang: string | undefined) {
  const dict = dictionaries[isLocale(lang) ? lang : defaultLocale];
  return (key: UIKey): string => dict[key];
}

/** Callout labels per locale, consumed by the remark-callouts plugin. */
export function calloutLabels(): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const [lang, dict] of Object.entries(dictionaries)) {
    out[lang] = {};
    for (const [key, value] of Object.entries(dict)) {
      if (key.startsWith("callout.")) out[lang][key.slice("callout.".length)] = value;
    }
  }
  return out;
}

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
  "machine.intro": "Une fonction est une machine : on lui donne un nombre x, elle renvoie un nombre {f}(x).",
  "machine.enter": "x entre dans la machine. La formule dit ce que {f} fait à x.",
  "machine.substitute": "Prenons x = {x} : partout où il y a x, on écrit {x}.",
  "machine.paren": "On calcule d'abord ce qui est entre parenthèses.",
  "machine.fn": "On applique les fonctions (sin, racine…).",
  "machine.pow": "On calcule les puissances.",
  "machine.neg": "On applique les signes moins.",
  "machine.mul": "On calcule les multiplications et les divisions.",
  "machine.add": "On calcule les additions et les soustractions.",
  "machine.result": "Résultat : {f}({x}) = {y}. On dit que {y} est l'image de {x} par {f}.",
  "machine.undefined": "{f} n'est pas définie en x = {x} : on ne peut pas diviser par zéro.",
  "machine.input": "Valeur de x",
  "machine.next": "Étape suivante",
  "machine.back": "Précédente",
  "machine.play": "Lecture",
  "machine.restart": "Recommencer",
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

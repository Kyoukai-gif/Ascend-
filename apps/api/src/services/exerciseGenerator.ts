export interface GeneratedExercise {
  order: number;
  type: 'qcm' | 'vrai_faux' | 'gap';
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty: number;
  skill: string;
}

interface Concept {
  term: string;
  definition: string;
}

const GENERIC_DISTRACTORS = [
  'un phénomène sans rapport avec cette notion',
  'une exception qui ne s\'applique qu\'à de rares cas',
  'un synonyme approximatif sans valeur précise',
];

/** Mélange déterministe (Fisher-Yates avec graine) pour varier les QCM sans API. */
function shuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Génère des exercices à partir des notions et du contenu RÉELS du chapitre.
 * Trois formats : QCM (définitions), vrai/faux (associations), texte à trous.
 * L'IA Mistral prendra le relais en Phase 9 derrière la même interface.
 */
export function generateExercises(chapter: {
  title: string;
  content: string;
  concepts: Concept[];
  facts: string[];
}): GeneratedExercise[] {
  const exercises: GeneratedExercise[] = [];
  const concepts = chapter.concepts.filter((c) => c.term && c.definition);
  let order = 0;

  // QCM : associer chaque notion à sa définition.
  concepts.forEach((concept, i) => {
    const distractors = [
      ...shuffle(
        concepts.filter((c) => c.term !== concept.term).map((c) => c.definition),
        i + 1,
      ).slice(0, 2),
      GENERIC_DISTRACTORS[i % GENERIC_DISTRACTORS.length],
    ];
    const options = shuffle([concept.definition, ...distractors], i + 7);
    exercises.push({
      order: order++,
      type: 'qcm',
      prompt: `Que signifie « ${concept.term} » ?`,
      options,
      answer: String(options.indexOf(concept.definition)),
      explanation: `« ${concept.term} » : ${concept.definition}`,
      difficulty: 2,
      skill: concept.term,
    });
  });

  // Vrai/faux : association correcte ou croisée entre notions et définitions.
  if (concepts.length >= 2) {
    concepts.slice(0, 4).forEach((concept, i) => {
      const wrong = concepts[(i + 1) % concepts.length];
      const isTrue = i % 2 === 0;
      const statement = isTrue
        ? `« ${concept.term} » signifie : ${concept.definition}`
        : `« ${concept.term} » signifie : ${wrong.definition}`;
      exercises.push({
        order: order++,
        type: 'vrai_faux',
        prompt: statement,
        options: ['Vrai', 'Faux'],
        answer: isTrue ? 'Vrai' : 'Faux',
        explanation: isTrue
          ? `Exact : ${concept.definition}`
          : `Faux. ${concept.definition} — la définition proposée était celle de « ${wrong.term} ».`,
        difficulty: 1,
        skill: concept.term,
      });
    });
  }

  // Texte à trous : masquer une notion dans une phrase du contenu réel.
  const sentences = chapter.content.split(/(?<=[.!?])\s+/).filter((s) => s.length > 25);
  concepts.forEach((concept) => {
    const sentence = sentences.find((s) => s.toLowerCase().includes(concept.term.toLowerCase()));
    if (!sentence) return;
    const regex = new RegExp(concept.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const gapSentence = sentence.replace(regex, '______');
    if (gapSentence === sentence) return;
    exercises.push({
      order: order++,
      type: 'gap',
      prompt: gapSentence,
      options: [],
      answer: concept.term.toLowerCase(),
      explanation: `La notion manquante était « ${concept.term} » : ${concept.definition}`,
      difficulty: 3,
      skill: concept.term,
    });
  });

  return exercises.slice(0, 12);
}

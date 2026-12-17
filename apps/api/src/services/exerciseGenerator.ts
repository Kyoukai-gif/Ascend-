export interface GeneratedExercise {
  order: number;
  type: 'flashcard' | 'qcm' | 'vrai_faux' | 'gap' | 'short' | 'association' | 'ordre';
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

/** Mélange déterministe (graine) pour varier les énoncés sans API. */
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
 * Construit un PARCOURS D'APPRENTISSAGE complet à partir du contenu réel du
 * chapitre : flashcards (rappel actif) → QCM → vrai/faux → texte à trous →
 * réponse courte → association → remise en ordre chronologique.
 * Tout est extrait du texte de l'utilisateur, rien n'est inventé.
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
  const push = (e: Omit<GeneratedExercise, 'order'>) => {
    exercises.push({ ...e, order: order++ });
  };

  // ÉTAPE 1 — Flashcards : rappel actif (term → définition).
  concepts.slice(0, 6).forEach((concept, i) => {
    push({
      type: 'flashcard',
      prompt: concept.term,
      options: [concept.definition],
      answer: concept.definition,
      explanation: concept.definition,
      difficulty: 1,
      skill: concept.term,
    });
    void i;
  });

  // ÉTAPE 2 — QCM de compréhension.
  concepts.forEach((concept, i) => {
    const distractors = [
      ...shuffle(
        concepts.filter((c) => c.term !== concept.term).map((c) => c.definition),
        i + 1,
      ).slice(0, 2),
      GENERIC_DISTRACTORS[i % GENERIC_DISTRACTORS.length],
    ];
    const options = shuffle([concept.definition, ...distractors], i + 7);
    push({
      type: 'qcm',
      prompt: `Que signifie « ${concept.term} » ?`,
      options,
      answer: String(options.indexOf(concept.definition)),
      explanation: `« ${concept.term} » : ${concept.definition}`,
      difficulty: 2,
      skill: concept.term,
    });
  });

  // ÉTAPE 3 — Vrai/faux : associations justes et croisées.
  if (concepts.length >= 2) {
    concepts.slice(0, 4).forEach((concept, i) => {
      const wrong = concepts[(i + 1) % concepts.length];
      const isTrue = i % 2 === 0;
      push({
        type: 'vrai_faux',
        prompt: isTrue
          ? `« ${concept.term} » signifie : ${concept.definition}`
          : `« ${concept.term} » signifie : ${wrong.definition}`,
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

  // ÉTAPE 4 — Texte à trous dans les phrases réelles du cours.
  const sentences = chapter.content.split(/(?<=[.!?])\s+/).filter((s) => s.length > 25);
  concepts.forEach((concept) => {
    const sentence = sentences.find((s) => s.toLowerCase().includes(concept.term.toLowerCase()));
    if (!sentence) return;
    const regex = new RegExp(concept.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const gapSentence = sentence.replace(regex, '______');
    if (gapSentence === sentence) return;
    push({
      type: 'gap',
      prompt: gapSentence,
      options: [],
      answer: concept.term.toLowerCase(),
      explanation: `La notion manquante était « ${concept.term} » : ${concept.definition}`,
      difficulty: 3,
      skill: concept.term,
    });
  });

  // ÉTAPE 5 — Réponse courte : retrouver la notion à partir de sa définition.
  concepts.slice(0, 4).forEach((concept, i) => {
    push({
      type: 'short',
      prompt: `Quelle notion correspond à : ${concept.definition}`,
      options: [],
      answer: concept.term,
      explanation: `Il s'agissait de « ${concept.term} » : ${concept.definition}`,
      difficulty: 3,
      skill: concept.term,
    });
    void i;
  });

  // ÉTAPE 6 — Association : relier chaque notion à sa définition.
  const pairs = concepts.slice(0, 4);
  if (pairs.length >= 2) {
    push({
      type: 'association',
      prompt: 'Relie chaque notion à sa définition.',
      options: [JSON.stringify({
        terms: pairs.map((p) => p.term),
        definitions: shuffle(pairs.map((p) => p.definition), 11),
      })],
      answer: JSON.stringify(
        Object.fromEntries(pairs.map((p, idx) => [String(idx), String(p.definition)])),
      ),
      explanation: pairs.map((p) => `• ${p.term} → ${p.definition}`).join('  '),
      difficulty: 4,
      skill: pairs.map((p) => p.term).join(', '),
    });
  }

  // ÉTAPE 7 — Remise en ordre chronologique des dates repérées dans le cours.
  const dateFacts = chapter.facts.filter((f) => /\d{3,4}/.test(f)).slice(0, 5);
  if (dateFacts.length >= 3) {
    const sorted = [...dateFacts].sort((a, b) => (Number(a.match(/\d{3,4}/)) || 0) - (Number(b.match(/\d{3,4}/)) || 0));
    const shuffled = shuffle(dateFacts, 23);
    push({
      type: 'ordre',
      prompt: 'Remets ces dates dans l\'ordre chronologique (du plus ancien au plus récent).',
      options: shuffled,
      answer: JSON.stringify(sorted),
      explanation: `Ordre chronologique : ${sorted.join(' → ')}`,
      difficulty: 4,
      skill: 'Chronologie',
    });
  }

  return exercises.slice(0, 24);
}

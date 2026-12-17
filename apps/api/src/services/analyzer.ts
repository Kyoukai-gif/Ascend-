export interface AnalyzedConcept {
  term: string;
  definition: string;
}

export interface AnalyzedChapter {
  title: string;
  summary: string;
  content: string;
  concepts: AnalyzedConcept[];
  facts: string[];
}

export interface AnalysisResult {
  title: string;
  subject: string;
  analysisMode: 'local';
  chapters: AnalyzedChapter[];
  ambiguities: string[];
}

const SUBJECT_KEYWORDS: Record<string, string[]> = {
  'Mathématiques': ['équation', 'fonction', 'dérivé', 'théorème', 'triangle', 'fraction', 'nombre', 'vecteur', 'probabilité', 'géométr', 'algèbre', 'polynôme', 'intégrale', 'limite', 'sinus', 'cosinus'],
  Histoire: ['guerre', 'siècle', 'empire', 'révolution', 'roi', 'traité', 'bataille', 'république', 'ancien régime', 'colonis', '1929', '1914', '1939', '1789'],
  'Physique-Chimie': ['force', 'énergie', 'atome', 'molécule', 'newton', 'vitesse', 'accélération', 'réaction', 'chimique', 'électric', 'masse', 'température', 'ph', 'ion'],
  'Sciences de la vie': ['cellule', 'adn', 'organisme', 'génét', 'biolog', 'espèce', 'évolution', 'photosynthèse', 'respiration', 'digestion', 'climat'],
  Français: ['verbe', 'phrase', 'texte', 'roman', 'poésie', 'conjugaison', 'grammaire', 'accord', 'récit', 'personnage', 'auteur'],
  'Anglais': ['verb', 'tense', 'english', 'sentence', 'simple past', 'present perfect', 'vocabulary'],
  Philosophie: ['philosoph', 'conscience', 'vérité', 'liberté', 'raison', 'descartes', 'kant', 'morale', 'existence'],
  'Économie-Gestion': ['marché', 'inflation', 'économie', 'entreprise', 'pib', 'chômage', 'offre', 'demande', 'monnaie', 'croissance'],
  Géographie: ['climat', 'relief', 'population', 'urbain', 'migrat', 'territoire', 'rural', 'mondialis'],
};

const HEADING_PATTERNS = [
  /^(chapitre|partie|section|titre|leçon)\s+\d+/i,
  /^\d+(\.\d+)*[.)]?\s+\S/,
  /^[IVX]+[.)]\s+\S/,
  /^[-•*]\s*\S/,
];

const DEFINITION_RE = /([A-ZÀ-Ÿ][\wÀ-ÿ'’\- ]{2,60}?)\s+(?:est|désigne|se définit comme|correspond à)\s+(?:un|une|le|la|l'|un ensemble de|l'ensemble de|le fait de)\s+([^.;]{10,220})/g;
const DATE_RE = /\b(?:\d{1,2}\s+)?(?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+\d{4}\b|\b1[0-9]{3}\b|\b20[0-9]{2}\b/gi;
const NUMBER_RE = /\b\d+(?:[,.]\d+)?\s*(?:%|km|kg|kg\/|m\b|cm|mm|°C|°|euros?|€|secondes?|minutes?|heures?|ans?)/gi;

function looksLikeHeading(line: string): boolean {
  const t = line.trim();
  if (t.length < 3 || t.length > 90) return false;
  if (/[.!?;:]$/.test(t) && !/^\d/.test(t)) return false;
  if (HEADING_PATTERNS.some((p) => p.test(t))) return true;
  const words = t.split(/\s+/);
  return words.length <= 8 && t === t.toUpperCase() && /[A-ZÀ-Ÿ]{2,}/.test(t);
}

function guessSubject(text: string): string {
  const lower = text.toLowerCase();
  let best = 'Général';
  let bestScore = 0;
  for (const [subject, keywords] of Object.entries(SUBJECT_KEYWORDS)) {
    const score = keywords.reduce((acc, kw) => acc + (lower.includes(kw) ? 1 : 0), 0);
    if (score > bestScore) {
      best = subject;
      bestScore = score;
    }
  }
  return best;
}

function unique<T>(items: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const k = key(item).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function extractConcepts(content: string): AnalyzedConcept[] {
  const concepts: AnalyzedConcept[] = [];
  for (const match of content.matchAll(DEFINITION_RE)) {
    concepts.push({ term: match[1].trim(), definition: `${match[2].trim()}.` });
  }
  return unique(concepts, (c) => c.term).slice(0, 8);
}

function extractFacts(content: string): string[] {
  const dates = content.match(DATE_RE) ?? [];
  const numbers = content.match(NUMBER_RE) ?? [];
  const facts = [...dates, ...numbers].map((f) => f.trim());
  return [...new Set(facts)].slice(0, 8);
}

function firstSentence(content: string): string {
  const m = content.match(/[^.!?\n]{15,240}[.!?]/);
  return m ? m[0].trim() : content.trim().slice(0, 180);
}

/**
 * Analyse locale déterministe d'un texte collé : détection du titre,
 * de la matière probable, découpage en chapitres, extraction des
 * définitions et des faits. Aucun contenu n'est inventé : tout est
 * extrait du texte fourni. L'analyse IA (Mistral) prendra le relais
 * en Phase 9 derrière la même interface.
 */
export function analyzeText(rawText: string): AnalysisResult {
  const text = rawText.replace(/\r\n?/g, '\n').trim();
  const lines = text.split('\n').map((l) => l.trim());
  const nonEmpty = lines.filter(Boolean);

  const headingIdx = nonEmpty
    .map((line, i) => (looksLikeHeading(line) ? i : -1))
    .filter((i) => i >= 0 && i < nonEmpty.length - 1);

  let title = nonEmpty[0] ?? 'Cours sans titre';
  if (headingIdx.length > 0 && headingIdx[0] === 0) {
    title = nonEmpty[0];
  }
  title = title.replace(/^#+\s*/, '').slice(0, 90);

  const ambiguities: string[] = [];
  const chapters: AnalyzedChapter[] = [];

  if (headingIdx.length >= 2) {
    if (headingIdx[0] === 0) headingIdx.shift();
    headingIdx.forEach((start, idx) => {
      const end = idx + 1 < headingIdx.length ? headingIdx[idx + 1] : nonEmpty.length;
      const chapterLines = nonEmpty.slice(start + 1, end);
      const content = chapterLines.join('\n').trim();
      if (content.length < 20) return;
      chapters.push({
        title: nonEmpty[start].slice(0, 90),
        summary: firstSentence(content),
        content,
        concepts: extractConcepts(content),
        facts: extractFacts(content),
      });
    });
  } else {
    // Pas de titres détectés : découpage par blocs de paragraphes.
    const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter((p) => p.length > 30);
    const blocks = paragraphs.length >= 2 ? paragraphs : chunkSentences(text);
    const perChapter = Math.max(1, Math.ceil(blocks.length / Math.min(5, Math.max(1, blocks.length))));
    for (let i = 0; i < blocks.length; i += perChapter) {
      const content = blocks.slice(i, i + perChapter).join('\n\n');
      chapters.push({
        title: `Partie ${chapters.length + 1}`,
        summary: firstSentence(content),
        content,
        concepts: extractConcepts(content),
        facts: extractFacts(content),
      });
    }
    if (headingIdx.length <= 1) {
      ambiguities.push('Aucun titre de section clair détecté : le texte a été découpé en parties automatiques. Tu peux renommer chaque chapitre avant de valider.');
    }
  }

  if (chapters.length === 0) {
    chapters.push({ title: 'Contenu complet', summary: firstSentence(text), content: text, concepts: extractConcepts(text), facts: extractFacts(text) });
    ambiguities.push('Texte très court : une seule partie a été créée.');
  }

  if (chapters.length > 12) {
    ambiguities.push(`${chapters.length} sections détectées — seules les 12 premières sont reprises.`);
  }

  return {
    title,
    subject: guessSubject(text),
    analysisMode: 'local',
    chapters: chapters.slice(0, 12),
    ambiguities: [...ambiguities, ...(text.length < 200 ? ['Texte court : l\'analyse sera plus riche avec le cours complet.'] : [])],
  };
}

function chunkSentences(text: string): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const blocks: string[] = [];
  for (let i = 0; i < sentences.length; i += 4) {
    blocks.push(sentences.slice(i, i + 4).join(' '));
  }
  return blocks;
}

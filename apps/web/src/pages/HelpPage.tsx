import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/cn';

const FAQ = [
  {
    q: 'Comment fonctionne le compte de démonstration ?',
    a: "Le compte démo charge des données fictives clairement identifiées pour te faire découvrir la plateforme. Elles ne se mélangent jamais avec un compte réel : crée ton propre compte pour conserver tes données.",
  },
  {
    q: 'Mes données sont-elles en sécurité ?',
    a: "Ton mot de passe est stocké sous forme de hash cryptographique (scrypt), jamais en clair. Les sessions utilisent des cookies httpOnly. Tes cours et tes résultats restent privés : personne d'autre ne peut y accéder.",
  },
  {
    q: 'Quand pourrai-je ajouter mes cours ?',
    a: "La création de cours (texte, PDF, photos) arrive en Phase 3 du plan de développement. Chaque phase est livrée et validée une par une — l'aperçu du plan est visible sur la page d'accueil du dépôt.",
  },
  {
    q: 'Comment fonctionne le système de niveaux ?',
    a: "Chaque action pédagogique validée (leçon, exercice, chapitre) rapporte des XP. Les XP font progresser ton niveau : Débutant, Explorateur, Apprenti, Érudit, Expert, Maître, Grand Maître, Légende. Le système complet arrive en Phase 5.",
  },
  {
    q: 'Puis-je changer de thème ?',
    a: "Oui : Paramètres → Apparence, ou l'icône lune/soleil en haut de l'écran. Ton choix est enregistré dans ton compte.",
  },
  {
    q: 'Comment supprimer mon compte ?',
    a: "La suppression et l'export complets des données personnelles sont prévus au programme (spec §21). Ils seront disponibles dans les Paramètres dès que les données pédagogiques seront en place.",
  },
];

/** Centre d'aide — questions fréquentes réelles de l'application. */
export function HelpPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Centre d'aide</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Tout ce qu'il faut savoir sur ASCEND, à chaque étape du développement.
        </p>
      </div>

      <div className="space-y-2">
        {FAQ.map((item, i) => (
          <Card key={item.q} className="overflow-hidden !p-0">
            <button
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
              aria-expanded={open === i}
            >
              <span className="text-sm font-bold text-text-primary">{item.q}</span>
              <ChevronDown
                size={16}
                className={cn('shrink-0 text-text-secondary transition-transform', open === i && 'rotate-180')}
              />
            </button>
            {open === i && (
              <p className="border-t border-border px-5 py-4 text-sm leading-relaxed text-text-secondary">{item.a}</p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

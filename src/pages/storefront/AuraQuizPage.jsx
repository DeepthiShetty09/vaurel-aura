import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { getAppOrigin } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { fetchStorefrontCatalog } from '../../services/storefrontService';
import ProductCard from '../../components/common/ProductCard';

const QUIZ_STEPS = [
  {
    key: 'occasion',
    eyebrow: 'Step 01 of 04',
    question: 'Where will you wear your signature fragrance most?',
    options: [
      { label: 'Everyday Signature & Work', family: 'Aura' },
      { label: 'Midnight Galas & Date Nights', family: 'Noir' },
      { label: 'Royal Weddings & Celebrations', family: 'Oud' },
      { label: 'Sunlit Brunches & Coastal Getaways', family: 'Fresh' },
    ],
  },
  {
    key: 'mood',
    eyebrow: 'Step 02 of 04',
    question: 'Which mood resonates with your personal aura?',
    options: [
      { label: 'Luminous, Effortless & Refined', family: 'Aura' },
      { label: 'Mysterious, Bold & Magnetic', family: 'Noir' },
      { label: 'Regal, Warm & Opulent', family: 'Oud' },
      { label: 'Romantic, Soft & Graceful', family: 'Bloom' },
    ],
  },
  {
    key: 'notes',
    eyebrow: 'Step 03 of 04',
    question: 'Which olfactory accords draw you in instantly?',
    options: [
      { label: 'Saffron, Iris & Skin Musk', family: 'Aura' },
      { label: 'Black Cardamom, Plum & Patchouli', family: 'Noir' },
      { label: 'Agarwood, Leather & Amber Resin', family: 'Oud' },
      { label: 'Damask Rose, Peony & Bergamot', family: 'Bloom' },
    ],
  },
  {
    key: 'intensity',
    eyebrow: 'Step 04 of 04',
    question: 'How strong should your sillage trail be?',
    options: [
      { label: 'Intimate Second-Skin Glow', family: 'Aura' },
      { label: 'Crisp & Breezy Refreshment', family: 'Fresh' },
      { label: 'Commanding Extrait Projection', family: 'Noir' },
      { label: 'Deep, Long-Wearing Oil / Attar', family: 'Oud' },
    ],
  },
];

const FAMILY_DESCRIPTIONS = {
  Aura: 'Luminous, ethereal, and deeply personal—warm saffron, iris butter, and skin musk designed to adapt to your chemistry.',
  Noir: 'Dark, magnetic, and unapologetically bold—spiced black cardamom, smoked plum, and midnight patchouli.',
  Oud: 'Regal heritage luxury—Assam agarwood, golden labdanum, and warm sandalwood built for commanding presence.',
  Bloom: 'Romantic, dewy, and refined—Damask rose petals layered over sunlit jasmine and white musk.',
  Fresh: 'Crisp coastal sea breeze—Calabrian bergamot, coastal neroli, and mineral driftwood.',
};

export default function AuraQuizPage() {
  const { user } = useAuth();
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [recommendedFamily, setRecommendedFamily] = useState(null);
  const [products, setProducts] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchStorefrontCatalog().then((res) => setProducts(res.products || []));
  }, []);

  async function selectOption(option) {
    const currentStep = QUIZ_STEPS[stepIdx];
    const nextAnswers = { ...answers, [currentStep.key]: option };
    setAnswers(nextAnswers);

    if (stepIdx < QUIZ_STEPS.length - 1) {
      setStepIdx((i) => i + 1);
      return;
    }

    const scores = {};
    Object.values(nextAnswers).forEach((ans) => {
      scores[ans.family] = (scores[ans.family] || 0) + 1;
    });
    const winner =
      Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Aura';
    setRecommendedFamily(winner);

    if (isSupabaseConfigured) {
      await supabase.from('aura_quiz_results').insert({
        user_id: user?.id || null,
        answers: nextAnswers,
        recommended_family: winner,
      });
    }
  }

  function resetQuiz() {
    setStepIdx(0);
    setAnswers({});
    setRecommendedFamily(null);
    setCopied(false);
  }

  function shareResult() {
    const shareOrigin = getAppOrigin();
    const text = `My VAUREL AURA Scent Profile is "${recommendedFamily}" — Discover yours at ${shareOrigin}/aura-quiz`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  const matchedProducts = recommendedFamily
    ? products.filter(
        (p) =>
          p.scent_families?.name?.toLowerCase() ===
          recommendedFamily.toLowerCase()
      )
    : [];
  const displayProducts =
    matchedProducts.length > 0 ? matchedProducts.slice(0, 4) : products.slice(0, 4);

  const currentStep = QUIZ_STEPS[stepIdx];

  return (
    <div className="min-h-[80vh] bg-obsidian py-14 text-ink-on-dark md:py-20">
      <div className="container-luxury max-w-5xl">
        {!recommendedFamily ? (
          <div className="mx-auto max-w-3xl space-y-8">
            <div className="text-center space-y-2">
              <p className="eyebrow-luxury inline-flex items-center gap-1.5 text-gold">
                <Sparkles className="h-3.5 w-3.5" /> {currentStep.eyebrow}
              </p>
              <h1 className="font-serif text-3xl font-medium md:text-5xl">
                {currentStep.question}
              </h1>
            </div>

            <div className="h-1 w-full overflow-hidden rounded-full bg-border-dark">
              <div
                className="h-full bg-gold transition-all duration-300"
                style={{
                  width: `${((stepIdx + 1) / QUIZ_STEPS.length) * 100}%`,
                }}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {currentStep.options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => selectOption(opt)}
                  className="group flex items-center justify-between rounded-card border border-border-dark bg-obsidian-elevated p-6 text-left transition-all hover:border-gold hover:bg-obsidian"
                >
                  <span className="font-serif text-xl text-ink-on-dark group-hover:text-gold">
                    {opt.label}
                  </span>
                  <ArrowRight className="h-4 w-4 text-gold opacity-60 group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            <div className="rounded-card border border-gold/50 bg-gradient-to-br from-obsidian-elevated via-obsidian to-[#1E1710] p-8 text-center shadow-floating-bar md:p-12">
              <p className="eyebrow-luxury text-gold">Your Signature Aura Match</p>
              <h1 className="mt-2 font-serif text-5xl font-medium text-gold italic md:text-6xl">
                VAUREL {recommendedFamily.toUpperCase()}
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-on-dark-muted">
                {FAMILY_DESCRIPTIONS[recommendedFamily] ||
                  FAMILY_DESCRIPTIONS.Aura}
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={shareResult} className="btn-gold gap-2">
                  <Share2 className="h-4 w-4" />
                  {copied ? 'Aura Card Copied!' : 'Share My Aura Card'}
                </button>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="btn-outline-gold gap-2"
                >
                  <RotateCcw className="h-4 w-4" /> Retake Quiz
                </button>
              </div>
            </div>

            <div>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-serif text-3xl font-medium">
                  Curated For Your Aura
                </h2>
                <Link
                  to={`/shop?family=${recommendedFamily.toLowerCase()}`}
                  className="text-xs font-semibold uppercase tracking-[0.1em] text-gold hover:underline"
                >
                  Explore Full Collection →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {displayProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    variant="dark"
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { MobileContainer } from "@/components/layout/MobileContainer";
import { Sidebar } from "@/components/layout/Sidebar";
import { useLocalStore } from "@/hooks/use-local-store";
import { ChevronRight, Play, X, Clock, Plus, ChefHat, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// ─── Sample video clips ────────────────────────────────────────────────────────
type Clip = {
  id: number;
  title: string;
  duration: string;
  platform: "tiktok" | "youtube" | "instagram";
  thumb: string;
  recipe: {
    intro: string;
    ingredients: string[];
    steps: string[];
    time: string;
    servings: number;
  };
};

const PLATFORM_BADGE: Record<Clip["platform"], { label: string; color: string }> = {
  tiktok:    { label: "TikTok",    color: "bg-black/70 text-white" },
  youtube:   { label: "YouTube",   color: "bg-red-600/80 text-white" },
  instagram: { label: "Instagram", color: "bg-pink-600/80 text-white" },
};

const SAMPLE_CLIPS: Clip[] = [
  {
    id: 1,
    title: "3-Ingredient Tomato Pasta",
    duration: "0:45",
    platform: "tiktok",
    thumb: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=600&fit=crop",
    recipe: {
      intro: "A viral TikTok pasta that's creamy, rich and ready in under 10 minutes.",
      ingredients: ["400g pasta", "Cherry tomatoes (400g)", "3 tbsp butter", "Parmesan to taste", "Basil leaves", "Salt & pepper"],
      steps: [
        "Boil pasta in salted water until al dente.",
        "In a pan, melt butter and add halved cherry tomatoes.",
        "Cook on medium heat for 5 min until tomatoes burst.",
        "Add drained pasta and toss well.",
        "Finish with Parmesan and fresh basil.",
      ],
      time: "10 min",
      servings: 2,
    },
  },
  {
    id: 2,
    title: "Egg Fried Rice (60 sec)",
    duration: "0:58",
    platform: "youtube",
    thumb: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=600&fit=crop",
    recipe: {
      intro: "Restaurant-style egg fried rice you can make at home with leftover rice.",
      ingredients: ["2 cups cooked rice (cold)", "3 eggs", "2 tbsp soy sauce", "1 tbsp sesame oil", "Green onion", "Garlic (2 cloves)", "Vegetable oil"],
      steps: [
        "Heat wok or pan until very hot, add oil.",
        "Fry minced garlic for 30 seconds.",
        "Add cold rice and press flat — let it crisp.",
        "Push rice aside, scramble eggs in the gap.",
        "Mix everything together with soy sauce and sesame oil.",
        "Top with green onion and serve.",
      ],
      time: "8 min",
      servings: 2,
    },
  },
  {
    id: 3,
    title: "Butter Board Trend",
    duration: "0:42",
    platform: "instagram",
    thumb: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=600&fit=crop",
    recipe: {
      intro: "The Instagram butter board that everyone is obsessed with — perfect for entertaining.",
      ingredients: ["250g room-temp butter", "Flaky sea salt", "Honey", "Thyme sprigs", "Lemon zest", "Crusty bread to serve"],
      steps: [
        "Spread softened butter generously on a wooden board.",
        "Drizzle honey over the butter in a zigzag.",
        "Sprinkle flaky salt and add thyme sprigs.",
        "Grate lemon zest over the top.",
        "Serve immediately with sliced crusty bread.",
      ],
      time: "5 min",
      servings: 4,
    },
  },
  {
    id: 4,
    title: "Cucumber Feta Salad",
    duration: "0:35",
    platform: "tiktok",
    thumb: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=600&fit=crop",
    recipe: {
      intro: "A refreshing 5-minute salad that's crunchy, salty and absolutely addictive.",
      ingredients: ["2 cucumbers", "200g feta cheese", "Kalamata olives", "Red onion (½)", "Olive oil (3 tbsp)", "Oregano", "Lemon juice"],
      steps: [
        "Slice cucumbers into thick rounds.",
        "Thinly slice red onion and soak in cold water 5 min.",
        "Combine cucumbers, olives and drained onion.",
        "Crumble feta generously on top.",
        "Drizzle with olive oil and lemon juice.",
        "Season with oregano, salt and pepper.",
      ],
      time: "5 min",
      servings: 3,
    },
  },
];

// ─── Recipe suggestions for expiring items ────────────────────────────────────
const RECIPE_MAP: Record<string, { name: string; emoji: string; time: string; steps: string[] }> = {
  milk:       { name: "Creamy Potato Soup",    emoji: "🍲", time: "20 min", steps: ["Dice 3 potatoes, boil until soft.", "Blend with 1 cup milk and butter.", "Season and top with chives."] },
  cheese:     { name: "Grilled Cheese Sandwich", emoji: "🥪", time: "8 min",  steps: ["Butter two bread slices.", "Layer cheese generously.", "Grill on low heat until golden on both sides."] },
  butter:     { name: "Brown Butter Pasta",    emoji: "🍝", time: "15 min", steps: ["Boil pasta al dente.", "Melt butter until golden brown and nutty.", "Toss pasta in brown butter with sage."] },
  tomatoes:   { name: "Fresh Bruschetta",      emoji: "🍅", time: "10 min", steps: ["Dice tomatoes, mix with garlic and basil.", "Toast bread slices.", "Rub garlic on toast, top with tomato mix."] },
  eggs:       { name: "Classic Shakshuka",     emoji: "🥚", time: "20 min", steps: ["Sauté onion and peppers in oil.", "Add crushed tomatoes and spices.", "Make wells, crack eggs in, cover and cook."] },
  cucumber:   { name: "Tzatziki Dip",          emoji: "🥒", time: "10 min", steps: ["Grate cucumber and squeeze out water.", "Mix with Greek yogurt, garlic and dill.", "Drizzle olive oil and serve cold."] },
  bread:      { name: "French Toast",          emoji: "🍞", time: "10 min", steps: ["Whisk egg with milk and cinnamon.", "Dip bread slices and coat well.", "Pan-fry until golden, top with honey."] },
  onion:      { name: "French Onion Soup",     emoji: "🧅", time: "35 min", steps: ["Caramelize sliced onions 25 min.", "Add beef broth and thyme, simmer.", "Top with toast and melted cheese."] },
  yogurt:     { name: "Yogurt Parfait",        emoji: "🫙", time: "5 min",  steps: ["Layer yogurt in a glass.", "Add granola and fresh fruit.", "Drizzle honey on top."] },
  sourdough:  { name: "Avocado Toast",         emoji: "🥑", time: "8 min",  steps: ["Toast bread until crispy.", "Mash avocado with lemon and salt.", "Top with chili flakes and seeds."] },
};

function getRecipeForItem(name: string) {
  const lower = name.toLowerCase();
  for (const [key, recipe] of Object.entries(RECIPE_MAP)) {
    if (lower.includes(key)) return recipe;
  }
  return {
    name: `Quick ${name} Dish`,
    emoji: "🍳",
    time: "15 min",
    steps: [
      `Prepare ${name} by washing and cutting as needed.`,
      "Sauté with olive oil, garlic, salt and pepper.",
      "Serve hot as a side dish or over rice.",
    ],
  };
}

// ─── Platform icon component ──────────────────────────────────────────────────
function PlatformBadge({ platform }: { platform: Clip["platform"] }) {
  const { label, color } = PLATFORM_BADGE[platform];
  return (
    <span className={cn("text-[9px] font-bold px-1.5 py-0.5 rounded-full", color)}>
      {label}
    </span>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export function FoodyPage() {
  const { storageItems } = useLocalStore();

  // Expiring items (≤ 7 days)
  const expiringItems = storageItems
    .filter(i => (i.daysLeft ?? 99) <= 7)
    .sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99));

  // Video clip state
  const [clips] = useState<Clip[]>(SAMPLE_CLIPS);
  const [expandedGallery, setExpandedGallery] = useState(false);
  const [selectedClip, setSelectedClip] = useState<Clip | null>(null);

  // Recipe detail state
  const [selectedRecipeItem, setSelectedRecipeItem] = useState<typeof expiringItems[0] | null>(null);

  return (
    <MobileContainer>
      <Header title="Foody 🍳" />
      <Sidebar />

      <main className="flex-1 overflow-y-auto pb-28 hide-scrollbar">

        {/* ══════════════ VIDEO CLIPS BANNER ══════════════ */}
        <section className="px-4 pt-4">
          {/* Banner header */}
          <div
            className="flex items-center justify-between mb-3 cursor-pointer"
            onClick={() => setExpandedGallery(true)}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center">
                <Play className="w-4 h-4 text-primary fill-primary" />
              </div>
              <div>
                <p className="text-sm font-bold text-white leading-tight">Saved Clips</p>
                <p className="text-[10px] text-white/35">{clips.length} videos saved</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={e => { e.stopPropagation(); }}
                className="w-7 h-7 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center"
              >
                <Plus className="w-3.5 h-3.5 text-primary" />
              </button>
              <ChevronRight className="w-4 h-4 text-white/30" />
            </div>
          </div>

          {/* Compact horizontal scroll */}
          <div
            className="flex gap-3 overflow-x-auto hide-scrollbar pb-1 cursor-pointer"
            onClick={() => setExpandedGallery(true)}
          >
            {clips.map(clip => (
              <div key={clip.id} className="flex-shrink-0 relative w-28 h-44 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                <img src={clip.thumb} alt={clip.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30" />
                {/* Play icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                  </div>
                </div>
                {/* Duration */}
                <div className="absolute bottom-2 left-2 right-2">
                  <p className="text-[10px] text-white font-semibold line-clamp-2 leading-tight mb-1">{clip.title}</p>
                  <div className="flex items-center justify-between">
                    <PlatformBadge platform={clip.platform} />
                    <span className="text-[9px] text-white/70 flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" />{clip.duration}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* Add new clip card */}
            <div className="flex-shrink-0 w-28 h-44 rounded-2xl border border-dashed border-white/15 flex flex-col items-center justify-center gap-2 bg-white/[0.03]">
              <div className="w-9 h-9 rounded-full bg-white/8 border border-white/15 flex items-center justify-center">
                <Plus className="w-4 h-4 text-white/40" />
              </div>
              <p className="text-[9px] text-white/30 text-center leading-tight px-1">Add TikTok / YouTube / Reel</p>
            </div>
          </div>
        </section>

        {/* ══════════════ EXPIRING RECIPES ══════════════ */}
        <section className="px-4 mt-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-orange-500/15 border border-orange-500/25 flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-orange-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">Cook Before It Expires</p>
              <p className="text-[10px] text-white/35">Recipes using your soon-to-expire items</p>
            </div>
          </div>

          {expiringItems.length === 0 ? (
            <div className="bg-card border border-white/8 rounded-2xl p-6 text-center">
              <p className="text-2xl mb-2">✅</p>
              <p className="text-sm font-semibold text-white">Everything is fresh!</p>
              <p className="text-xs text-white/35 mt-1">No items expiring in the next 7 days</p>
            </div>
          ) : (
            <div className="space-y-3">
              {expiringItems.slice(0, 6).map(item => {
                const recipe = getRecipeForItem(item.name);
                const isUrgent = (item.daysLeft ?? 99) <= 2;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "rounded-2xl border overflow-hidden",
                      isUrgent
                        ? "bg-gradient-to-r from-red-950/40 to-card border-red-500/20"
                        : "bg-gradient-to-r from-amber-950/30 to-card border-amber-500/15"
                    )}
                  >
                    <div className="p-3.5 flex items-center gap-3">
                      <span className="text-2xl flex-shrink-0">{item.emoji ?? "🥫"}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-sm font-bold text-white truncate">{item.name}</p>
                          <span className={cn(
                            "text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0",
                            isUrgent ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-400"
                          )}>
                            {isUrgent ? "URGENT" : "SOON"} • {item.daysLeft}d
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{recipe.emoji}</span>
                          <p className="text-xs text-white/55 truncate">{recipe.name}</p>
                          <span className="text-[10px] text-white/30 flex items-center gap-0.5 flex-shrink-0">
                            <Clock className="w-2.5 h-2.5" />{recipe.time}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedRecipeItem(item)}
                        className={cn(
                          "flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95",
                          isUrgent
                            ? "bg-red-500 text-white shadow-lg shadow-red-500/25"
                            : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                        )}
                      >
                        Recipe
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

      </main>

      {/* ════════════════════════════════════════════════
          EXPANDED GALLERY OVERLAY
      ════════════════════════════════════════════════ */}
      <AnimatePresence>
        {expandedGallery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-background flex flex-col"
          >
            {/* Gallery header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-white/8 flex-shrink-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setExpandedGallery(false)}
                  className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center"
                >
                  <ArrowLeft className="w-4 h-4 text-white" />
                </button>
                <div>
                  <p className="text-sm font-bold text-white">Saved Clips</p>
                  <p className="text-[10px] text-white/35">{clips.length} videos</p>
                </div>
              </div>
              <button className="flex items-center gap-1.5 bg-primary/15 border border-primary/25 text-primary text-xs font-bold px-3 py-1.5 rounded-full">
                <Plus className="w-3 h-3" /> Add Clip
              </button>
            </div>

            {/* Grid */}
            <div className="flex-1 overflow-y-auto hide-scrollbar p-4">
              <div className="grid grid-cols-2 gap-3">
                {clips.map(clip => (
                  <button
                    key={clip.id}
                    onClick={() => { setSelectedClip(clip); setExpandedGallery(false); }}
                    className="relative rounded-2xl overflow-hidden border border-white/10 active:scale-95 transition-transform"
                    style={{ aspectRatio: "9/14" }}
                  >
                    <img src={clip.thumb} alt={clip.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />
                    {/* Play */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-xl">
                        <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                      </div>
                    </div>
                    {/* Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-xs text-white font-bold leading-snug mb-1.5">{clip.title}</p>
                      <div className="flex items-center justify-between">
                        <PlatformBadge platform={clip.platform} />
                        <span className="text-[9px] text-white/60 flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" />{clip.duration}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}

                {/* Add card */}
                <button
                  className="rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 bg-white/[0.02] active:bg-white/5 transition-colors"
                  style={{ aspectRatio: "9/14" }}
                >
                  <div className="w-12 h-12 rounded-full bg-white/8 border border-white/15 flex items-center justify-center">
                    <Plus className="w-5 h-5 text-white/30" />
                  </div>
                  <p className="text-[10px] text-white/25 text-center px-2 leading-relaxed">Paste a TikTok, YouTube or Instagram link</p>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════
          VIDEO DETAIL BOTTOM SHEET
      ════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selectedClip && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-black"
              onClick={() => setSelectedClip(null)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="absolute inset-x-0 bottom-0 z-50 bg-[#0d1a16] rounded-t-3xl overflow-hidden"
              style={{ maxHeight: "92%" }}
            >
              {/* Video thumbnail with play */}
              <div className="relative w-full" style={{ aspectRatio: "16/9" }}>
                <img src={selectedClip.thumb} alt={selectedClip.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-2xl">
                    <Play className="w-7 h-7 text-white fill-white ml-1" />
                  </div>
                </div>
                {/* Close */}
                <button
                  onClick={() => setSelectedClip(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
                {/* Platform + duration */}
                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                  <PlatformBadge platform={selectedClip.platform} />
                  <span className="text-[10px] text-white/70 flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3" />{selectedClip.duration}
                  </span>
                </div>
              </div>

              {/* Recipe content */}
              <div className="overflow-y-auto hide-scrollbar" style={{ maxHeight: "55vh" }}>
                <div className="px-5 pt-4 pb-8">
                  <h2 className="text-lg font-bold text-white mb-1">{selectedClip.title}</h2>
                  <p className="text-sm text-white/50 mb-4">{selectedClip.recipe.intro}</p>

                  <div className="flex gap-3 mb-4">
                    <div className="bg-primary/10 border border-primary/20 rounded-xl px-3 py-2 text-center flex-1">
                      <p className="text-xs text-white/40">Time</p>
                      <p className="text-sm font-bold text-primary">{selectedClip.recipe.time}</p>
                    </div>
                    <div className="bg-primary/10 border border-primary/20 rounded-xl px-3 py-2 text-center flex-1">
                      <p className="text-xs text-white/40">Servings</p>
                      <p className="text-sm font-bold text-primary">{selectedClip.recipe.servings}</p>
                    </div>
                  </div>

                  <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Ingredients</h3>
                  <div className="space-y-1.5 mb-4">
                    {selectedClip.recipe.ingredients.map((ing, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                        <p className="text-sm text-white/80">{ing}</p>
                      </div>
                    ))}
                  </div>

                  <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-2">Instructions</h3>
                  <div className="space-y-3">
                    {selectedClip.recipe.steps.map((step, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-primary/15 border border-primary/25 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <p className="text-sm text-white/75 leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════════════
          EXPIRING RECIPE DETAIL SHEET
      ════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selectedRecipeItem && (() => {
          const recipe = getRecipeForItem(selectedRecipeItem.name);
          const isUrgent = (selectedRecipeItem.daysLeft ?? 99) <= 2;
          return (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-50 bg-black"
                onClick={() => setSelectedRecipeItem(null)}
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 28, stiffness: 280 }}
                className="absolute inset-x-0 bottom-0 z-50 bg-[#0d1a16] rounded-t-3xl overflow-hidden"
                style={{ maxHeight: "88%" }}
              >
                {/* Header */}
                <div className={cn(
                  "px-5 pt-5 pb-4 border-b border-white/8",
                  isUrgent ? "bg-gradient-to-r from-red-950/50 to-transparent" : "bg-gradient-to-r from-amber-950/40 to-transparent"
                )}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{selectedRecipeItem.emoji ?? "🥫"}</span>
                      <div>
                        <p className="text-base font-bold text-white">{selectedRecipeItem.name}</p>
                        <span className={cn(
                          "text-[9px] font-bold px-2 py-0.5 rounded-full",
                          isUrgent ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-400"
                        )}>
                          {isUrgent ? "🔴 URGENT" : "🟡 EXPIRING SOON"} • {selectedRecipeItem.daysLeft} days left
                        </span>
                      </div>
                    </div>
                    <button onClick={() => setSelectedRecipeItem(null)}
                      className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </div>

                {/* Recipe */}
                <div className="overflow-y-auto hide-scrollbar px-5 pt-4 pb-8" style={{ maxHeight: "70vh" }}>
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-2xl">{recipe.emoji}</span>
                    <div>
                      <p className="text-base font-bold text-white">{recipe.name}</p>
                      <p className="text-xs text-white/40 flex items-center gap-1">
                        <Clock className="w-3 h-3" />{recipe.time}
                      </p>
                    </div>
                  </div>

                  <div className="bg-primary/8 border border-primary/15 rounded-xl p-3 mb-4">
                    <p className="text-xs text-white/60 leading-relaxed">
                      💡 Use your <span className="text-white font-semibold">{selectedRecipeItem.name}</span> before it expires — this recipe is perfect for it!
                    </p>
                  </div>

                  <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2">How to make it</h3>
                  <div className="space-y-3">
                    {recipe.steps.map((step, i) => (
                      <div key={i} className="flex gap-3">
                        <span className="w-6 h-6 rounded-full bg-primary/15 border border-primary/25 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <p className="text-sm text-white/75 leading-relaxed">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </>
          );
        })()}
      </AnimatePresence>
    </MobileContainer>
  );
}

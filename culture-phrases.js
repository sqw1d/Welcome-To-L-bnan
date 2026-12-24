const LEBANESE_PHRASES = [
  {
    arabic: "مرحبا",
    transliteration: "Marhaba",
    meaning: "Hello / Welcome — the warmest everyday greeting.",
  },
  {
    arabic: "يعطيك العافية",
    transliteration: "Ya'tik el afye",
    meaning: "May God give you strength — said to someone working or cooking.",
  },
  {
    arabic: "صحتين",
    transliteration: "Sahtein",
    meaning: "To your health (twice) — said before or during a meal.",
  },
  {
    arabic: "يلا",
    transliteration: "Yalla",
    meaning: "Let's go — used for road trips, errands, and spontaneity.",
  },
];

document.addEventListener("DOMContentLoaded", () => {
  const arabicEl = document.getElementById("phraseArabic");
  const titleEl = document.getElementById("phraseTranslit");
  const meaningEl = document.getElementById("phraseMeaning");
  const nextBtn = document.getElementById("nextPhraseBtn");

  if (!arabicEl || !titleEl || !meaningEl || !nextBtn) return;

  // Pick a deterministic daily phrase, then cycle on click
  const dayIndex = Math.floor(Date.now() / 86400000) % LEBANESE_PHRASES.length;
  let currentIndex = dayIndex;

  function renderPhrase(index) {
    const item = LEBANESE_PHRASES[index];
    arabicEl.textContent = item.arabic;
    titleEl.textContent = item.transliteration;
    meaningEl.textContent = item.meaning;
  }

  renderPhrase(currentIndex);

  nextBtn.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % LEBANESE_PHRASES.length;
    renderPhrase(currentIndex);
  });
});
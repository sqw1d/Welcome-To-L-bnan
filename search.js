const SEARCH_TARGETS = [
  { label: "Beirut", url: "beirut.html", keywords: ["beirut", "downtown", "corniche"] },
  { label: "Byblos Castle", url: "byblos.html#byblos-castle", keywords: ["byblos castle", "castle", "byblos"] },
  { label: "Baalbek — Bacchus Temple", url: "baalbek.html#bacchus-temple", keywords: ["baalbek", "bacchus", "jupiter", "temple"] },
  { label: "Tripoli", url: "tripoli.html", keywords: ["tripoli", "mamluk", "el-mina"] },
  { label: "Anjar", url: "anjar.html", keywords: ["anjar", "umayyad", "ruins"] },
  { label: "Chouf Cedar Reserve", url: "chouf.html#cedar-reserve", keywords: ["chouf", "cedar", "beiteddine"] },
  { label: "Places", url: "places.html", keywords: ["places", "destination", "location"] },
  { label: "Animation", url: "animation.html", keywords: ["animation", "activity", "activities", "fun"] },
  { label: "History", url: "history.html", keywords: ["history", "past", "story"] },
  { label: "About Us", url: "aboutUs.html", keywords: ["about", "team", "who"] },
  { label: "Contact Us", url: "contactUs.html", keywords: ["contact", "email", "reach"] },
];

function handleSearch(event) {
  event.preventDefault();
  const input = document.getElementById("searchInput");
  const query = input.value.toLowerCase().trim();

  const match = SEARCH_TARGETS.find((item) =>
    item.keywords.some((kw) => query.includes(kw) || kw.includes(query))
  );

  if (match) {
    window.location.href = match.url;
  } else {
    alert('No results found. Try "Beirut", "Byblos Castle", "Baalbek", or "Chouf".');
  }
}
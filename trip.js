const STORAGE_KEY = "lbnan_saved_trips";

// Read saved items from localStorage
function getSavedTrips() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Save updated array back to localStorage
function saveTrips(trips) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
}

// Toggle a place in or out of the saved list
function toggleTrip(item) {
  const trips = getSavedTrips();
  const exists = trips.some((t) => t.id === item.id);

  const updated = exists
    ? trips.filter((t) => t.id !== item.id)
    : [...trips, item];

  saveTrips(updated);
  updateTripButtons();
  renderSavedTripsList();
}

// Sync every save button on the page with localStorage state
function updateTripButtons() {
  const savedIds = new Set(getSavedTrips().map((t) => t.id));

  document.querySelectorAll(".save-trip-btn").forEach((btn) => {
    const id = btn.dataset.tripId;
    const isSaved = savedIds.has(id);

    btn.classList.toggle("saved", isSaved);
    btn.setAttribute("aria-pressed", String(isSaved));
    btn.textContent = isSaved ? "Saved" : "Save to Trip";
  });
}

// Render the saved itinerary safely using textContent (no innerHTML XSS risk)
function renderSavedTripsList() {
  const container = document.getElementById("savedTripsList");
  if (!container) return;

  const trips = getSavedTrips();
  container.replaceChildren();

  if (trips.length === 0) {
    const empty = document.createElement("p");
    empty.className = "trip-empty";
    empty.textContent = "No saved stops yet. Click \"Save to Trip\" on any destination or activity.";
    container.appendChild(empty);
    return;
  }

  trips.forEach((trip) => {
    const row = document.createElement("div");
    row.className = "saved-trip-item";

    const link = document.createElement("a");
    link.href = trip.url;
    link.textContent = trip.title;

    const meta = document.createElement("span");
    meta.className = "trip-city";
    meta.textContent = trip.city;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-trip-btn";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => toggleTrip(trip));

    row.append(link, meta, removeBtn);
    container.appendChild(row);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Attach click handlers to all save buttons
  document.querySelectorAll(".save-trip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleTrip({
        id: btn.dataset.tripId,
        title: btn.dataset.tripTitle,
        city: btn.dataset.tripCity || "",
        url: btn.dataset.tripUrl || window.location.pathname.split("/").pop(),
      });
    });
  });

  // Optional "Clear All" button
  const clearBtn = document.getElementById("clearTripsBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      saveTrips([]);
      updateTripButtons();
      renderSavedTripsList();
    });
  }

  updateTripButtons();
  renderSavedTripsList();
});
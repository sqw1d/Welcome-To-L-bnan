(() => {
  const STORAGE_KEY = "lbnan_activity_bookmarks_v1";

  function loadBookmarks() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function saveBookmarks(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function initBookmarkButtons() {
    const buttons = document.querySelectorAll(".bookmark-btn");
    if (!buttons.length) return;

    let bookmarks = loadBookmarks();

    const syncButtons = () => {
      const ids = new Set(bookmarks.map((b) => b.id));
      buttons.forEach((btn) => {
        const active = ids.has(btn.dataset.activityId);
        btn.classList.toggle("is-bookmarked", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.textContent = active ? "Bookmarked" : "Bookmark";
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();

        const item = {
          id: btn.dataset.activityId,
          title: btn.dataset.activityTitle,
          place: btn.dataset.placeName,
          url: btn.dataset.placeUrl || "Places/place1.html"
        };

        const exists = bookmarks.some((b) => b.id === item.id);
        bookmarks = exists
          ? bookmarks.filter((b) => b.id !== item.id)
          : [item, ...bookmarks];

        saveBookmarks(bookmarks);
        syncButtons();
      });
    });

    syncButtons();
  }

  function initPlacesBookmarksTab() {
    const tabExplore = document.getElementById("tabExplore");
    const tabBookmarks = document.getElementById("tabBookmarks");
    const explorePanel = document.getElementById("explorePanel");
    const bookmarksPanel = document.getElementById("bookmarksPanel");
    const listEl = document.getElementById("bookmarksList");
    const countEl = document.getElementById("bookmarksCount");
    const clearBtn = document.getElementById("clearBookmarksBtn");

    if (!tabExplore || !tabBookmarks || !explorePanel || !bookmarksPanel || !listEl) return;

    const renderList = () => {
      const items = loadBookmarks();
      if (countEl) countEl.textContent = String(items.length);
      listEl.innerHTML = "";

      if (!items.length) {
        const empty = document.createElement("li");
        empty.className = "bookmark-item bookmark-item--empty";
        empty.textContent = "No bookmarked activities yet. Open Beirut, Byblos, Baalbek, Tripoli, Anjar, or Chouf to save stops.";
        listEl.appendChild(empty);
        return;
      }

      items.forEach((item) => {
        const li = document.createElement("li");
        li.className = "bookmark-item";

        const info = document.createElement("div");

        const tag = document.createElement("span");
        tag.className = "bookmark-place-tag";
        tag.textContent = item.place || "Lebanon";

        const link = document.createElement("a");
        link.className = "bookmark-title-link";
        link.href = item.url || "places.html";
        link.textContent = item.title || "Saved Activity";

        info.append(tag, link);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "bookmark-remove-btn";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
          const updated = loadBookmarks().filter((b) => b.id !== item.id);
          saveBookmarks(updated);
          renderList();
        });

        li.append(info, removeBtn);
        listEl.appendChild(li);
      });
    };

    const setTab = (showBookmarks) => {
      explorePanel.hidden = showBookmarks;
      bookmarksPanel.hidden = !showBookmarks;
      tabExplore.classList.toggle("is-active", !showBookmarks);
      tabBookmarks.classList.toggle("is-active", showBookmarks);
      tabExplore.setAttribute("aria-selected", String(!showBookmarks));
      tabBookmarks.setAttribute("aria-selected", String(showBookmarks));
      if (showBookmarks) renderList();
    };

    tabExplore.addEventListener("click", () => setTab(false));
    tabBookmarks.addEventListener("click", () => setTab(true));

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        saveBookmarks([]);
        renderList();
      });
    }

    renderList();

    const params = new URLSearchParams(window.location.search);
    if (window.location.hash === "#bookmarks" || params.get("tab") === "bookmarks") {
      setTab(true);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initBookmarkButtons();
    initPlacesBookmarksTab();
  });
})();
(() => {
  const REVIEW_STORAGE_PREFIX = "lbnan_user_reviews_v1_";

  function parseJsonAttr(el, attr, fallback) {
    try {
      const parsed = JSON.parse(el.getAttribute(attr) || "null");
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function starsFromNumber(num) {
    const n = Math.max(1, Math.min(5, Number(num) || 5));
    return "★".repeat(n) + "☆".repeat(5 - n);
  }

  function initGoogleMapsLinks(body) {
    const title = body.dataset.activityTitle || "Lebanon";
    const place = body.dataset.placeName || "Lebanon";
    const lat = body.dataset.lat;
    const lng = body.dataset.lng;

    const mapUrl =
      body.dataset.googleMapsUrl ||
      (lat && lng
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${title} ${place} Lebanon`)}`);

    const reviewsUrl =
      body.dataset.googleReviewsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${title} ${place} reviews Lebanon`)}`;

    const heroLink = document.getElementById("heroGoogleMapsLink");
    const mapLink = document.getElementById("mapGoogleMapsLink");
    const reviewsLink = document.getElementById("googleReviewsExternalLink");

    if (heroLink) heroLink.href = mapUrl;
    if (mapLink) mapLink.href = mapUrl;
    if (reviewsLink) reviewsLink.href = reviewsUrl;
  }

  function initGallery(body) {
    const photos = parseJsonAttr(body, "data-photos", []);
    const stageBtn = document.getElementById("galleryStageBtn");
    const activeImg = document.getElementById("galleryActiveImg");
    const captionEl = document.getElementById("galleryCaption");
    const sourceEl = document.getElementById("gallerySource");
    const counterEl = document.getElementById("galleryCounter");
    const thumbsEl = document.getElementById("galleryThumbs");

    if (!photos.length || !activeImg || !thumbsEl) return;

    let current = 0;

    const render = (index) => {
      current = ((index % photos.length) + photos.length) % photos.length;
      const item = photos[current];
      activeImg.src = item.src;
      activeImg.alt = item.caption || "Activity photo";
      if (captionEl) captionEl.textContent = item.caption || "";
      if (sourceEl) sourceEl.textContent = item.source || "Google Maps Review";
      if (counterEl) counterEl.textContent = `${current + 1} / ${photos.length}`;

      thumbsEl.querySelectorAll(".gallery-thumb-btn").forEach((btn, i) => {
        btn.classList.toggle("is-active", i === current);
      });
    };

    thumbsEl.innerHTML = "";
    photos.forEach((p, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-thumb-btn";
      btn.setAttribute("aria-label", `View photo ${i + 1}`);
      const img = document.createElement("img");
      img.src = p.src;
      img.alt = p.caption || `Photo ${i + 1}`;
      btn.appendChild(img);
      btn.addEventListener("click", () => render(i));
      thumbsEl.appendChild(btn);
    });

    if (stageBtn) {
      stageBtn.addEventListener("click", () => render(current + 1));
    }

    render(0);
  }

  function initReviews(body) {
    const activityId = body.dataset.activityId || "activity";
    const storageKey = REVIEW_STORAGE_PREFIX + activityId;

    const googleReviews = parseJsonAttr(body, "data-google-reviews", []);
    const googleList = document.getElementById("googleReviewsList");
    const userList = document.getElementById("userReviewsList");
    const googleBadge = document.getElementById("googleCountBadge");
    const userBadge = document.getElementById("userCountBadge");

    const tabGoogle = document.getElementById("tabGoogleReviews");
    const tabUser = document.getElementById("tabUserReviews");
    const panelGoogle = document.getElementById("panelGoogleReviews");
    const panelUser = document.getElementById("panelUserReviews");

    const form = document.getElementById("addUserReviewForm");
    const nameInput = document.getElementById("reviewerName");
    const ratingInput = document.getElementById("reviewerRating");
    const textInput = document.getElementById("reviewerText");

    const loadUserReviews = () => {
      try {
        const raw = JSON.parse(localStorage.getItem(storageKey) || "[]");
        return Array.isArray(raw) ? raw : [];
      } catch {
        return [];
      }
    };

    const renderGoogle = () => {
      if (!googleList) return;
      if (googleBadge) googleBadge.textContent = String(googleReviews.length);
      googleList.innerHTML = "";
      googleReviews.forEach((r) => {
        const card = document.createElement("article");
        card.className = "single-review-card";
        card.innerHTML = `
          <div class="review-top">
            <strong>${r.author}</strong>
            <span class="stars">${r.rating || "★★★★★"}</span>
          </div>
          <p style="margin:0 0 6px;">${r.text}</p>
          <span class="review-meta">Google Maps · ${r.date || "Recent"}</span>
        `;
        googleList.appendChild(card);
      });
    };

    const renderUser = () => {
      if (!userList) return;
      const items = loadUserReviews();
      if (userBadge) userBadge.textContent = String(items.length);
      userList.innerHTML = "";

      if (!items.length) {
        userList.innerHTML = '<div class="single-review-card">No website user reviews yet. Add the first one below.</div>';
        return;
      }

      items.forEach((r) => {
        const card = document.createElement("article");
        card.className = "single-review-card";
        card.innerHTML = `
          <div class="review-top">
            <strong>${r.author}</strong>
            <span class="stars">${starsFromNumber(r.rating)}</span>
          </div>
          <p style="margin:0 0 6px;">${r.text}</p>
          <span class="review-meta">L'bnan Community · ${r.date}</span>
        `;
        userList.appendChild(card);
      });
    };

    const switchTab = (showUser) => {
      if (panelGoogle) panelGoogle.hidden = showUser;
      if (panelUser) panelUser.hidden = !showUser;
      if (tabGoogle) {
        tabGoogle.classList.toggle("is-active", !showUser);
        tabGoogle.setAttribute("aria-selected", String(!showUser));
      }
      if (tabUser) {
        tabUser.classList.toggle("is-active", showUser);
        tabUser.setAttribute("aria-selected", String(showUser));
      }
    };

    tabGoogle?.addEventListener("click", () => switchTab(false));
    tabUser?.addEventListener("click", () => switchTab(true));

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const author = nameInput?.value.trim();
      const text = textInput?.value.trim();
      const rating = Number(ratingInput?.value || 5);
      if (!author || !text) return;

      const next = [
        {
          author,
          rating,
          text,
          date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
        },
        ...loadUserReviews()
      ];
      localStorage.setItem(storageKey, JSON.stringify(next));
      form.reset();
      renderUser();
      switchTab(true);
    });

    renderGoogle();
    renderUser();
  }

  function renderSinglePinFallback(mapEl, lat, lng, title) {
    mapEl.innerHTML = `
      <div class="chart-fallback-wrap">
        <div class="chart-fallback-banner">
          <span>${title} · Single-Pin Fallback</span>
          <span>${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E</span>
        </div>
        <svg class="chart-fallback-svg" viewBox="0 0 800 360" role="img" aria-label="${title} map pin">
          <rect width="800" height="360" fill="#EFE8DA"/>
          <path d="M0,0 L160,0 Q120,140 145,250 Q165,320 120,360 L0,360 Z" fill="#C9DFEA" opacity="0.75"/>
          <circle cx="440" cy="185" r="18" fill="#B84A39" stroke="#FAF7F2" stroke-width="3"/>
          <text x="440" y="190" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="700">1</text>
          <rect x="468" y="168" rx="6" width="210" height="34" fill="#FAF7F2" stroke="#1B4D3E" stroke-width="1.5"/>
          <text x="480" y="190" fill="#12362B" font-size="13" font-weight="700">${title}</text>
        </svg>
      </div>
    `;
  }

  function initSinglePinMap(body) {
    const mapEl = document.getElementById("activityMap");
    if (!mapEl) return;

    const lat = Number(body.dataset.lat) || 33.8958;
    const lng = Number(body.dataset.lng) || 35.4735;
    const zoom = Number(body.dataset.zoom) || 16;
    const title = body.dataset.activityTitle || "Activity Location";

    if (typeof L === "undefined") {
      renderSinglePinFallback(mapEl, lat, lng, title);
      return;
    }

    const map = L.map("activityMap", { scrollWheelZoom: false }).setView([lat, lng], zoom);
    const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    });

    let tileOk = 0;
    let tileErr = 0;
    tiles.on("tileload", () => { tileOk += 1; });
    tiles.on("tileerror", () => {
      tileErr += 1;
      if (tileOk === 0 && tileErr >= 4) {
        map.remove();
        renderSinglePinFallback(mapEl, lat, lng, title);
      }
    });
    tiles.addTo(map);

    const icon = L.divIcon({
      className: "lbnan-pin-wrapper",
      html: '<div class="lbnan-pin is-active"><span>1</span></div>',
      iconSize: [26, 26],
      iconAnchor: [13, 26],
      popupAnchor: [0, -24]
    });

    L.marker([lat, lng], { icon }).addTo(map).bindPopup(`<strong>${title}</strong>`).openPopup();

    const refresh = () => map.invalidateSize({ animate: false });
    requestAnimationFrame(refresh);
    setTimeout(refresh, 250);
    window.addEventListener("resize", refresh);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    initGoogleMapsLinks(body);
    initGallery(body);
    initReviews(body);
    initSinglePinMap(body);
  });
})();
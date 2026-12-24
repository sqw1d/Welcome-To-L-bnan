(() => {
  const MAP_ID = "placeMap";

  function createPinIcon(index) {
    return L.divIcon({
      className: "lbnan-pin-wrapper",
      html: `<div class="lbnan-pin" data-pin-index="${index}"><span>${index + 1}</span></div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 26],
      popupAnchor: [0, -24]
    });
  }

  function renderChartFallback(mapEl, pins, placeName, activityCards, setActiveCard) {
    if (mapEl.dataset.fallbackRendered === "1") return;
    mapEl.dataset.fallbackRendered = "1";

    const lats = pins.map((p) => p.lat);
    const lngs = pins.map((p) => p.lng);
    const minLat = Math.min(...lats) - 0.012;
    const maxLat = Math.max(...lats) + 0.012;
    const minLng = Math.min(...lngs) - 0.015;
    const maxLng = Math.max(...lngs) + 0.015;

    const project = (p) => {
      const x = 60 + ((p.lng - minLng) / (maxLng - minLng || 1)) * 680;
      const y = 310 - ((p.lat - minLat) / (maxLat - minLat || 1)) * 260;
      return { x, y };
    };

    const gridLines = [];
    for (let i = 1; i <= 6; i += 1) {
      const gx = (800 / 7) * i;
      gridLines.push(`<line x1="${gx}" y1="0" x2="${gx}" y2="360" stroke="#C9BFA9" stroke-dasharray="4 4" stroke-width="1"/>`);
    }
    for (let j = 1; j <= 4; j += 1) {
      const gy = (360 / 5) * j;
      gridLines.push(`<line x1="0" y1="${gy}" x2="800" y2="${gy}" stroke="#C9BFA9" stroke-dasharray="4 4" stroke-width="1"/>`);
    }

    const coords = pins.map(project);
    const routePath = coords.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ");

    const pinMarkup = pins
      .map((p, idx) => {
        const { x, y } = coords[idx];
        return `
          <g class="chart-pin-node" data-pin-index="${idx}" transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})" style="cursor:pointer;">
            <circle cx="0" cy="0" r="15" fill="#B84A39" stroke="#FAF7F2" stroke-width="2.5"/>
            <text x="0" y="5" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="700">${idx + 1}</text>
            <rect x="18" y="-12" rx="4" width="${Math.min(220, p.title.length * 7 + 16)}" height="22" fill="#FAF7F2" stroke="#1B4D3E" stroke-width="1"/>
            <text x="26" y="3" fill="#12362B" font-size="11" font-weight="600">${p.title}</text>
          </g>
        `;
      })
      .join("");

    mapEl.innerHTML = `
      <div class="chart-fallback-wrap">
        <div class="chart-fallback-banner">
          <span>${placeName} Survey Map (Offline/Fallback Pin View)</span>
          <span id="mapSelectedLabel">Click a pin or activity to highlight</span>
        </div>
        <svg class="chart-fallback-svg" viewBox="0 0 800 360" role="img" aria-label="${placeName} activity pins">
          <rect width="800" height="360" fill="#EFE8DA"/>
          <path d="M0,0 L140,0 Q110,130 130,240 Q145,310 110,360 L0,360 Z" fill="#C9DFEA" opacity="0.7"/>
          ${gridLines.join("")}
          <path d="${routePath}" fill="none" stroke="#1B4D3E" stroke-width="2" stroke-dasharray="6 4" opacity="0.7"/>
          ${pinMarkup}
        </svg>
      </div>
    `;

    const labelEl = mapEl.querySelector("#mapSelectedLabel");
    mapEl.querySelectorAll(".chart-pin-node").forEach((node) => {
      node.addEventListener("click", () => {
        const idx = Number(node.dataset.pinIndex);
        setActiveCard(idx);
        if (labelEl && pins[idx]) {
          labelEl.textContent = `${idx + 1}. ${pins[idx].title} (${pins[idx].lat.toFixed(4)}, ${pins[idx].lng.toFixed(4)})`;
        }
      });
    });

    activityCards.forEach((card, idx) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".bookmark-btn")) return;
        setActiveCard(idx);
        if (labelEl && pins[idx]) {
          labelEl.textContent = `${idx + 1}. ${pins[idx].title} (${pins[idx].lat.toFixed(4)}, ${pins[idx].lng.toFixed(4)})`;
        }
      });
    });
  }

  function initMap() {
    const mapEl = document.getElementById(MAP_ID);
    if (!mapEl) return;

    let pins = [];
    try {
      pins = JSON.parse(mapEl.dataset.pins || "[]");
    } catch {
      pins = [];
    }
    if (!Array.isArray(pins) || pins.length === 0) return;

    const placeName = mapEl.dataset.place || "Lebanon";
    const centerLat = Number(mapEl.dataset.lat) || pins[0].lat;
    const centerLng = Number(mapEl.dataset.lng) || pins[0].lng;
    const zoom = Number(mapEl.dataset.zoom) || 13;
    const activityCards = Array.from(document.querySelectorAll(".activity-box"));

    const setActiveCard = (activeIndex) => {
      activityCards.forEach((card, i) => card.classList.toggle("is-focused", i === activeIndex));
      document.querySelectorAll(".lbnan-pin").forEach((pinEl) => {
        const idx = Number(pinEl.dataset.pinIndex);
        pinEl.classList.toggle("is-active", idx === activeIndex);
      });
      mapEl.querySelectorAll(".chart-pin-node circle").forEach((circle, idx) => {
        circle.setAttribute("fill", idx === activeIndex ? "#1B4D3E" : "#B84A39");
      });
    };

    if (typeof L === "undefined") {
      renderChartFallback(mapEl, pins, placeName, activityCards, setActiveCard);
      return;
    }

    const map = L.map(MAP_ID, { scrollWheelZoom: false }).setView([centerLat, centerLng], zoom);

    const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: "&copy; OpenStreetMap contributors"
    });

    let tileSuccess = 0;
    let tileErrors = 0;

    tiles.on("tileload", () => {
      tileSuccess += 1;
    });

    tiles.on("tileerror", () => {
      tileErrors += 1;
      if (tileSuccess === 0 && tileErrors >= 4) {
        map.remove();
        renderChartFallback(mapEl, pins, placeName, activityCards, setActiveCard);
      }
    });

    tiles.addTo(map);

    const markers = [];
    pins.forEach((pin, idx) => {
      const marker = L.marker([pin.lat, pin.lng], { icon: createPinIcon(idx) }).addTo(map);
      marker.bindPopup(`<strong>${idx + 1}. ${pin.title}</strong>`);
      marker.on("click", () => setActiveCard(idx));
      markers.push(marker);

      if (activityCards[idx]) {
        activityCards[idx].style.cursor = "pointer";
        activityCards[idx].addEventListener("click", (e) => {
          if (e.target.closest(".bookmark-btn")) return;
          map.flyTo([pin.lat, pin.lng], Math.max(map.getZoom(), 15), { duration: 0.6 });
          marker.openPopup();
          setActiveCard(idx);
        });
      }
    });

    if (markers.length > 1) {
      map.fitBounds(L.featureGroup(markers).getBounds().pad(0.2));
    }

    const refresh = () => map.invalidateSize({ animate: false });
    requestAnimationFrame(refresh);
    setTimeout(refresh, 250);
    window.addEventListener("load", refresh);
    window.addEventListener("resize", refresh);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMap);
  } else {
    initMap();
  }
})();
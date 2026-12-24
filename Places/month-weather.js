const PLACE_REGION_MAP = {
    "place1.html": "coast",
    "place2.html": "coast",
    "place4.html": "coast",
    "place3.html": "bekaa",
    "place5.html": "bekaa",
    "place6.html": "mountain"
};

const LEBANON_WEATHER = {
    coast: {
        jan: "rainy", feb: "rainy", mar: "spring", apr: "spring",
        may: "spring", jun: "sunny", jul: "sunny", aug: "sunny",
        sep: "sunny", oct: "sunny", nov: "rainy", dec: "rainy"
    },
    bekaa: {
        jan: "snowy", feb: "snowy", mar: "spring", apr: "spring",
        may: "spring", jun: "sunny", jul: "sunny", aug: "sunny",
        sep: "sunny", oct: "spring", nov: "rainy", dec: "rainy"
    },
    mountain: {
        jan: "snowy", feb: "snowy", mar: "spring", apr: "spring",
        may: "spring", jun: "sunny", jul: "sunny", aug: "sunny",
        sep: "sunny", oct: "spring", nov: "rainy", dec: "snowy"
    }
};

function detectPlaceRegion() {
    const fileName = (window.location.pathname.split("/").pop() || "").toLowerCase();
    if (PLACE_REGION_MAP[fileName]) {
        return PLACE_REGION_MAP[fileName];
    }

    const titleText = (document.querySelector(".title-box h1")?.textContent || "").toLowerCase();
    if (titleText.includes("chouf") || titleText.includes("cedar")) return "mountain";
    if (titleText.includes("anjar") || titleText.includes("bekaa") || titleText.includes("baalbek")) return "bekaa";
    return "coast";
}

function buildWeatherLayer(type) {
    const layer = document.createElement("div");
    layer.className = "month-fx";
    layer.setAttribute("aria-hidden", "true");

    if (type === "sunny") {
        const sun = document.createElement("span");
        sun.className = "fx-sun";
        layer.appendChild(sun);
    } else if (type === "spring") {
        const icons = ["🌸", "✿", "❀", "🌸"];
        [15, 38, 62, 82].forEach((left, i) => {
            const p = document.createElement("span");
            p.className = "fx-petal";
            p.textContent = icons[i];
            p.style.left = `${left}%`;
            p.style.animationDelay = `${i * 0.35}s`;
            layer.appendChild(p);
        });
    } else if (type === "rainy") {
        [12, 28, 46, 64, 80, 90].forEach((left, i) => {
            const d = document.createElement("span");
            d.className = "fx-drop";
            d.style.left = `${left}%`;
            d.style.animationDelay = `${i * 0.12}s`;
            layer.appendChild(d);
        });
    } else if (type === "snowy") {
        [14, 34, 54, 72, 88].forEach((left, i) => {
            const f = document.createElement("span");
            f.className = "fx-flake";
            f.textContent = "❄";
            f.style.left = `${left}%`;
            f.style.animationDelay = `${i * 0.38}s`;
            layer.appendChild(f);
        });
    }

    return layer;
}

document.addEventListener("DOMContentLoaded", () => {
    const detectedRegion = detectPlaceRegion();

    document.querySelectorAll(".months-grid").forEach((container) => {
        const region = container.dataset.region || detectedRegion;
        const climate = LEBANON_WEATHER[region] || LEBANON_WEATHER.coast;

        container.querySelectorAll(".month-pill").forEach((pill) => {
            if (pill.querySelector(".month-fx")) return;

            const enEl = pill.querySelector(".month-en");
            const rawLabel = (enEl ? enEl.textContent : pill.textContent).trim();
            const key = rawLabel.slice(0, 3).toLowerCase();
            const weather = pill.dataset.weather || climate[key] || "sunny";

            pill.dataset.weather = weather;
            pill.setAttribute("tabindex", "0");

            if (!enEl) {
                pill.innerHTML = `<span>${rawLabel}</span>`;
            }

            pill.querySelectorAll("span").forEach((s) => {
                s.style.position = "relative";
                s.style.zIndex = "2";
            });

            pill.appendChild(buildWeatherLayer(weather));
        });
    });
});
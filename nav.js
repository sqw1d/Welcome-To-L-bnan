document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Normalize current URL (handles clean URLs like /history and subfolders)
  const rawPath = window.location.pathname.toLowerCase();
  const currentSlug = rawPath
    .split("/")
    .filter(Boolean)
    .pop()
    ?.replace(".html", "") || "home";

  const destinationPages = new Set([
    "beirut",
    "byblos",
    "baalbek",
    "tripoli",
    "anjar",
    "chouf",
  ]);

  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = (link.getAttribute("href") || "").toLowerCase();
    const linkSlug = href
      .split("/")
      .filter(Boolean)
      .pop()
      ?.replace(".html", "") || "home";

    const isMatch =
      linkSlug === currentSlug ||
      (linkSlug === "places" && destinationPages.has(currentSlug));

    link.classList.toggle("active", isMatch);
    if (isMatch) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
});
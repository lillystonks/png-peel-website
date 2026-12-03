// PNG Peel — the website.

// Where the buttons go. Until these are filled in, the buttons say the app is on its way.
const LINKS = {
  download: "", // the trial download, e.g. "downloads/PNG-Peel.dmg"
  buy: "",      // the checkout page
};

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- buttons that have nowhere to go yet -------------------------------------------
const soon = document.getElementById("soon");
document.querySelectorAll("[data-action]").forEach((link) => {
  const to = LINKS[link.dataset.action];
  if (to) {
    link.href = to;
    return;
  }
  link.addEventListener("click", () => {
    if (!soon) return;
    soon.hidden = false;
    soon.textContent = link.dataset.action === "buy"
      ? "The shop isn’t open yet. PNG Peel will be on sale here soon."
      : "The download isn’t up yet. It will be here soon.";
  });
});

// ---- the layers, pulled apart -------------------------------------------------------
const stack = document.getElementById("stack");
const spread = document.getElementById("spread");
if (stack && spread) {
  const sheets = new Map([...stack.querySelectorAll(".sheet")].map((s) => [s.dataset.layer, s]));
  const set = (value) => stack.style.setProperty("--p", (value / 100).toFixed(3));
  let run = 0;

  spread.addEventListener("input", () => {
    cancelAnimationFrame(run);
    set(+spread.value);
  });

  // Glide from where the slider is to somewhere else.
  const glide = (to, ms) => {
    const from = +spread.value;
    const began = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - began) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = from + (to - from) * eased;
      spread.value = value;
      set(value);
      if (t < 1) run = requestAnimationFrame(step);
    };
    run = requestAnimationFrame(step);
  };

  // The first time the picture comes into view, peel it.
  if (!still && "IntersectionObserver" in window) {
    const watch = new IntersectionObserver((seen) => {
      if (seen.some((s) => s.isIntersecting)) {
        watch.disconnect();
        setTimeout(() => glide(82, 1500), 250);
      }
    }, { threshold: 0.55 });
    watch.observe(stack.parentElement);
  }

  document.querySelectorAll(".layer").forEach((row) => {
    const sheet = sheets.get(row.dataset.layer);
    if (!sheet) return;
    row.addEventListener("click", () => {
      const showing = row.getAttribute("aria-pressed") !== "true";
      row.setAttribute("aria-pressed", String(showing));
      sheet.classList.toggle("is-off", !showing);
    });
    const focus = (on) => {
      stack.classList.toggle("has-focus", on);
      sheet.classList.toggle("is-focus", on);
    };
    row.addEventListener("pointerenter", () => focus(true));
    row.addEventListener("pointerleave", () => focus(false));
    row.addEventListener("focus", () => focus(true));
    row.addEventListener("blur", () => focus(false));
  });
}

// ---- the tools ------------------------------------------------------------------------
const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
const choose = (tab, andFocus) => {
  tabs.forEach((other) => {
    const on = other === tab;
    other.setAttribute("aria-selected", String(on));
    other.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(other.getAttribute("aria-controls"));
    panel.hidden = !on;
    panel.classList.toggle("is-active", on);
  });
  if (andFocus) tab.focus();
  tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: still ? "auto" : "smooth" });
};
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => choose(tab, false));
  tab.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) {
      e.preventDefault();
      choose(tabs[(i + step + tabs.length) % tabs.length], true);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      choose(tabs[e.key === "Home" ? 0 : tabs.length - 1], true);
    }
  });
});

// ---- the mountains, recoloured-----------------------------------------------------------------------
const swatches = [...document.querySelectorAll('.swatches [role="radio"]')];
const pictures = [...document.querySelectorAll(".colour-stage img")];
const says = document.getElementById("says");
const wear = (swatch, andFocus) => {
  swatches.forEach((other) => {
    const on = other === swatch;
    other.setAttribute("aria-checked", String(on));
    other.tabIndex = on ? 0 : -1;
  });
  pictures.forEach((p) => p.classList.toggle("is-on", p.dataset.colour === swatch.dataset.colour));
  if (says) says.textContent = swatch.dataset.says;
  if (andFocus) swatch.focus();
};
swatches.forEach((swatch, i) => {
  swatch.addEventListener("click", () => wear(swatch, false));
  swatch.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    wear(swatches[(i + step + swatches.length) % swatches.length], true);
  });
});
// The other colours are fetched once the picture is near, so the change is instant.
if (pictures.length && "IntersectionObserver" in window) {
  const near = new IntersectionObserver((seen) => {
    if (seen.some((s) => s.isIntersecting)) {
      near.disconnect();
      pictures.forEach((p) => { p.loading = "eager"; });
    }
  }, { rootMargin: "600px" });
  near.observe(pictures[0].parentElement);
}

// ---- the palette, on and off ----------------------------------------------------------------
const looks = [...document.querySelectorAll('.toggle [role="radio"]')];
const paletteRow = document.getElementById("palette-row");
const paletteSays = document.getElementById("palette-says");
const sayLook = {
  drawn: "As drawn. Dusk is four colour changes made on the lighthouse picture, then put on all four pictures in one batch.",
  dusk: "The Dusk palette, made on the lighthouse picture and put on all four in one batch. Nothing was repainted by hand.",
};
const look = (button, andFocus) => {
  looks.forEach((other) => {
    const on = other === button;
    other.setAttribute("aria-checked", String(on));
    other.tabIndex = on ? 0 : -1;
  });
  if (paletteRow) paletteRow.dataset.look = button.dataset.look;
  if (paletteSays) paletteSays.textContent = sayLook[button.dataset.look] || "";
  if (andFocus) button.focus();
};
looks.forEach((button, i) => {
  button.addEventListener("click", () => look(button, false));
  button.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    look(looks[(i + step + looks.length) % looks.length], true);
  });
});
// Fetch the Dusk pictures before they are needed, so the change is instant.
if (paletteRow && "IntersectionObserver" in window) {
  const near = new IntersectionObserver((seen) => {
    if (seen.some((s) => s.isIntersecting)) {
      near.disconnect();
      paletteRow.querySelectorAll("img").forEach((p) => { p.loading = "eager"; });
    }
  }, { rootMargin: "600px" });
  near.observe(paletteRow);
}

// ---- things that drift in as you reach them ----------------------------------------------
if (!still && "IntersectionObserver" in window) {
  const drift = new IntersectionObserver((seen) => {
    seen.forEach((s) => {
      if (s.isIntersecting) {
        s.target.classList.add("is-seen");
        drift.unobserve(s.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".hero-window, .peel-stage, .peel-side, .steps li, .section-head, .panels, .colour-text, .colour-stage, .palette-row, .batch-text, .batch-window, .kit-text, .kit-parts, .cards li, .price-text, .ticket")
    .forEach((el) => {
      el.classList.add("reveal");
      drift.observe(el);
    });
}

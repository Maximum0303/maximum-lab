(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const form = $("event-form");
  const history = [];
  let currentEvent = null;

  const levelDescriptions = {
    1: "1 — 超リアル", 2: "2 — かなり現実的", 3: "3 — ちょっと夢がある", 4: "4 — かなり大胆", 5: "5 — 夢の限界突破"
  };

  function getOptions() {
    const data = new FormData(form);
    return {
      artist: data.get("artist"),
      eventType: data.get("eventType"),
      style: data.get("style"),
      language: data.get("language"),
      scale: data.get("scale"),
      theme: data.get("theme"),
      customKeyword: data.get("customKeyword"),
      imagination: data.get("imagination")
    };
  }

  function setStatus(text) {
    $("result-status").textContent = text;
  }

  function generate() {
    const options = getOptions();
    const previous = history.slice(-12).map((event) => event.title);
    currentEvent = window.CAEventGenerator.create(options, previous);
    history.push(currentEvent);
    render(currentEvent);
  }

  function render(event) {
    $("result-empty").hidden = true;
    $("result-content").hidden = false;
    setStatus("EVENT GENERATED ✓");
    $("result-artist-label").textContent = event.artistLabel;
    $("result-type-label").textContent = event.eventTypeLabel;
    $("result-title").textContent = event.title;
    $("result-subtitle").textContent = event.subtitle;
    $("result-scale-label").textContent = `${event.scaleLabel} / ${event.scaleJa}`;
    $("result-style-chip").textContent = event.styleLabel;
    $("result-theme-chip").textContent = event.themeLabel;
    $("result-level-chip").textContent = `IMAGINATION ${event.imagination}/5`;
    $("result-tagline").textContent = event.tagline;
    $("saved-feedback").textContent = "";

    const artwork = $("result-artwork");
    artwork.dataset.artist = event.artistKey;
    artwork.dataset.style = event.style;
    const favoriteButton = $("favorite-button");
    favoriteButton.classList.remove("is-saved");
    favoriteButton.innerHTML = 'SAVE TO FAVORITES <span>♡</span>';
  }

  function copyTitle() {
    if (!currentEvent) return;
    const text = `${currentEvent.title}\n${currentEvent.subtitle}\n${currentEvent.artistLabel} / ${currentEvent.eventTypeLabel}\n※架空のイベント企画です。`;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showFeedback("イベント名と副題をコピーしました。"))
        .catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showFeedback("イベント名と副題をコピーしました。");
    } catch (error) {
      showFeedback("コピーできませんでした。タイトルを選択してコピーしてください。");
    }
    area.remove();
  }

  function getFavorites() {
    try { return JSON.parse(localStorage.getItem("ca-event-generator-favorites") || "[]"); }
    catch (error) { return []; }
  }

  function saveFavorite() {
    if (!currentEvent) return;
    const favorites = getFavorites();
    const exists = favorites.some((item) => item.title === currentEvent.title && item.artistLabel === currentEvent.artistLabel);
    if (exists) {
      showFeedback("このイベントはすでにお気に入りに保存されています。");
      return;
    }
    try {
      favorites.unshift(currentEvent);
      localStorage.setItem("ca-event-generator-favorites", JSON.stringify(favorites.slice(0, 100)));
      $("favorite-button").classList.add("is-saved");
      $("favorite-button").innerHTML = 'SAVED TO FAVORITES <span>♥</span>';
      showFeedback("お気に入りに保存しました。このブラウザに保存されています。");
    } catch (error) {
      showFeedback("保存できませんでした。ブラウザのストレージ設定をご確認ください。");
    }
  }

  function showFeedback(message) {
    $("saved-feedback").textContent = message;
  }

  function updateLevel() {
    const value = Number($("imagination").value);
    $("imagination-value").textContent = levelDescriptions[value];
    $("imagination").dataset.level = String(value);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    generate();
    if (window.matchMedia("(max-width: 820px)").matches) {
      $("result-content").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      updateLevel();
      $("result-empty").hidden = false;
      $("result-content").hidden = true;
      setStatus("AWAITING GENERATION");
      currentEvent = null;
    }, 0);
  });

  $("imagination").addEventListener("input", updateLevel);
  $("reroll-button").addEventListener("click", generate);
  $("copy-button").addEventListener("click", copyTitle);
  $("favorite-button").addEventListener("click", saveFavorite);
  updateLevel();
})();

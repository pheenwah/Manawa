let allNzReleases = []; // all fetched data based on country: New Zealand + type: master
let filteredNzArtists = []; // filtered fetched data based on hardcoded nzArtistsList
let currentSearchTerm = "";

const input = document.querySelector("#music-search");
const nzOnlyCheckbox = document.getElementById("nz-only-filter");
const searchBy = document.querySelector("#search-by-dropdown");
const searchButton = document.getElementById("search-button");
const formatCheckboxes = document.querySelectorAll(".format-filter");
const refreshButton = document.getElementById("refresh-button");

addListeners();
fetchData();

function addListeners() {
  if (searchButton) {
    searchButton.addEventListener("click", applyFilters);
  }
  if (nzOnlyCheckbox) nzOnlyCheckbox.addEventListener("change", applyFilters);
  applyFilters();
  formatCheckboxes.forEach((cb) => {
    cb.addEventListener("change", applyFilters);
  });
  if (refreshButton) {
    refreshButton.addEventListener("click", () => {
      formatCheckboxes.forEach((cb) => (cb.checked = false));
      applyFilters();
    });
  }
}

function addInputEvent() {
  if (!input) return;

  input.addEventListener("keyup", function (e) {
    if (e.key === "Enter") {
      applyFilters();
    }
  });

  input.addEventListener("input", function (e) {
    currentSearchTerm = e.target.value.toLowerCase().trim();
    createSuggestions();
  });
  searchBy.addEventListener("change", function (e) {
    console.log("select drop down filter option");
    createSuggestions(); // still update suggestions
    applyFilters(); // also rebuild cards with new searchBy filter
  });
}
function createSuggestions() {
  const suggestions = document.querySelector("#suggestions-container");
  const noResults = document.getElementById("no-results");

  Array.from(suggestions.querySelectorAll(".suggested-result")).forEach((el) =>
    el.remove()
  );
  noResults.style.display = "none";
  suggestions.style.display = "none";
  console.log("create suggestions", suggestions);
  if (!currentSearchTerm) return;

  let filteredMusic = nzOnlyCheckbox?.checked
    ? [...filteredNzArtists]
    : [...allNzReleases];

  let matches = filteredMusic.filter((item) => {
    const split = extractArtistAndRelease(item.title, nzArtistsList);
    const artist = split.artist?.toLowerCase() || "";
    const release = split.release?.toLowerCase() || "";
    const label = (item.label?.[0] || "").toLowerCase();

    if (searchBy.value === "artist") return artist.includes(currentSearchTerm);
    if (searchBy.value === "release")
      return release.includes(currentSearchTerm);
    if (searchBy.value === "label") return label.includes(currentSearchTerm);

    return (
      artist.includes(currentSearchTerm) ||
      release.includes(currentSearchTerm) ||
      label.includes(currentSearchTerm)
    );
  });

  matches = matches.slice(0, 5); // limit suggestions to 5 per type
  console.log("matches", matches);
  if (matches.length === 0) {
    noResults.style.display = "block";
    suggestions.style.display = "block";
    suggestions.style.width = input.offsetWidth + "px";
    return;
  } else {
    noResults.style.display = "none";
  }

  const seen = new Set();

  function addSuggestion(value, type) {
    const key = `${type}:${value.toLowerCase()}`;
    if (seen.has(key)) return;
    seen.add(key);

    const div = document.createElement("div");
    div.className = "suggested-result";

    const strong = document.createElement("strong");
    strong.textContent = value;

    const em = document.createElement("em");
    em.textContent = ` (${type})`;

    div.appendChild(strong);
    div.appendChild(em);

    div.addEventListener("click", () => {
      input.value = value;
      applyFilters();
      Array.from(suggestions.querySelectorAll(".suggested-result")).forEach(
        (el) => el.remove()
      );
      noResults.style.display = "none";
      suggestions.style.display = "none";
    });

    suggestions.appendChild(div);
  }

  matches.forEach((item) => {
    const split = extractArtistAndRelease(item.title, nzArtistsList);
    const artist = split.artist || "Unknown Artist";
    const release = split.release || "Unknown Release";
    const label = item.label?.[0] || "Unknown Label";

    if (searchBy.value === "artist" || searchBy.value === "all") {
      if (artist.toLowerCase().includes(currentSearchTerm)) {
        addSuggestion(artist, "Artist");
      }
    }
    if (searchBy.value === "release" || searchBy.value === "all") {
      if (release.toLowerCase().includes(currentSearchTerm)) {
        addSuggestion(release, "Release");
      }
    }
    if (searchBy.value === "label" || searchBy.value === "all") {
      if (label.toLowerCase().includes(currentSearchTerm)) {
        addSuggestion(label, "Label");
      }
    }
  });

  if (suggestions.children.length > 0) {
    suggestions.style.display = "block";
  }
}

function applyFilters() {
  const selectedFormats = Array.from(formatCheckboxes)
    .filter((cb) => cb.checked)
    .map((cb) => cb.value);

  let filteredMusic = [...allNzReleases];
  if (nzOnlyCheckbox.checked) {
    filteredMusic = filteredMusic.filter((item) => {
      const split = extractArtistAndRelease(item.title, nzArtistsList);
      return split.isNZ;
    });
  }

  if (selectedFormats.length > 0) {
    filteredMusic = filteredMusic.filter((item) =>
      item.format?.some((f) => selectedFormats.includes(f))
    );
  }

  const currentSearchTerm = input.value.toLowerCase().trim();

  if (currentSearchTerm) {
    filteredMusic = filteredMusic.filter((item) => {
      const split = extractArtistAndRelease(item.title, nzArtistsList);
      const artist = split.artist?.toLowerCase() || "";
      const release = split.release?.toLowerCase() || "";
      const label = (item.label?.[0] || "").toLowerCase();

      if (searchBy.value === "artist")
        return artist.includes(currentSearchTerm);
      if (searchBy.value === "release")
        return release.includes(currentSearchTerm);
      if (searchBy.value === "label") return label.includes(currentSearchTerm);

      return (
        artist.includes(currentSearchTerm) ||
        release.includes(currentSearchTerm) ||
        label.includes(currentSearchTerm)
      );
    });
  }

  buildCards(filteredMusic);
}

function fetchData() {
  return fetch(
    "https://api.discogs.com/database/search?token=EavBEHTQBOftpsKAjUgebtfXXQfSFoRsXhPyvjoK&country=New%20Zealand&type=master"
  )
    .then((response) => response.json())
    .then((result) => {
      if (Array.isArray(result.results)) {
        allNzReleases = result.results;
        console.log("allNzReleases", allNzReleases);
        filteredNzArtists = filterNzArtists(result.results, nzArtistsList);
        console.log("filteredNzArtists", filteredNzArtists);
        buildCards(nzOnlyCheckbox.checked ? filteredNzArtists : allNzReleases);
        addInputEvent();
      }
    })
    .catch((error) => {
      console.error("Fetch error:", error);
    });
}

const nzArtistsList = [
  "Aldous Harding",
  "Anika Moa",
  "Annie Crummer",
  "Aroha",
  "Ardijah",
  "Avantdale Bowling Club",
  "BENEE",
  "Bennie Tones",
  "Bic Runga",
  "Broods",
  "Brooke Fraser",
  "Che Fu",
  "Chris Knox",
  "Clap Clap Riot",
  "Concord Dawn",
  "Crowded House",
  "Cut Off Your Hands",
  "Dave Dobbyn",
  "Drax Project",
  "DD Smash",
  "Deva Mahal",
  "Dei Hamo",
  "Die! Die! Die!",
  "Don McGlashan",
  "Dragon",
  "Elemeno P",
  "Electric Wire Hustle",
  "Estere",
  "Evermore",
  "Fazerdaze",
  "Fat Freddy's Drop",
  "Fly My Pretties",
  "Fur Patrol",
  "Garageland",
  "Gin",
  "Goldenhorse",
  "Goodshirt",
  "Hātea Kapa Haka",
  "Herbs",
  "Hollie Smith",
  "Home Brew",
  "Howard Morrison",
  "Ill Semantics",
  "Jacob Yates",
  "Jenny Morris",
  "John Rowles",
  "Katchafire",
  "King Kapisi",
  "Kimbra",
  "Kora",
  "L.A.B.",
  "Lady Echo",
  "Ladyhawke",
  "Lawrence Arabia",
  "Liam Finn",
  "Little Bushman",
  "Lord Echo",
  "Lorde",
  "Ladi6",
  "Mareko",
  "Marlon Williams",
  "Maisey Rika",
  "Midge Marsden",
  "Mika Haka",
  "Moana Maniapoto",
  "Moana and the Moahunters",
  "Montell2099",
  "Nadia Reid",
  "Nesian Mystik",
  "Neil Finn",
  "OMC",
  "Opshop",
  "Peter Jefferies",
  "P-Money",
  "Pauly Fuemana",
  "Pātea Māori Club",
  "Pitch Black",
  "Prince Tui Teka",
  "Punches",
  "Rhombus",
  "Ria Hall",
  "Rob Ruha",
  "Robinson",
  "Ruia & Ranea",
  "Salmonella Dub",
  "Savage",
  "Scribe",
  "Shapeshifter",
  "Shayne Carter",
  "Shona Laing",
  "Shihad",
  "Six60",
  "Smashproof",
  "Sneaky Feelings",
  "Space Farm",
  "Split Enz",
  "Sol3 Mio",
  "Sola Rosa",
  "Southside of Bombay",
  "Stan Walker",
  "Stellar*",
  "Supergroove",
  "Tahuna Breaks",
  "Teeks",
  "Te Vaka",
  "The Bats",
  "The Black Seeds",
  "The Checks",
  "The Chills",
  "The Clean",
  "The D4",
  "The Datsuns",
  "The Exponents",
  "The Feelers",
  "The Gordons",
  "The La De Da's",
  "The Mint Chicks",
  "The Mutton Birds",
  "The Naked and Famous",
  "The Phoenix Foundation",
  "The Verlaines",
  "Tiki Taane",
  "Tim Finn",
  "Tiny Ruins",
  "Tom Scott",
  "Toy Love",
  "Trinity Roots",
  "Upper Hutt Posse",
  "Zed",
];

function filterNzArtists(results, nzArtistsList) {
  return results.filter((item) => {
    const split = extractArtistAndRelease(item.title, nzArtistsList);
    return split.isNZ;
  });
}

function extractArtistAndRelease(title, nzArtistsList) {
  const parts = title.split(" - ");
  if (parts.length < 2) {
    return { artist: null, release: title, isNZ: false };
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function buildArtistRegex(name) {
    const escaped = escapeRegex(name);
    return new RegExp(
      `\\b(?:the\\s+)?${escaped.replace(/['’]/g, "['’]?")}\\b`,
      "i"
    );
  }

  const rawArtist = parts[0];
  const release = parts.slice(1).join(" - ");

  // Split out possible multiple artists
  const artistParts = rawArtist
    .split(/,|&|feat\.|featuring|with/gi)
    .map((a) => a.trim());

  let matchedNames = [];
  let isNZ = false;

  artistParts.forEach((part) => {
    for (const name of nzArtistsList) {
      const regex = buildArtistRegex(name);
      if (regex.exec(part)) {
        matchedNames.push(name); // use canonical name
        isNZ = true;
        return; // stop after first match
      }
    }
    // If no match, just keep the original part
    if (!matchedNames.includes(part)) {
      matchedNames.push(part);
    }
  });

  return {
    artist: matchedNames.join(", "),
    release,
    isNZ,
  };
}

function buildCards(music) {
  const container = document.getElementById("cards-container");
  container.innerHTML = "";

  music.forEach((item) => {
    const split = extractArtistAndRelease(item.title, nzArtistsList);

    const card = document.createElement("div");
    card.className = "card";

    const cover = document.createElement("img");
    cover.src = item.cover_image || "images/no_img.jpg";
    cover.alt = item.title;
    cover.className = "cover";

    const artistEl = document.createElement("p");
    artistEl.className = "artist";
    artistEl.textContent = split.artist || "Unknown Artist";

    const titleEl = document.createElement("p");
    titleEl.className = "title";
    titleEl.textContent = split.release || "Unknown Title";

    const labelYear = document.createElement("p");
    labelYear.className = "label-year";
    const labelText = item.label?.[0] || "Unknown Label";
    const yearText = item.year || "Unknown Year";
    labelYear.textContent = `${labelText}, ${yearText}`;

    const format = document.createElement("p");
    format.className = "format";
    format.textContent = item.format?.[0]
      ? `[${item.format[0]}]`
      : "[Unknown Format]";

    card.append(cover, titleEl, artistEl, labelYear, format);
    container.appendChild(card);
  });
}

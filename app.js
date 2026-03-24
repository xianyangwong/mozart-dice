const SOURCE_BASE = "./assets/audio";
const LETTERS = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"];
const PART_A_LENGTH = 4;
const TOTAL_FRAGMENTS = 12;

const I18N = {
  en: {
    pageTitle: "Musikalisches Wurfelspiel",
    hero: {
      eyebrow: "Mozart's Musical Dice Game",
      title: "Generate a minuet, hear it, and shape the phrases yourself.",
      lede:
        "This browser app keeps the spirit of <em>Musikalisches Wurfelspiel</em> while arranging local phrase audio into a fresh minuetto.",
    },
    controls: {
      language: "Language",
      generate: "Roll New Minuet",
      play: "Play Minuet",
      stop: "Stop",
      stopGenerated: "Stop Minuet",
      playAgain: "Play Again",
      engine: "Engine",
      engineValue: "Local fragment randomiser",
      seed: "Seed",
      seedPlaceholder: "Optional repeatable seed",
    },
    legend:
      "Pick which original minuetti may contribute phrases, explore the phrase grid, and play a newly assembled 24-measure minuetto.",
    sections: {
      originalsKicker: "Original Minuetti",
      originalsTitle: "Hear the complete source pieces",
      filtersKicker: "Sources",
      filtersTitle: "Choose which minuetti feed the randomiser",
      browserKicker: "Phrase Grid",
      browserTitle: "Play any phrase directly",
      scoreKicker: "Score Panel",
      scoreTitle: "Follow the generated musical form",
    },
    stats: {
      randomSeed: "Random seed",
      seeded: (seed) => `Seed: ${seed}`,
      phrases: "phrases",
      measures: "measures",
      sources: "source minuetti",
      enabled: "enabled sources",
    },
    phraseNames: [
      "Opening Phrase",
      "Answering Phrase",
      "Turning Phrase",
      "Cadence Phrase",
      "Departure Phrase",
      "Lilt Phrase",
      "Passing Phrase",
      "Glancing Phrase",
      "Lift Phrase",
      "Waltz Turn",
      "Return Phrase",
      "Closing Phrase",
    ],
    sectionLabel: "Part",
    measuresLabel: (start) => `Measures ${start}-${start + 1}`,
    sourceName: (letter) => `Minuetto ${letter.toUpperCase()}`,
    pillCaptions: {
      phrase: "phrase",
      bars: "bars",
      origin: "origin",
      form: "form",
    },
    cardTexts: {
      from: (sourceName) => `From ${sourceName}`,
      form: "Two-bar waltz line",
    },
    originals: {
      play: (letter) => `Minuetto ${letter.toUpperCase()}`,
      stop: (letter) => `Stop Minuetto ${letter.toUpperCase()}`,
    },
    filters: {
      selected: "Included",
      muted: "Muted",
    },
    grid: {
      row: (letter) => `Minuetto ${letter.toUpperCase()}`,
      slot: (slot) => `${slot.toString().padStart(2, "0")}`,
    },
  },
  zh: {
    pageTitle: "音乐骰子游戏",
    hero: {
      eyebrow: "莫扎特音乐骰子游戏",
      title: "生成一首小步舞曲，聆听它，并亲手挑选乐句来源。",
      lede:
        "这个浏览器应用保留了 <em>Musikalisches Wurfelspiel</em> 的灵感，并把本地乐句音频编排成一首新的小步舞曲。",
    },
    controls: {
      language: "语言",
      generate: "生成新小步舞曲",
      play: "播放小步舞曲",
      stop: "停止",
      stopGenerated: "停止播放",
      playAgain: "再次播放",
      engine: "引擎",
      engineValue: "本地片段随机器",
      seed: "种子",
      seedPlaceholder: "可选的固定随机种子",
    },
    legend:
      "选择哪些原始小步舞曲可以提供乐句，浏览乐句网格，并播放一首新拼接出的二十四小节小步舞曲。",
    sections: {
      originalsKicker: "原始小步舞曲",
      originalsTitle: "聆听完整来源作品",
      filtersKicker: "来源选择",
      filtersTitle: "决定哪些小步舞曲参与随机生成",
      browserKicker: "乐句网格",
      browserTitle: "直接播放任意乐句",
      scoreKicker: "乐谱面板",
      scoreTitle: "跟随生成后的音乐结构",
    },
    stats: {
      randomSeed: "随机种子",
      seeded: (seed) => `种子：${seed}`,
      phrases: "乐句片段",
      measures: "小节",
      sources: "来源小步舞曲",
      enabled: "已启用来源",
    },
    phraseNames: [
      "开场乐句",
      "应答乐句",
      "转折乐句",
      "终止乐句",
      "展开乐句",
      "摇曳乐句",
      "经过乐句",
      "掠影乐句",
      "上扬乐句",
      "华尔兹转身",
      "回归乐句",
      "结束乐句",
    ],
    sectionLabel: "部分",
    measuresLabel: (start) => `第${start}-${start + 1}小节`,
    sourceName: (letter) => `${letter.toUpperCase()}号小步舞曲`,
    pillCaptions: {
      phrase: "乐句",
      bars: "小节",
      origin: "来源",
      form: "结构",
    },
    cardTexts: {
      from: (sourceName) => `选自${sourceName}`,
      form: "两小节华尔兹线条",
    },
    originals: {
      play: (letter) => `${letter.toUpperCase()}号小步舞曲`,
      stop: (letter) => `停止${letter.toUpperCase()}号小步舞曲`,
    },
    filters: {
      selected: "已启用",
      muted: "已静音",
    },
    grid: {
      row: (letter) => `${letter.toUpperCase()}号`,
      slot: (slot) => `${slot.toString().padStart(2, "0")}格`,
    },
  },
};

const state = {
  language: "en",
  includedLetters: new Set(LETTERS),
  minuet: null,
  audioContext: null,
  audioBufferCache: new Map(),
  activeSources: [],
  activeTimeouts: [],
  playbackRunId: 0,
  playbackKind: null,
  generatedButtonState: "play",
  activeFullLetter: null,
  selectedCellIds: new Set(),
  playingCellId: null,
};

const t = () => I18N[state.language];

const hashSeed = (input) => {
  let hash = 2166136261;
  for (const char of input) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const createRng = (seedText) => {
  if (!seedText) {
    return Math.random;
  }

  let stateful = hashSeed(seedText) || 1;
  return () => {
    stateful ^= stateful << 13;
    stateful ^= stateful >>> 17;
    stateful ^= stateful << 5;
    return ((stateful >>> 0) % 1_000_000) / 1_000_000;
  };
};

const zeroPad = (value) => String(value).padStart(2, "0");

const getPhraseId = (letter, slot) => `${letter}${zeroPad(slot)}`;

const ensureAudioContext = async () => {
  if (!state.audioContext) {
    state.audioContext = new AudioContext();
  }

  if (state.audioContext.state === "suspended") {
    await state.audioContext.resume();
  }
};

const ensureAudioBuffer = async (url) => {
  if (state.audioBufferCache.has(url)) {
    return state.audioBufferCache.get(url);
  }

  await ensureAudioContext();
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = await state.audioContext.decodeAudioData(arrayBuffer);
  state.audioBufferCache.set(url, audioBuffer);
  return audioBuffer;
};

const buildMinuet = (seedText) => {
  const pool = [...state.includedLetters];
  if (pool.length === 0) {
    return { seed: seedText.trim() || null, fragments: [] };
  }

  const rng = createRng(seedText.trim());
  const fragments = Array.from({ length: TOTAL_FRAGMENTS }, (_, index) => {
    const slot = index + 1;
    const sourceLetter = pool[Math.floor(rng() * pool.length)];
    const phraseId = getPhraseId(sourceLetter, slot);

    return {
      slot,
      phraseIndex: index,
      section: slot <= PART_A_LENGTH ? "A" : "B",
      measureStart: index * 2 + 1,
      sourceLetter,
      phraseId,
      playbackUrl: `${SOURCE_BASE}/randomiser/${phraseId}.mp3`,
      previewUrl: `${SOURCE_BASE}/cells/${phraseId}.mp3`,
    };
  });

  return {
    seed: seedText.trim() || null,
    fragments,
  };
};

const createInfoPill = (label, caption, subtle = false) => {
  const pill = document.createElement("div");
  pill.className = `note-pill${subtle ? " is-rest" : ""}`;

  const symbol = document.createElement("div");
  symbol.className = "note-symbol";
  symbol.textContent = subtle ? "•" : "♫";

  const noteName = document.createElement("div");
  noteName.className = "note-name";
  noteName.textContent = label;

  const length = document.createElement("div");
  length.className = "note-length";
  length.textContent = caption;

  pill.append(symbol, noteName, length);
  return pill;
};

const updateSelectedCellIds = () => {
  state.selectedCellIds = new Set(state.minuet.fragments.map((fragment) => fragment.phraseId));
};

const updateGenerateButton = () => {
  document.querySelector("#generate-button").disabled = state.includedLetters.size < 2;
};

const updatePlayButton = () => {
  const playButton = document.querySelector("#play-button");
  if (state.generatedButtonState === "stop") {
    playButton.textContent = t().controls.stopGenerated;
  } else if (state.generatedButtonState === "replay") {
    playButton.textContent = t().controls.playAgain;
  } else {
    playButton.textContent = t().controls.play;
  }
};

const renderStats = () => {
  const stats = document.querySelector("#stats");
  const uniqueSources = new Set(state.minuet.fragments.map((fragment) => fragment.sourceLetter));
  const seedLabel = state.minuet.seed ? t().stats.seeded(state.minuet.seed) : t().stats.randomSeed;

  stats.innerHTML = [
    `<span>${seedLabel}</span>`,
    `<span>${state.minuet.fragments.length} ${t().stats.phrases}</span>`,
    `<span>${state.minuet.fragments.length * 2} ${t().stats.measures}</span>`,
    `<span>${uniqueSources.size} ${t().stats.sources}</span>`,
    `<span>${state.includedLetters.size} ${t().stats.enabled}</span>`,
  ].join("");
};

const renderOriginals = () => {
  const originalsGrid = document.querySelector("#originals-grid");
  originalsGrid.innerHTML = "";

  for (const letter of LETTERS) {
    const button = document.createElement("button");
    button.className = `original-button${state.activeFullLetter === letter ? " is-playing" : ""}`;
    button.dataset.letter = letter;
    button.textContent =
      state.activeFullLetter === letter ? t().originals.stop(letter) : t().originals.play(letter);
    originalsGrid.append(button);
  }
};

const renderFilters = () => {
  const filters = document.querySelector("#source-filters");
  filters.innerHTML = "";

  for (const letter of LETTERS) {
    const isChecked = state.includedLetters.has(letter);
    const label = document.createElement("label");
    label.className = `filter-chip${isChecked ? " is-checked" : ""}`;

    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = letter;
    input.checked = isChecked;

    const name = document.createElement("span");
    name.className = "filter-name";
    name.textContent = t().sourceName(letter);

    const stateLabel = document.createElement("span");
    stateLabel.className = "filter-state";
    stateLabel.textContent = isChecked ? t().filters.selected : t().filters.muted;

    label.append(input, name, stateLabel);
    filters.append(label);
  }
};

const renderPhraseGrid = () => {
  const grid = document.querySelector("#phrase-grid");
  grid.innerHTML = "";

  for (const letter of LETTERS) {
    if (!state.includedLetters.has(letter)) {
      continue;
    }

    const row = document.createElement("div");
    row.className = "phrase-row";

    const label = document.createElement("div");
    label.className = "phrase-row-label";
    label.textContent = t().grid.row(letter);
    row.append(label);

    const cells = document.createElement("div");
    cells.className = "phrase-row-cells";

    for (let slot = 1; slot <= TOTAL_FRAGMENTS; slot += 1) {
      const phraseId = getPhraseId(letter, slot);
      const button = document.createElement("button");
      button.className = "phrase-cell";
      button.dataset.phraseId = phraseId;
      button.dataset.letter = letter;
      button.dataset.slot = String(slot);
      button.textContent = `${letter.toUpperCase()}${zeroPad(slot)}`;

      if (state.selectedCellIds.has(phraseId)) {
        button.classList.add("is-selected");
      }

      if (state.playingCellId === phraseId) {
        button.classList.add("is-playing");
      }

      cells.append(button);
    }

    row.append(cells);
    grid.append(row);
  }
};

const renderScore = () => {
  const score = document.querySelector("#score");
  score.innerHTML = "";

  for (const section of ["A", "B"]) {
    const sectionNode = document.createElement("div");
    sectionNode.className = "score-section";

    const label = document.createElement("p");
    label.className = "measure-label";
    label.textContent = `${t().sectionLabel} ${section}`;
    sectionNode.append(label);

    const track = document.createElement("div");
    track.className = "score-track";

    for (const fragment of state.minuet.fragments.filter((item) => item.section === section)) {
      const phraseName = t().phraseNames[fragment.phraseIndex];
      const sourceName = t().sourceName(fragment.sourceLetter);
      const measuresLabel = t().measuresLabel(fragment.measureStart);

      const block = document.createElement("article");
      block.className = "score-phrase";
      block.dataset.phraseId = fragment.phraseId;
      if (state.playingCellId === fragment.phraseId) {
        block.classList.add("is-active");
      }

      const head = document.createElement("div");
      head.className = "score-phrase-head";

      const titleWrap = document.createElement("div");
      const kicker = document.createElement("p");
      kicker.className = "measure-label";
      kicker.textContent = measuresLabel;
      const title = document.createElement("h3");
      title.className = "score-phrase-title";
      title.textContent = phraseName;
      titleWrap.append(kicker, title);

      const badge = document.createElement("span");
      badge.className = "dice-pill";
      badge.textContent = fragment.phraseId.toUpperCase();

      head.append(titleWrap, badge);

      const pills = document.createElement("div");
      pills.className = "score-pills";
      pills.append(
        createInfoPill(sourceName, t().pillCaptions.origin),
        createInfoPill(t().cardTexts.form, t().pillCaptions.form, true),
      );

      block.append(head, pills);
      track.append(block);
    }

    sectionNode.append(track);
    score.append(sectionNode);
  }
};

const applyStaticTranslations = () => {
  document.documentElement.lang = state.language === "zh" ? "zh" : "en";
  document.title = t().pageTitle;
  document.querySelector("#language-label").textContent = t().controls.language;
  document.querySelector("#hero-eyebrow").textContent = t().hero.eyebrow;
  document.querySelector("#hero-title").textContent = t().hero.title;
  document.querySelector("#hero-lede").innerHTML = t().hero.lede;
  document.querySelector("#generate-button").textContent = t().controls.generate;
  document.querySelector("#stop-button").textContent = t().controls.stop;
  document.querySelector("#engine-label").textContent = t().controls.engine;
  document.querySelector("#engine-input").value = t().controls.engineValue;
  document.querySelector("#seed-label").textContent = t().controls.seed;
  document.querySelector("#seed-input").placeholder = t().controls.seedPlaceholder;
  document.querySelector("#legend-copy").textContent = t().legend;
  document.querySelector("#originals-kicker").textContent = t().sections.originalsKicker;
  document.querySelector("#originals-title").textContent = t().sections.originalsTitle;
  document.querySelector("#filters-kicker").textContent = t().sections.filtersKicker;
  document.querySelector("#filters-title").textContent = t().sections.filtersTitle;
  document.querySelector("#browser-kicker").textContent = t().sections.browserKicker;
  document.querySelector("#browser-title").textContent = t().sections.browserTitle;
  document.querySelector("#score-kicker").textContent = t().sections.scoreKicker;
  document.querySelector("#score-title").textContent = t().sections.scoreTitle;
  document.querySelector("#language-select").value = state.language;
  updatePlayButton();
};

const clearHighlights = () => {
  state.playingCellId = null;
  document.querySelectorAll(".score-phrase.is-active").forEach((node) => node.classList.remove("is-active"));
  document.querySelectorAll(".phrase-cell.is-playing").forEach((node) => node.classList.remove("is-playing"));
};

const setActivePhrase = (phraseId) => {
  state.playingCellId = phraseId;
  document.querySelectorAll(".score-phrase.is-active").forEach((node) => node.classList.remove("is-active"));
  document.querySelector(`.score-phrase[data-phrase-id="${phraseId}"]`)?.classList.add("is-active");

  document.querySelectorAll(".phrase-cell.is-playing").forEach((node) => node.classList.remove("is-playing"));
  document
    .querySelector(`.phrase-cell[data-phrase-id="${phraseId}"]`)
    ?.classList.add("is-playing");
};

const stopCurrentAudio = () => {
  for (const source of state.activeSources) {
    try {
      source.stop();
      source.disconnect();
    } catch {
      // Best-effort cleanup.
    }
  }

  state.activeSources = [];
};

const resetGeneratedPlayState = (mode = "play") => {
  state.playbackKind = null;
  state.generatedButtonState = mode;
  updatePlayButton();
};

const stopAllPlayback = (mode = "play") => {
  state.playbackRunId += 1;
  state.activeTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  state.activeTimeouts = [];
  stopCurrentAudio();
  state.activeFullLetter = null;
  clearHighlights();
  resetGeneratedPlayState(mode);
  renderOriginals();
  renderPhraseGrid();
};

const playAudio = async (url, runId, when = null) => {
  const audioBuffer = await ensureAudioBuffer(url);
  const context = state.audioContext;

  return new Promise((resolve, reject) => {
    const source = context.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(context.destination);
    state.activeSources.push(source);

    source.onended = () => {
      state.activeSources = state.activeSources.filter((item) => item !== source);
      source.disconnect();
      resolve(audioBuffer.duration);
    };

    try {
      source.start(when ?? context.currentTime + 0.02);
    } catch (error) {
      state.activeSources = state.activeSources.filter((item) => item !== source);
      source.disconnect();
      reject(error);
    }
  });
};

const preloadGeneratedAudio = async () => {
  await Promise.all(state.minuet.fragments.map((fragment) => ensureAudioBuffer(fragment.playbackUrl)));
};

const renderApp = () => {
  applyStaticTranslations();
  updateGenerateButton();
  renderStats();
  renderOriginals();
  renderFilters();
  renderPhraseGrid();
  renderScore();
};

const playGeneratedMinuet = async () => {
  if (!state.minuet.fragments.length) {
    return;
  }

  stopAllPlayback("stop");
  await ensureAudioContext();
  await preloadGeneratedAudio();
  state.playbackKind = "generated";
  state.generatedButtonState = "stop";
  updatePlayButton();

  const runId = state.playbackRunId;
  let cursorTime = state.audioContext.currentTime + 0.06;

  for (const fragment of state.minuet.fragments) {
    if (runId !== state.playbackRunId) {
      return;
    }

    setActivePhrase(fragment.phraseId);
    renderPhraseGrid();

    const audioBuffer = await ensureAudioBuffer(fragment.playbackUrl);
    playAudio(fragment.playbackUrl, runId, cursorTime).catch((error) => {
      console.error(error);
    });

    const waitMs = Math.max(0, (cursorTime - state.audioContext.currentTime + audioBuffer.duration) * 1000);
    await new Promise((resolve) => {
      const timeoutId = window.setTimeout(resolve, waitMs);
      state.activeTimeouts.push(timeoutId);
    });
    cursorTime += audioBuffer.duration;
  }

  clearHighlights();
  renderPhraseGrid();
  resetGeneratedPlayState("replay");
};

const playSinglePhrase = async (letter, slot) => {
  const phraseId = getPhraseId(letter, slot);
  stopAllPlayback("play");
  await ensureAudioContext();
  state.playbackKind = "single";
  setActivePhrase(phraseId);
  renderPhraseGrid();

  try {
    await playAudio(`${SOURCE_BASE}/cells/${phraseId}.mp3`, state.playbackRunId);
  } finally {
    clearHighlights();
    renderPhraseGrid();
    resetGeneratedPlayState("play");
  }
};

const playOriginalMinuet = async (letter) => {
  if (state.activeFullLetter === letter) {
    stopAllPlayback("play");
    return;
  }

  stopAllPlayback("play");
  await ensureAudioContext();
  state.playbackKind = "full";
  state.activeFullLetter = letter;
  renderOriginals();

  try {
    await playAudio(`${SOURCE_BASE}/full/minuetto${letter.toUpperCase()}.mp3`, state.playbackRunId);
  } finally {
    state.activeFullLetter = null;
    renderOriginals();
    resetGeneratedPlayState("play");
  }
};

const rebuildMinuet = () => {
  const seed = document.querySelector("#seed-input").value;
  state.minuet = buildMinuet(seed);
  updateSelectedCellIds();
  renderApp();
};

const wireControls = () => {
  const generateButton = document.querySelector("#generate-button");
  const playButton = document.querySelector("#play-button");
  const stopButton = document.querySelector("#stop-button");
  const languageSelect = document.querySelector("#language-select");
  const filters = document.querySelector("#source-filters");
  const originals = document.querySelector("#originals-grid");
  const phraseGrid = document.querySelector("#phrase-grid");

  generateButton.addEventListener("click", () => {
    stopAllPlayback("play");
    rebuildMinuet();
  });

  playButton.addEventListener("click", () => {
    if (state.generatedButtonState === "stop" && state.playbackKind === "generated") {
      stopAllPlayback("play");
      return;
    }

    playGeneratedMinuet().catch((error) => {
      console.error(error);
      stopAllPlayback("play");
    });
  });

  stopButton.addEventListener("click", () => {
    stopAllPlayback("play");
  });

  languageSelect.addEventListener("change", () => {
    state.language = languageSelect.value;
    renderApp();
  });

  filters.addEventListener("change", (event) => {
    const input = event.target.closest('input[type="checkbox"]');
    if (!input) {
      return;
    }

    if (input.checked) {
      state.includedLetters.add(input.value);
    } else {
      state.includedLetters.delete(input.value);
    }

    stopAllPlayback("play");
    rebuildMinuet();
  });

  originals.addEventListener("click", (event) => {
    const button = event.target.closest(".original-button");
    if (!button) {
      return;
    }

    playOriginalMinuet(button.dataset.letter).catch((error) => {
      console.error(error);
      stopAllPlayback("play");
    });
  });

  phraseGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".phrase-cell");
    if (!button) {
      return;
    }

    playSinglePhrase(button.dataset.letter, Number(button.dataset.slot)).catch((error) => {
      console.error(error);
      stopAllPlayback("play");
    });
  });
};

const init = () => {
  state.minuet = buildMinuet("");
  updateSelectedCellIds();
  wireControls();
  renderApp();
};

init();

(function () {
  const STORAGE_KEY = "storyShelfOffline.v1";
  const TEXT_BACKUP_KEY = "storyShelfOffline.textBackup.v1";
  const MEDIA_DB_NAME = "storyShelfOffline.mediaVault.v1";
  const MEDIA_STORE_NAME = "media";
  const STATE_STORE_NAME = "state";
  const STATE_BACKUP_ID = "latest";
  const MEDIA_REF_PREFIX = "storyasset:";
  const READER_PERSONAL_KEY = "storyShelfReader.personal.v1";
  const READER_DOWNLOAD_CACHE = "storyshelf-reader-downloads-v1";
  const BUILDER_PERSONAL_KEY = "storyShelfBuilder.personal.v1";
  const IMPORT_PAGE_CHARACTER_LIMIT = 1800;
  const IMPORT_PAGE_EXTENSION_LIMIT = 500;
  const isReaderEdition = document.documentElement.dataset.edition === "reader";
  const isBuilderEdition = document.documentElement.dataset.edition === "builder";
  const hasAccountAccess = document.documentElement.dataset.accountAccess === "server";
  if (isBuilderEdition && !hasAccountAccess) {
    location.replace("./reader.html");
    return;
  }
  const appDisplayName = isReaderEdition ? "StoryShelf Reader" : isBuilderEdition ? "StoryShelf Builder" : "StoryShelf";

  const genreOptions = [
    "Action",
    "Adventure",
    "Alternate History",
    "Biography",
    "Comedy",
    "Coming of Age",
    "Crime",
    "Cyberpunk",
    "Drama",
    "Dystopian",
    "Educational",
    "Fairy Tale",
    "Faith",
    "Family",
    "Fantasy",
    "Folklore",
    "Historical",
    "Historical Fiction",
    "Holiday",
    "Horror",
    "Humor",
    "Kid Friendly",
    "Legal",
    "Literary",
    "Medical",
    "Memoir",
    "Middle Grade",
    "Military",
    "Music",
    "Mystery",
    "Mythology",
    "Nonfiction",
    "Paranormal",
    "Picture Book",
    "Poetry",
    "Political",
    "Post Apocalyptic",
    "Realistic",
    "Romance",
    "Satire",
    "Sci Fi",
    "Self Help",
    "Slice of Life",
    "Space Opera",
    "Sports",
    "Spy",
    "Steampunk",
    "Supernatural",
    "Survival",
    "Teen",
    "Time Travel",
    "Thriller",
    "Urban Fantasy",
    "War",
    "Western",
    "Young Adult",
  ];

  const pageThemes = {
    city: { label: "City Noir", background: "bg-city", border: "border-noir", visual: "visual-rain", music: "Rain Noir" },
    forest: { label: "Fantasy Forest", background: "bg-forest", border: "border-vines", visual: "visual-forest", music: "Greenwood" },
    cosmos: { label: "Sci Fi Lab", background: "bg-cosmos", border: "border-starship", visual: "visual-lab", music: "Orbit Pulse" },
    manor: { label: "Romance Manor", background: "bg-manor", border: "border-rose", visual: "visual-ballroom", music: "Velvet Hall" },
    desert: { label: "Desert Ruins", background: "bg-desert", border: "border-sandstone", visual: "visual-desert", music: "Desert Lantern" },
    ocean: { label: "Storm Coast", background: "bg-ocean", border: "border-tide", visual: "visual-ocean", music: "Storm Coast" },
    gothic: { label: "Gothic Castle", background: "bg-gothic", border: "border-gothic", visual: "visual-gothic", music: "Castle Dread" },
    cyber: { label: "Neon City", background: "bg-cyber", border: "border-neon", visual: "visual-cyber", music: "Neon Chase" },
    winter: { label: "Winter Court", background: "bg-winter", border: "border-frost", visual: "visual-winter", music: "Winter Glass" },
    volcano: { label: "Ember Cavern", background: "bg-volcano", border: "border-ember", visual: "visual-volcano", music: "Ember March" },
    western: { label: "Western Dusk", background: "bg-western", border: "border-brass", visual: "visual-western", music: "Prairie Dusk" },
    library: { label: "Ancient Library", background: "bg-library", border: "border-archive", visual: "visual-library", music: "Archive Dust" },
  };

  const collectorPapers = [
    { id: "collector-parchment", label: "Parchment" },
    { id: "collector-linen", label: "Linen" },
    { id: "collector-blueprint", label: "Blueprint" },
    { id: "collector-vellum", label: "Vellum" },
    { id: "collector-deckle", label: "Deckle Edge" },
    { id: "collector-illuminated", label: "Illuminated Manuscript" },
    { id: "collector-ledger", label: "Aged Ledger" },
    { id: "collector-leafpress", label: "Pressed Leaves" },
    { id: "collector-marble", label: "Marbled Endpaper" },
    { id: "collector-charred", label: "Charred Edge" },
  ];

  const musicPresets = {
    "Rain Noir": { root: 146.83, fifth: 220, wave: "triangle", gain: 0.035 },
    Greenwood: { root: 196, fifth: 293.66, wave: "sine", gain: 0.03 },
    "Orbit Pulse": { root: 110, fifth: 164.81, wave: "sawtooth", gain: 0.024 },
    "Velvet Hall": { root: 174.61, fifth: 261.63, wave: "triangle", gain: 0.028 },
    "Desert Lantern": { root: 164.81, fifth: 246.94, wave: "triangle", gain: 0.028 },
    "Storm Coast": { root: 130.81, fifth: 196, wave: "sine", gain: 0.032 },
    "Castle Dread": { root: 98, fifth: 146.83, wave: "triangle", gain: 0.026 },
    "Neon Chase": { root: 185, fifth: 277.18, wave: "sawtooth", gain: 0.022 },
    "Winter Glass": { root: 220, fifth: 329.63, wave: "sine", gain: 0.024 },
    "Ember March": { root: 116.54, fifth: 174.61, wave: "triangle", gain: 0.032 },
    "Prairie Dusk": { root: 146.83, fifth: 220, wave: "sine", gain: 0.027 },
    "Archive Dust": { root: 174.61, fifth: 261.63, wave: "triangle", gain: 0.024 },
  };

  const defaultState = {
    settings: {
      theme: "dark",
      readingMode: "flip",
      collectorPaper: true,
      fontSize: 19,
      zoom: 1,
      narratorStrategy: "default",
      narratorEngine: "system",
      neuralVoice: "",
      narratorVoice: "",
      narrationStyle: "natural",
    },
    library: {
      savedBookIds: [],
    },
    bookmarks: {},
    musicTracks: [],
    lastUsed: {
      bookCoverTheme: "cover-mystery",
      seriesCoverTheme: "cover-mystery",
      pageTheme: "city",
      collectorPaper: "collector-parchment",
      pageMusicChoice: "",
    },
    series: [],
    books: [],
  };

  let state = loadState();
  let view = { name: "books" };
  const viewHistory = [];
  let reader = { bookId: "", chapterIndex: 0, pageIndex: 0 };
  let musicRequested = false;
  let audioEngine = null;
  let narrationSession = 0;
  let narrationActive = false;
  let activeNarrationUtterance = null;
  let activeNarrationSource = null;
  let narrationAudioContext = null;
  let neuralNarratorWorker = null;
  let neuralNarratorRequestId = 0;
  const neuralNarratorRequests = new Map();
  let neuralNarratorStatus = { kind: "idle", message: "Neural voice pack: about 93 MB once", progress: null };
  let toastTimer = null;
  let storageWarningShown = false;
  let mediaDbPromise = null;
  const mediaSourceCache = new Map();
  const pendingMediaLoads = new Set();
  const missingMediaRefs = new Set();
  let deferredInstallPrompt = null;

  const app = document.getElementById("app");
  const modalRoot = document.getElementById("modal-root");
  const authorActions = new Set([
    "open-book-studio",
    "edit-book",
    "open-series-studio",
    "edit-series",
    "remove-series",
    "open-content-studio",
    "open-music-studio",
    "remove-music-track",
    "remove-book",
    "remove-chapter",
    "export-pack",
    "import-pack",
    "publish-reader-library",
  ]);

  function authorOnly(markup) {
    return isReaderEdition ? "" : markup;
  }

  function readerOnly(markup) {
    return isReaderEdition ? markup : "";
  }

  function loadState() {
    try {
      if (isReaderEdition) {
        const personal = readStoredState(READER_PERSONAL_KEY) || {};
        return normalizeState(mergeState(structuredClone(defaultState), {
          settings: personal.settings,
          library: personal.library,
          bookmarks: personal.bookmarks,
          lastUsed: personal.lastUsed,
          readerDownloads: personal.readerDownloads,
        }));
      }
      if (isBuilderEdition) {
        const personal = readStoredState(BUILDER_PERSONAL_KEY) || {};
        return normalizeState(mergeState(structuredClone(defaultState), {
          settings: personal.settings,
          library: personal.library,
          bookmarks: personal.bookmarks,
          lastUsed: personal.lastUsed,
        }));
      }
      const parsed = readStoredState(STORAGE_KEY);
      const backup = readStoredState(TEXT_BACKUP_KEY);
      if (!parsed && !backup) return normalizeState(structuredClone(defaultState));
      const restored = restoreMissingPages(parsed || backup, backup);
      return normalizeState(mergeState(structuredClone(defaultState), restored));
    } catch (error) {
      console.warn("Could not load saved StoryShelf data.", error);
      return normalizeState(structuredClone(defaultState));
    }
  }

  function readStoredState(key) {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      return null;
    }
  }

  function openMediaDb() {
    if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB is not available."));
    if (mediaDbPromise) return mediaDbPromise;
    mediaDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(MEDIA_DB_NAME, 2);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
          db.createObjectStore(MEDIA_STORE_NAME, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STATE_STORE_NAME)) {
          db.createObjectStore(STATE_STORE_NAME, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        mediaDbPromise = null;
        reject(request.error || new Error("Could not open media vault."));
      };
      request.onblocked = () => {
        mediaDbPromise = null;
        reject(new Error("Media vault is blocked by another open StoryShelf tab."));
      };
    });
    return mediaDbPromise;
  }

  async function putMediaAsset(asset) {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(MEDIA_STORE_NAME, "readwrite");
      transaction.objectStore(MEDIA_STORE_NAME).put(asset);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Could not save media."));
      transaction.onabort = () => reject(transaction.error || new Error("Media save was aborted."));
    });
  }

  async function getMediaAsset(ref) {
    const id = mediaAssetId(ref);
    if (!id) return null;
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(MEDIA_STORE_NAME, "readonly");
      const request = transaction.objectStore(MEDIA_STORE_NAME).get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not load media."));
    });
  }

  async function writeStateBackup(snapshot) {
    const db = await openMediaDb();
    const backup = {
      id: STATE_BACKUP_ID,
      savedAt: snapshot.savedAt || new Date().toISOString(),
      state: structuredClone(snapshot),
    };
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STATE_STORE_NAME, "readwrite");
      transaction.objectStore(STATE_STORE_NAME).put(backup);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error("Could not save protected state backup."));
      transaction.onabort = () => reject(transaction.error || new Error("Protected state backup was aborted."));
    });
  }

  async function readStateBackup() {
    const db = await openMediaDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STATE_STORE_NAME, "readonly");
      const request = transaction.objectStore(STATE_STORE_NAME).get(STATE_BACKUP_ID);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not read protected state backup."));
    });
  }

  function queueStateBackup(snapshot) {
    writeStateBackup(snapshot).catch((error) => {
      console.warn("StoryShelf could not update the protected state backup.", error);
    });
  }

  function promiseWithTimeout(promise, timeoutMs, message) {
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error(message)), timeoutMs);
      promise
        .then((value) => {
          window.clearTimeout(timer);
          resolve(value);
        })
        .catch((error) => {
          window.clearTimeout(timer);
          reject(error);
        });
    });
  }

  async function writeStateBackupWithTimeout(snapshot, timeoutMs = 1200) {
    await promiseWithTimeout(writeStateBackup(snapshot), timeoutMs, "Protected state backup timed out.");
  }

  async function restoreStateBackupFromVault() {
    const backup = await readStateBackup();
    if (!backup?.state) return false;
    const backupState = normalizeState(mergeState(structuredClone(defaultState), backup.state));
    const currentSavedAt = Date.parse(state.savedAt || "");
    const backupSavedAt = Date.parse(backup.savedAt || backupState.savedAt || "");
    const backupIsNewer = Number.isFinite(backupSavedAt) && (!Number.isFinite(currentSavedAt) || backupSavedAt > currentSavedAt);
    const currentHasNoSaveStamp = !Number.isFinite(currentSavedAt);
    const backupHasMoreContent = contentWeight(backupState) > contentWeight(state);
    if (!backupIsNewer && !(currentHasNoSaveStamp && backupHasMoreContent)) return false;
    state = backupState;
    saveState({ preservePersistedPages: false });
    render();
    showToast("Restored your latest protected book backup.");
    return true;
  }

  function contentWeight(source) {
    return (source.books || []).reduce((total, book) => {
      return total + (book.chapters || []).reduce((chapterTotal, chapter) => {
        return chapterTotal + 1000 + (chapter.pages || []).reduce((pageTotal, page) => pageTotal + 10 + String(page.text || "").length, 0);
      }, 0);
    }, 0);
  }

  async function saveDataUrlToMediaVault(dataUrl, category = "media", name = "asset") {
    if (!isInlineMedia(dataUrl)) return dataUrl || "";
    const id = `${slugBase(category)}-${slugBase(name)}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const ref = `${MEDIA_REF_PREFIX}${id}`;
    const asset = {
      id,
      dataUrl,
      category,
      name,
      updatedAt: new Date().toISOString(),
    };
    await putMediaAsset(asset);
    mediaSourceCache.set(ref, dataUrl);
    return ref;
  }

  async function fileToMediaRef(file, category = "media") {
    if (!file) return "";
    const dataUrl = await fileToDataUrl(file);
    try {
      return await saveDataUrlToMediaVault(dataUrl, category, file.name || category);
    } catch (error) {
      console.warn("Could not save media in the protected vault.", error);
      showToast("Media vault could not save this file. Try a smaller image or export a backup.");
      return dataUrl;
    }
  }

  function mediaAssetId(value) {
    return isMediaRef(value) ? value.slice(MEDIA_REF_PREFIX.length) : "";
  }

  function isMediaRef(value) {
    return typeof value === "string" && value.startsWith(MEDIA_REF_PREFIX);
  }

  function isInlineMedia(value) {
    return typeof value === "string" && value.startsWith("data:");
  }

  function mediaSrc(value) {
    if (!value) return "";
    if (!isMediaRef(value)) return value;
    if (mediaSourceCache.has(value)) return mediaSourceCache.get(value);
    if (!pendingMediaLoads.has(value) && !missingMediaRefs.has(value)) {
      pendingMediaLoads.add(value);
      getMediaAsset(value)
        .then((asset) => {
          if (asset?.dataUrl) {
            mediaSourceCache.set(value, asset.dataUrl);
            render();
          } else {
            missingMediaRefs.add(value);
          }
        })
        .catch((error) => {
          console.warn("Could not load protected media.", error);
          missingMediaRefs.add(value);
        })
        .finally(() => pendingMediaLoads.delete(value));
    }
    return "";
  }

  function setMediaVaultStatus(status) {
    window.storyShelfMediaVaultStatus = {
      dbName: MEDIA_DB_NAME,
      ...status,
    };
  }

  async function initializeMediaProtection() {
    try {
      await openMediaDb();
      setMediaVaultStatus({ enabled: true, message: "ready" });
      return true;
    } catch (error) {
      console.warn("Protected media storage is not available.", error);
      setMediaVaultStatus({ enabled: false, message: "unavailable" });
      return false;
    }
  }

  async function migrateInlineMediaToVault({ announce = false } = {}) {
    let migrated = 0;
    for (const book of state.books || []) {
      if (isInlineMedia(book.coverImage)) {
        book.coverImage = await saveDataUrlToMediaVault(book.coverImage, "book-cover", book.title);
        migrated += 1;
      }
      for (const chapter of book.chapters || []) {
        for (const page of chapter.pages || []) {
          if (isInlineMedia(page.visualImage)) {
            page.visualImage = await saveDataUrlToMediaVault(page.visualImage, "page-visual", `${book.title}-${chapter.title}-${page.title}`);
            migrated += 1;
          }
          if (isInlineMedia(page.borderImage)) {
            page.borderImage = await saveDataUrlToMediaVault(page.borderImage, "page-border", `${book.title}-${chapter.title}-${page.title}`);
            migrated += 1;
          }
          if (isInlineMedia(page.musicSrc)) {
            page.musicSrc = await saveDataUrlToMediaVault(page.musicSrc, "page-audio", `${book.title}-${chapter.title}-${page.title}`);
            migrated += 1;
          }
        }
      }
    }
    for (const series of state.series || []) {
      if (isInlineMedia(series.coverImage)) {
        series.coverImage = await saveDataUrlToMediaVault(series.coverImage, "series-cover", series.title);
        migrated += 1;
      }
    }
    for (const track of state.musicTracks || []) {
      if (isInlineMedia(track.src)) {
        track.src = await saveDataUrlToMediaVault(track.src, "music-track", track.title || track.fileName);
        migrated += 1;
      }
    }
    if (migrated) {
      saveState({ preservePersistedPages: false });
      render();
      if (announce) showToast(`${migrated} media file${migrated === 1 ? "" : "s"} moved into protected storage.`);
    }
    return migrated;
  }

  function mergeState(base, saved) {
    return {
      ...base,
      ...saved,
      settings: { ...base.settings, ...(saved.settings || {}) },
      library: { ...base.library, ...(saved.library || {}) },
      bookmarks: { ...(saved.bookmarks || {}) },
      lastUsed: { ...base.lastUsed, ...(saved.lastUsed || {}) },
      musicTracks: saved.musicTracks || base.musicTracks || [],
      series: saved.series || base.series,
      books: saved.books || base.books,
    };
  }

  function normalizeState(data) {
    data.settings = data.settings && typeof data.settings === "object" ? data.settings : {};
    if (data.settings.neuralRuntimeVersion !== "worker-v1") {
      data.settings.narratorEngine = "system";
      data.settings.neuralRuntimeVersion = "worker-v1";
    }
    data.lastUsed = normalizeLastUsed(data.lastUsed);
    const musicTracks = Array.isArray(data.musicTracks) ? data.musicTracks : [];
    const books = Array.isArray(data.books) ? data.books : [];
    const series = Array.isArray(data.series) ? data.series : [];
    data.musicTracks = musicTracks.map((track) => {
      const safeTrack = track && typeof track === "object" ? track : {};
      return {
        id: safeTrack.id,
        title: safeTrack.title || "Untitled Track",
        src: safeTrack.src || "",
        fileName: safeTrack.fileName || "",
        updatedAt: safeTrack.updatedAt || todayLocalDate(),
      };
    }).filter((track) => track.id && track.src);
    data.books = books.map((book, bookIndex) => {
      const safeBook = book && typeof book === "object" ? book : {};
      return {
        ...safeBook,
        id: safeBook.id || `book-${bookIndex + 1}`,
        title: safeBook.title || `Book ${bookIndex + 1}`,
        genres: uniqueFilters(safeBook.genres || safeBook.filters || []),
        chapters: normalizeChapters(safeBook.chapters),
      };
    });
    data.series = series.map((seriesItem, seriesIndex) => {
      const safeSeries = seriesItem && typeof seriesItem === "object" ? seriesItem : {};
      return {
        ...safeSeries,
        id: safeSeries.id || `series-${seriesIndex + 1}`,
        title: safeSeries.title || `Series ${seriesIndex + 1}`,
        filters: uniqueFilters(safeSeries.filters || []),
      };
    });
    return data;
  }

  function normalizeLastUsed(lastUsed = {}) {
    const safe = lastUsed && typeof lastUsed === "object" ? lastUsed : {};
    return {
      bookCoverTheme: coverThemeValue(safe.bookCoverTheme, "cover-mystery"),
      seriesCoverTheme: coverThemeValue(safe.seriesCoverTheme, "cover-mystery"),
      pageTheme: pageThemes[safe.pageTheme] ? safe.pageTheme : "city",
      collectorPaper: collectorPapers.some((paper) => paper.id === safe.collectorPaper)
        ? safe.collectorPaper
        : "collector-parchment",
      pageMusicChoice: typeof safe.pageMusicChoice === "string" ? safe.pageMusicChoice : "",
    };
  }

  function normalizeChapters(chapters) {
    return (Array.isArray(chapters) ? chapters : []).map((chapter, chapterIndex) => {
      const safeChapter = chapter && typeof chapter === "object" ? chapter : {};
      return {
        ...safeChapter,
        id: safeChapter.id || `chapter-${chapterIndex + 1}`,
        title: safeChapter.title || `Chapter ${chapterIndex + 1}`,
        pages: normalizePages(safeChapter.pages, chapterIndex),
      };
    });
  }

  function normalizePages(pages, chapterIndex) {
    return (Array.isArray(pages) ? pages : []).map((page, pageIndex) => {
      const safePage = page && typeof page === "object" ? page : {};
      const visualTheme = pageThemes[safePage.visualTheme] ? safePage.visualTheme : "city";
      const theme = pageThemes[visualTheme] || pageThemes.city;
      return {
        ...safePage,
        id:
          safePage.id ||
          slugBase(`${safePage.title || "page"}-${chapterIndex + 1}-${pageIndex + 1}`) ||
          `page-${chapterIndex + 1}-${pageIndex + 1}`,
        title: safePage.title || `Page ${pageIndex + 1}`,
        text: String(safePage.text || ""),
        visualTheme,
        background: safePage.background || theme.background,
        border: safePage.border || theme.border,
        paper: safePage.paper || "collector-parchment",
        music: safePage.music || theme.music,
        musicTrackId: safePage.musicTrackId || "",
        musicSrc: safePage.musicSrc || "",
        visualImage: safePage.visualImage || "",
        borderImage: safePage.borderImage || "",
      };
    });
  }

  function saveState(options = {}) {
    if (isReaderEdition) {
      try {
        localStorage.setItem(READER_PERSONAL_KEY, JSON.stringify({
          settings: state.settings,
          library: state.library,
          bookmarks: state.bookmarks,
          lastUsed: state.lastUsed,
          readerDownloads: state.readerDownloads || {},
          savedAt: new Date().toISOString(),
        }));
        return true;
      } catch (error) {
        console.warn("StoryShelf Reader could not save personal preferences.", error);
        return false;
      }
    }
    if (isBuilderEdition) {
      state = normalizeState(state);
      state.savedAt = new Date().toISOString();
      queueStateBackup(state);
      try {
        localStorage.setItem(BUILDER_PERSONAL_KEY, JSON.stringify({
          settings: state.settings,
          library: state.library,
          bookmarks: state.bookmarks,
          lastUsed: state.lastUsed,
          savedAt: state.savedAt,
        }));
        return true;
      } catch (error) {
        console.warn("StoryShelf Builder could not save personal preferences.", error);
        return false;
      }
    }
    const { preservePersistedPages = true } = options;
    if (preservePersistedPages) state = mergeWithPersistedPages(state);
    state = normalizeState(state);
    state.savedAt = new Date().toISOString();
    queueStateBackup(state);
    const textSnapshot = createTextSafeState(state);
    const coverSnapshot = createTextSafeState(state, { keepCoverImages: true });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      writeTextBackup(textSnapshot);
      return true;
    } catch (error) {
      if (!isStorageQuotaError(error)) throw error;
      return saveCompactState(coverSnapshot, textSnapshot, "Saved your pages with protected media references. Storage is nearly full.");
    }
  }

  function mergeWithPersistedPages(nextState) {
    const persisted = readStoredState(STORAGE_KEY);
    const backup = readStoredState(TEXT_BACKUP_KEY);
    if (!persisted && !backup) return nextState;
    nextState = restoreMissingPages(nextState, persisted);
    nextState = restoreMissingPages(nextState, backup);
    return nextState;
  }

  function restoreMissingPages(nextState, persisted) {
    if (!persisted) return nextState;
    const persistedBooks = new Map((Array.isArray(persisted.books) ? persisted.books : []).map((book) => [book.id, book]));
    return {
      ...nextState,
      books: (Array.isArray(nextState.books) ? nextState.books : []).map((book) =>
        mergeBookPages(book, persistedBooks.get(book.id))
      ),
    };
  }

  function createTextSafeState(source, options = {}) {
    const { keepCoverImages = false } = options;
    const snapshot = structuredClone(source);
    snapshot.musicTracks = (Array.isArray(snapshot.musicTracks) ? snapshot.musicTracks : [])
      .map((track) => ({
        ...track,
        src: compactMediaValue(track.src),
      }))
      .filter((track) => track.id && track.src);
    snapshot.books = (Array.isArray(snapshot.books) ? snapshot.books : []).map((book) => ({
      ...book,
      coverImage: compactMediaValue(book.coverImage, keepCoverImages),
      chapters: (Array.isArray(book.chapters) ? book.chapters : []).map((chapter) => ({
        ...chapter,
        pages: (Array.isArray(chapter.pages) ? chapter.pages : []).map((page) => ({
          ...page,
          visualImage: compactMediaValue(page.visualImage),
          borderImage: compactMediaValue(page.borderImage),
          musicSrc: compactMediaValue(page.musicSrc),
        })),
      })),
    }));
    snapshot.series = (Array.isArray(snapshot.series) ? snapshot.series : []).map((series) => ({
      ...series,
      coverImage: compactMediaValue(series.coverImage, keepCoverImages),
    }));
    return normalizeState(snapshot);
  }

  function compactMediaValue(value, keepInline = false) {
    if (!value) return "";
    if (isMediaRef(value)) return value;
    return keepInline ? value : "";
  }

  function writeTextBackup(textSnapshot) {
    try {
      localStorage.setItem(TEXT_BACKUP_KEY, JSON.stringify(textSnapshot));
    } catch (error) {
      if (!isStorageQuotaError(error)) throw error;
    }
  }

  function saveCompactState(primarySnapshot, backupSnapshot, message) {
    try {
      localStorage.removeItem(TEXT_BACKUP_KEY);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(primarySnapshot));
      localStorage.setItem(TEXT_BACKUP_KEY, JSON.stringify(backupSnapshot));
      showStorageWarning(message);
      return true;
    } catch (fallbackError) {
      if (primarySnapshot === backupSnapshot) {
        console.error("StoryShelf could not save even the text-only backup.", fallbackError);
        showToast("Storage is full locally. Protected backup will try to keep this chapter.");
        return false;
      }
      return saveCompactState(backupSnapshot, backupSnapshot, "Saved your page text. Some unprotected large media could not fit.");
    }
  }

  function isStorageQuotaError(error) {
    return error?.name === "QuotaExceededError" || error?.code === 22 || error?.code === 1014;
  }

  function showStorageWarning(message = "Saved your pages, but storage is full. Large images or music were left out.") {
    if (storageWarningShown) return;
    storageWarningShown = true;
    showToast(message);
  }

  function mergeBookPages(book, persistedBook) {
    const currentChapters = Array.isArray(book?.chapters) ? book.chapters : [];
    const persistedChapters = new Map(
      (Array.isArray(persistedBook?.chapters) ? persistedBook.chapters : []).map((chapter) => [chapter.id, chapter])
    );
    return {
      ...book,
      chapters: currentChapters.map((chapter) => mergeChapterPages(chapter, persistedChapters.get(chapter.id))),
    };
  }

  function mergeChapterPages(chapter, persistedChapter) {
    const currentPages = Array.isArray(chapter?.pages) ? chapter.pages : [];
    const persistedPages = Array.isArray(persistedChapter?.pages) ? persistedChapter.pages : [];
    if (!persistedPages.length) return { ...chapter, pages: currentPages };
    const currentPageKeys = new Set(currentPages.map(pageIdentity));
    const restoredPages = persistedPages.filter((page) => !currentPageKeys.has(pageIdentity(page)));
    return restoredPages.length ? { ...chapter, pages: [...currentPages, ...restoredPages] } : { ...chapter, pages: currentPages };
  }

  function pageIdentity(page) {
    return page?.id || `${page?.title || ""}\u0000${page?.text || ""}`;
  }

  function setView(next) {
    stopNarration();
    view = next;
    if (next.name !== "reader") {
      musicRequested = false;
      stopMusic();
    }
    render();
  }

  function navigateTo(next) {
    if (!sameView(view, next)) {
      viewHistory.push({ ...view });
      if (viewHistory.length > 50) viewHistory.shift();
    }
    setView(next);
  }

  function goBack(fallback = defaultBackView()) {
    let previous = null;
    while (viewHistory.length && !previous) {
      const candidate = viewHistory.pop();
      if (!sameView(candidate, view)) previous = candidate;
    }
    if (previous || fallback) setView(previous || fallback);
  }

  function canGoBack() {
    return viewHistory.some((candidate) => !sameView(candidate, view)) || Boolean(defaultBackView());
  }

  function defaultBackView() {
    if (view.name === "reader" && reader.bookId) return { name: "detail", bookId: reader.bookId };
    if (view.name === "seriesDetail") return { name: "series" };
    if (view.name === "detail") return { name: "books" };
    if (view.name !== "books") return { name: "books" };
    return null;
  }

  function sameView(first, second) {
    return (
      first?.name === second?.name &&
      (first?.bookId || "") === (second?.bookId || "") &&
      (first?.seriesId || "") === (second?.seriesId || "")
    );
  }

  function render() {
    document.documentElement.dataset.theme = state.settings.theme;
    document.documentElement.style.setProperty("--page-font-size", `${state.settings.fontSize}px`);
    document.documentElement.style.setProperty("--reader-zoom", state.settings.zoom);

    if (view.name === "reader") {
      renderReader();
      return;
    }

    app.className = "app-shell";
    app.innerHTML = `
      <header class="topbar">
        <div class="brand">
          <button class="icon-button app-back-button" data-action="go-back" aria-label="Go back" title="Go back" ${canGoBack() ? "" : "disabled"}>&larr;</button>
          <div class="brand-mark">SS</div>
          <div>
            <h1 class="brand-title">${isReaderEdition ? "StoryShelf Reader" : isBuilderEdition ? "StoryShelf Builder" : "StoryShelf Offline"}</h1>
          </div>
        </div>
        <nav class="tabs" aria-label="Main tabs">
          ${tabButton("books", "Books")}
          ${tabButton("series", "Series")}
          ${tabButton("library", "My Library")}
          ${tabButton("search", "Search")}
          ${tabButton("settings", "Settings")}
        </nav>
        <div class="top-actions">
          <button class="icon-button" data-action="toggle-theme" title="Toggle theme">${state.settings.theme === "dark" ? "L" : "D"}</button>
          ${authorOnly(`<button class="primary-button" data-action="open-book-studio">Add Book</button>`)}
          ${hasAccountAccess && isReaderEdition ? `<a class="ghost-button access-link" href="./owner/login">Owner sign-in</a>` : ""}
        </div>
      </header>
      <main class="main">${renderCurrentView()}</main>
    `;
    bindGlobalActions();
  }

  function tabButton(id, label) {
    return `<button class="tab-button ${view.name === id ? "active" : ""}" data-tab="${id}">${label}</button>`;
  }

  function renderCurrentView() {
    if (view.name === "books") return renderBooksView();
    if (view.name === "series") return renderSeriesView();
    if (view.name === "library") return renderLibraryView();
    if (view.name === "search") return renderSearchView();
    if (view.name === "settings") return renderSettingsView();
    if (view.name === "detail") return renderBookDetail(view.bookId);
    if (view.name === "seriesDetail") return renderSeriesDetail(view.seriesId);
    return renderBooksView();
  }

  function bindGlobalActions() {
    app.querySelectorAll("[data-tab]").forEach((button) => {
      button.addEventListener("click", () => navigateTo({ name: button.dataset.tab }));
    });

    app.querySelectorAll("[data-book]").forEach((button) => {
      button.addEventListener("click", () => navigateTo({ name: "detail", bookId: button.dataset.book }));
    });

    app.querySelectorAll("[data-series]").forEach((button) => {
      button.addEventListener("click", () => navigateTo({ name: "seriesDetail", seriesId: button.dataset.series }));
    });

    app.querySelectorAll("[data-action]").forEach((button) => {
      button.addEventListener("click", () => handleAction(button.dataset.action, button));
    });

    app.querySelectorAll("[data-row-scroll]").forEach((button) => {
      button.addEventListener("click", () => {
        const row = Array.from(app.querySelectorAll("[data-scroll-row]")).find(
          (item) => item.dataset.scrollRow === button.dataset.rowTarget,
        );
        if (!row) return;
        const direction = button.dataset.rowScroll === "next" ? 1 : -1;
        row.scrollBy({ left: direction * Math.max(row.clientWidth * 0.85, 260), behavior: "smooth" });
      });
    });

    app.querySelectorAll("input[data-setting], select[data-setting]").forEach((input) => {
      input.addEventListener("input", () => updateSetting(input));
      input.addEventListener("change", () => updateSetting(input));
    });

    const searchForm = app.querySelector("[data-search-form]");
    if (searchForm) {
      searchForm.addEventListener("input", renderSearchResults);
      searchForm.addEventListener("change", renderSearchResults);
      searchForm.addEventListener("submit", (event) => event.preventDefault());
    }
  }

  function handleAction(action, target) {
    if (isReaderEdition && authorActions.has(action)) {
      showToast("The Reader edition is read-only.");
      return;
    }
    if (action === "go-back") goBack();
    if (action === "open-reader-edition") location.href = "./reader.html";
    if (action === "install-app") installStoryShelf();
    if (action === "publish-reader-library") publishReaderLibrary(target);
    if (action === "preview-narrator") previewNarrator();
    if (action === "prepare-neural-narrator") prepareNeuralNarrator();
    if (action === "toggle-theme") {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      saveState();
      render();
    }
    if (action === "open-book-studio") openBookStudio();
    if (action === "edit-book") openBookStudio(target.dataset.bookId || "");
    if (action === "open-series-studio") openSeriesStudio("", target.dataset.parentId || "");
    if (action === "edit-series") openSeriesStudio(target.dataset.seriesId || "");
    if (action === "remove-series") confirmRemoveSeries(target.dataset.seriesId || "");
    if (action === "open-content-studio") openContentStudio(target.dataset.bookId);
    if (action === "open-music-studio") openMusicStudio();
    if (action === "remove-music-track") confirmRemoveMusicTrack(target.dataset.trackId);
    if (action === "back-books") goBack({ name: "books" });
    if (action === "back-series") goBack({ name: "series" });
    if (action === "save-book") toggleSaved(target.dataset.bookId);
    if (action === "remove-book") confirmRemoveBook(target.dataset.bookId);
    if (action === "remove-chapter") confirmRemoveChapter(target.dataset.bookId, Number(target.dataset.chapter || 0));
    if (action === "read-book") startReading(target.dataset.bookId, Number(target.dataset.chapter || 0));
    if (action === "resume-book") resumeBook(target.dataset.bookId);
    if (action === "download-book") downloadBook(target.dataset.bookId, target);
    if (action === "remove-book-download") removeBookDownload(target.dataset.bookId);
    if (action === "download-chapter") downloadChapter(target.dataset.bookId, Number(target.dataset.chapter || 0), target);
    if (action === "remove-chapter-download") removeChapterDownload(target.dataset.bookId, Number(target.dataset.chapter || 0));
    if (action === "export-pack") exportPack();
    if (action === "import-pack") document.getElementById("import-pack-input")?.click();
  }

  function updateSetting(input) {
    const key = input.dataset.setting;
    const value = input.type === "checkbox" ? input.checked : input.type === "range" ? Number(input.value) : input.value;
    state.settings[key] = key === "theme" ? (input.checked ? "dark" : "light") : value;
    if (["narratorEngine", "neuralVoice", "narratorVoice", "narrationStyle"].includes(key)) stopNarration();
    if (key === "narratorEngine" && value === "system") releaseNeuralNarratorWorker();
    saveState();
    if (key === "theme" || key === "fontSize" || key === "zoom" || key === "narratorEngine") {
      render();
    }
  }

  function renderBooksView() {
    const sorted = sortedBooks();
    const rows = [
      { title: "Recently Published or Updated", books: sorted },
      { title: "Mystery and Crime", books: booksByGenre(["Mystery", "Crime"]) },
      { title: "Fantasy, Sci Fi, and Adventure", books: booksByGenre(["Fantasy", "Sci Fi", "Adventure"]) },
      { title: "Romance, Comedy, and Realistic", books: booksByGenre(["Romance", "Comedy", "Realistic"]) },
    ];
    return `
      <div class="view-head">
        <div>
          <h2 class="view-title">Books</h2>
          <p class="view-copy">Browse covers, open details, jump into chapters, and resume from bookmarks offline.</p>
        </div>
        ${authorOnly(`<div class="toolbar-row">
          <button class="ghost-button" data-action="open-series-studio">Add Series</button>
          <button class="primary-button" data-action="open-book-studio">Add Book</button>
        </div>`)}
      </div>
      ${sorted.length
        ? rows.filter((row) => row.books.length).map((row) => renderBookRow(row.title, row.books)).join("")
        : `<p class="empty-text">${isReaderEdition ? "No books have been published yet." : "No books yet."}</p>`}
    `;
  }

  function renderBookRow(title, books) {
    return `
      <section class="section">
        <div class="section-head">
          <h3 class="section-title">${escapeHtml(title)}</h3>
          <span class="section-note">${books.length} ${books.length === 1 ? "title" : "titles"}</span>
        </div>
        <div class="book-row">
          ${books.map(renderBookTile).join("")}
        </div>
      </section>
    `;
  }

  function renderBookTile(book) {
    const pages = countPages(book);
    return `
      <button class="book-tile" data-book="${book.id}">
        ${renderCover(book, "cover")}
        <span class="tile-title">${escapeHtml(book.title)}</span>
        <span class="tile-meta">${escapeHtml(book.type)} ${book.bookNumber ? `#${book.bookNumber}` : ""} • ${pages} pages</span>
      </button>
    `;
  }

  function renderCover(item, className) {
    const coverSrc = mediaSrc(item.coverImage);
    if (coverSrc) {
      return `<div class="${className}"><img alt="" src="${escapeHtml(coverSrc)}" loading="lazy" decoding="async"></div>`;
    }
    return `
      <div class="${className}">
        <div class="cover-art ${item.coverTheme || "cover-mystery"}">
          <p class="cover-kicker">${escapeHtml(item.type || "Series")}</p>
          <h3 class="cover-title">${escapeHtml(item.title)}</h3>
        </div>
      </div>
    `;
  }

  function renderSeriesView() {
    const roots = state.series.filter((series) => !series.parentId);
    const seriesRows = seriesBookRows();
    return `
      <div class="view-head">
        <div>
          <h2 class="view-title">Series</h2>
          <p class="view-copy">Series work like folders. Add books, subseries, and deeper story collections in order.</p>
        </div>
        ${authorOnly(`<button class="primary-button" data-action="open-series-studio">Add Series</button>`)}
      </div>
      ${state.series.length ? `<div class="series-layout">
        <section>
          <div class="section-head"><h3 class="section-title">Series Folders</h3></div>
          <div class="series-tree">${roots.map((series) => renderSeriesNode(series)).join("")}</div>
        </section>
        <section>
          <div class="section-head"><h3 class="section-title">Browse Covers</h3></div>
          <div class="series-strip">${state.series.map(renderSeriesTile).join("")}</div>
          <section class="section">
            <div class="section-head"><h3 class="section-title">Books By Series</h3></div>
            ${seriesRows.length ? seriesRows.map((row, index) => renderSeriesBookRow(row, index)).join("") : `<p class="empty-text">No books have been assigned to a series yet.</p>`}
          </section>
        </section>
      </div>` : `<p class="empty-text">No series yet.</p>`}
    `;
  }

  function seriesBookRows() {
    return state.series
      .map((series) => ({
        series,
        books: orderedBooksForSeriesTree(series.id),
      }))
      .filter((row) => row.books.length)
      .sort((a, b) => seriesPathLabel(a.series.id).localeCompare(seriesPathLabel(b.series.id)));
  }

  function renderSeriesBookRow(row, index) {
    const rowId = `series-books-${slugBase(row.series.id)}-${index}`;
    const title = seriesPathLabel(row.series.id) || row.series.title;
    return `
      <section class="series-book-section">
        <div class="section-head compact-head">
          <div class="section-heading-group">
            <h4 class="section-title">${escapeHtml(title)}</h4>
            <span class="section-note">${row.books.length} ${row.books.length === 1 ? "title" : "titles"}</span>
          </div>
          <div class="row-controls" aria-label="${escapeHtml(title)} row controls">
            <button type="button" class="icon-button row-scroll-button" data-row-scroll="prev" data-row-target="${rowId}" aria-label="Scroll ${escapeHtml(title)} left">&lt;</button>
            <button type="button" class="icon-button row-scroll-button" data-row-scroll="next" data-row-target="${rowId}" aria-label="Scroll ${escapeHtml(title)} right">&gt;</button>
          </div>
        </div>
        <div class="row-clip">
          <div class="book-row controlled-row" data-scroll-row="${rowId}">
            ${row.books.map(renderBookTile).join("")}
          </div>
        </div>
      </section>
    `;
  }

  function renderSeriesNode(series) {
    const children = state.series.filter((item) => item.parentId === series.id);
    const books = orderedBooksForSeriesTree(series.id);
    const filters = seriesSearchFilters(series).slice(0, 4);
    return `
      <div class="series-node">
        <button class="book-tile" data-series="${series.id}">
          <strong>${escapeHtml(series.title)}</strong>
          <span class="tile-meta">${books.length} books or novellas</span>
          <span class="tile-meta">${filters.map(escapeHtml).join(", ")}</span>
        </button>
        ${children.map((child) => renderSeriesNode(child)).join("")}
      </div>
    `;
  }

  function renderSeriesTile(series) {
    const filters = seriesSearchFilters(series).slice(0, 3);
    return `
      <button class="series-tile" data-series="${series.id}">
        ${renderCover(series, "series-cover")}
        <span class="tile-title">${escapeHtml(series.title)}</span>
        <span class="tile-meta">${orderedBooksForSeriesTree(series.id).length} titles</span>
        <span class="tile-meta">${filters.map(escapeHtml).join(", ")}</span>
      </button>
    `;
  }

  function renderLibraryView() {
    const saved = state.library.savedBookIds.map(findBook).filter(Boolean);
    const bookmarked = Object.keys(state.bookmarks).map(findBook).filter(Boolean);
    const downloaded = state.books.filter((book) => book.chapters.some((chapter) => chapter.pages.length > 0));
    return `
      <div class="view-head">
        <div>
          <h2 class="view-title">My Library</h2>
          <p class="view-copy">Saved books, bookmarks, and offline content packs live here.</p>
        </div>
        ${authorOnly(`<div class="toolbar-row">
          <button class="ghost-button" data-action="import-pack">Import Pack</button>
          <button class="ghost-button" data-action="export-pack">Export Pack</button>
          <input id="import-pack-input" class="hidden" type="file" accept="application/json">
        </div>`)}
      </div>
      <section class="section">
        <div class="section-head">
          <h3 class="section-title">Saved Books</h3>
          ${authorOnly(`<button class="primary-button" data-action="open-book-studio">Add Book</button>`)}
        </div>
        <div class="library-list">${saved.map(renderLibraryItem).join("") || `<p class="empty-text">No saved books yet.</p>`}</div>
      </section>
      <section class="section">
        <div class="section-head"><h3 class="section-title">Bookmarks</h3></div>
        <div class="library-list">${bookmarked.map(renderBookmarkItem).join("") || `<p class="empty-text">No bookmarks yet.</p>`}</div>
      </section>
      ${readerOnly(`<section class="section">
        <div class="section-head"><h3 class="section-title">Offline Downloads</h3></div>
        <div class="library-list">${downloaded.map(renderLibraryItem).join("") || `<p class="empty-text">No books or chapters downloaded yet.</p>`}</div>
      </section>`)}
      ${authorOnly(`<section class="section">
        <div class="studio-grid">
          <div class="studio-panel">
            <h3>Create Content</h3>
            <div class="toolbar-row">
              <button class="primary-button" data-action="open-book-studio">Add Book or Novella</button>
              <button class="ghost-button" data-action="open-series-studio">Add Series or Subseries</button>
            </div>
          </div>
          <div class="studio-panel">
            <h3>Content Pack</h3>
            <p class="meta-text">Export creates a JSON pack with your books, series, pages, bookmarks, and reader settings. Import adds or replaces local content.</p>
            <div class="toolbar-row">
              <button class="ghost-button" data-action="export-pack">Export</button>
              <button class="ghost-button" data-action="import-pack">Import</button>
            </div>
          </div>
        </div>
      </section>`)}
    `;
  }

  function renderLibraryItem(book) {
    const canRead = book.chapters.some((chapter) => chapter.pages.length > 0);
    return `
      <div class="library-item">
        ${renderCover(book, "mini-cover")}
        <div>
          <strong>${escapeHtml(book.title)}</strong>
          <p class="tile-meta">${escapeHtml(book.type)} • ${book.genres.map(escapeHtml).join(", ")}</p>
        </div>
        <div class="toolbar-row">
          <button class="ghost-button" data-book="${book.id}">Details</button>
          ${canRead
            ? `<button class="primary-button" data-action="resume-book" data-book-id="${book.id}">Read</button>`
            : `<button class="ghost-button" data-book="${book.id}">Choose Download</button>`}
        </div>
      </div>
    `;
  }

  function renderBookmarkItem(book) {
    const mark = state.bookmarks[book.id];
    const chapter = book.chapters[mark.chapterIndex];
    const canResume = Boolean(chapter?.pages?.length);
    return `
      <div class="library-item">
        ${renderCover(book, "mini-cover")}
        <div>
          <strong>${escapeHtml(book.title)}</strong>
          <p class="tile-meta">${escapeHtml(chapter?.title || "Chapter")} • Page ${mark.pageIndex + 1}</p>
        </div>
        <div class="toolbar-row">
          ${canResume
            ? `<button class="primary-button" data-action="resume-book" data-book-id="${book.id}">Resume</button>`
            : `<button class="ghost-button" data-book="${book.id}">Download Chapter</button>`}
        </div>
      </div>
    `;
  }

  function renderSearchView() {
    return `
      <div class="view-head">
        <div>
          <h2 class="view-title">Search</h2>
          <p class="view-copy">Find books and series by title, multiple filters, book number, or book type.</p>
        </div>
      </div>
      <form class="search-controls" data-search-form>
        <div class="field">
          <label for="search-title">Title</label>
          <input id="search-title" name="title" type="search" placeholder="Search by title">
        </div>
        <div class="field">
          <label for="search-scope">Results</label>
          <select id="search-scope" name="scope">
            <option value="all">Books and series</option>
            <option value="books">Books only</option>
            <option value="series">Series only</option>
          </select>
        </div>
        <div class="field">
          <label for="search-number">Book Number</label>
          <input id="search-number" name="number" type="number" min="0" step="0.5" placeholder="1">
        </div>
        <div class="field">
          <label for="search-type">Type</label>
          <select id="search-type" name="type">
            <option value="">Book or novella</option>
            <option>Book</option>
            <option>Novella</option>
          </select>
        </div>
        <div></div>
        ${renderFilterCheckboxes("genres", [], "searchCustomGenres", "", "Filters")}
      </form>
      <div id="search-results" class="search-grid">${renderSearchCards(state.books, state.series)}</div>
    `;
  }

  function renderSearchResults() {
    const form = app.querySelector("[data-search-form]");
    const fields = form.elements;
    const title = fields.title.value.trim().toLowerCase();
    const selectedFilters = getSelectedFilters(form, "genres", "searchCustomGenres");
    const number = fields.number.value;
    const type = fields.type.value;
    const scope = fields.scope.value;
    const bookResults = scope === "series" ? [] : state.books.filter((book) => {
      const matchesTitle = !title || book.title.toLowerCase().includes(title);
      const matchesFilters = selectedFilters.every((filter) => itemFilters(book).includes(filter));
      const matchesNumber = !number || Number(book.bookNumber) === Number(number);
      const matchesType = !type || book.type === type;
      return matchesTitle && matchesFilters && matchesNumber && matchesType;
    });
    const seriesResults =
      scope === "books" || number || type
        ? []
        : state.series.filter((series) => {
            const matchesTitle = !title || series.title.toLowerCase().includes(title);
            const matchesFilters = selectedFilters.every((filter) => seriesSearchFilters(series).includes(filter));
            return matchesTitle && matchesFilters;
          });
    app.querySelector("#search-results").innerHTML =
      renderSearchCards(bookResults, seriesResults) || `<p class="empty-text">No matching books or series.</p>`;
    app.querySelectorAll("#search-results [data-book]").forEach((button) => {
      button.addEventListener("click", () => navigateTo({ name: "detail", bookId: button.dataset.book }));
    });
    app.querySelectorAll("#search-results [data-series]").forEach((button) => {
      button.addEventListener("click", () => navigateTo({ name: "seriesDetail", seriesId: button.dataset.series }));
    });
    app.querySelectorAll("#search-results [data-action]").forEach((button) => {
      button.addEventListener("click", () => handleAction(button.dataset.action, button));
    });
  }

  function renderSearchCards(books) {
    return books.map((book) => `
      <div class="search-card">
        ${renderCover(book, "mini-cover")}
        <div>
          <strong>${escapeHtml(book.title)}</strong>
          <p class="tile-meta">${escapeHtml(book.type)} #${book.bookNumber || "N/A"} • ${book.genres.map(escapeHtml).join(", ")}</p>
        </div>
        <div class="toolbar-row">
          <button class="ghost-button" data-book="${book.id}">Details</button>
          <button class="primary-button" data-action="resume-book" data-book-id="${book.id}">Read</button>
        </div>
      </div>
    `).join("");
  }

  function renderSearchCards(books, seriesItems = []) {
    return [
      ...books.map((book) => `
      <div class="search-card">
        ${renderCover(book, "mini-cover")}
        <div>
          <strong>${escapeHtml(book.title)}</strong>
          <p class="tile-meta">${escapeHtml(book.type)} #${book.bookNumber || "N/A"} - ${itemFilters(book).map(escapeHtml).join(", ")}</p>
        </div>
        <div class="toolbar-row">
          <button class="ghost-button" data-book="${book.id}">Details</button>
          <button class="primary-button" data-action="resume-book" data-book-id="${book.id}">Read</button>
        </div>
      </div>
    `),
      ...seriesItems.map((series) => `
      <div class="search-card">
        ${renderCover(series, "mini-cover")}
        <div>
          <strong>${escapeHtml(series.title)}</strong>
          <p class="tile-meta">Series - ${seriesSearchFilters(series).map(escapeHtml).join(", ")}</p>
        </div>
        <div class="toolbar-row">
          <button class="primary-button" data-series="${series.id}">Open</button>
        </div>
      </div>
    `),
    ].join("");
  }

  function renderSettingsView() {
    return `
      <div class="view-head">
        <div>
          <h2 class="view-title">Settings</h2>
          <p class="view-copy">Reader display, paper, music, bookmarks, and narration preferences.</p>
        </div>
      </div>
      <div class="settings-grid">
        ${hasAccountAccess && isBuilderEdition ? `
          <section class="settings-band account-band">
            <div><h3>Owner account</h3><p class="meta-text">Signed in to StoryShelf Builder.</p></div>
            <form method="post" action="./owner/logout">
              <button type="submit" class="ghost-button">Sign out</button>
            </form>
          </section>` : ""}
        <section class="settings-band install-app-band">
          <div class="install-app-row">
            <img class="install-app-icon" src="icons/apple-touch-icon.png" alt="" width="72" height="72">
            <div class="install-app-copy">
              <h3>Install ${appDisplayName}</h3>
              <p class="meta-text">Install directly from this link on iPhone, iPad, or Mac. No App Store is required.</p>
            </div>
            <div class="toolbar-row">
              ${authorOnly(`<button type="button" class="ghost-button" data-action="open-reader-edition">Open Reader Edition</button>`)}
              ${isBuilderEdition && hasAccountAccess ? `<button type="button" class="ghost-button" data-action="publish-reader-library">Publish Books to Reader</button>` : ""}
              <button type="button" class="primary-button" data-action="install-app" ${isStandaloneApp() ? "disabled" : ""}>${isStandaloneApp() ? "Installed" : "Install App"}</button>
            </div>
          </div>
        </section>
        <section class="settings-band">
          <h3>Appearance</h3>
          ${renderSwitch("Dark Mode", "theme", state.settings.theme === "dark", "theme-toggle")}
          ${renderSwitch("Collector Paper", "collectorPaper", state.settings.collectorPaper, "paper-toggle")}
          <div class="field">
            <label for="font-size">Font Size: ${state.settings.fontSize}px</label>
            <input id="font-size" data-setting="fontSize" type="range" min="15" max="28" value="${state.settings.fontSize}">
          </div>
          <div class="field">
            <label for="reader-zoom">Zoom: ${Math.round(state.settings.zoom * 100)}%</label>
            <input id="reader-zoom" data-setting="zoom" type="range" min="0.85" max="1.45" step="0.05" value="${state.settings.zoom}">
          </div>
        </section>
        <section class="settings-band">
          <h3>Reading</h3>
          <p class="setting-label">Page Movement</p>
          <div class="segmented">
            <button class="${state.settings.readingMode === "flip" ? "active" : ""}" data-setting-button="readingMode" data-value="flip">Flip</button>
            <button class="${state.settings.readingMode === "scroll" ? "active" : ""}" data-setting-button="readingMode" data-value="scroll">Scroll</button>
          </div>
          <p class="setting-label">Narrator Choice</p>
          <select data-setting="narratorStrategy">
            <option value="default" ${selected("default", state.settings.narratorStrategy)}>Default for book</option>
            <option value="oneForAll" ${selected("oneForAll", state.settings.narratorStrategy)}>One narrator for all books</option>
            <option value="perBook" ${selected("perBook", state.settings.narratorStrategy)}>One narrator per book</option>
          </select>
          <div class="field narration-setting">
            <label for="narrator-engine">Narration Quality</label>
            <select id="narrator-engine" data-setting="narratorEngine">
              <option value="system" ${selected("system", state.settings.narratorEngine)}>Device voice - stable</option>
              <option value="neural" ${selected("neural", state.settings.narratorEngine)}>Neural voice pack - background</option>
            </select>
          </div>
          <div class="field narration-setting">
            <label for="narration-style">Delivery Style</label>
            <select id="narration-style" data-setting="narrationStyle">
              <option value="natural" ${selected("natural", state.settings.narrationStyle)}>Natural and smooth</option>
              <option value="warm" ${selected("warm", state.settings.narrationStyle)}>Warm and relaxed</option>
              <option value="dramatic" ${selected("dramatic", state.settings.narrationStyle)}>Dramatic</option>
              <option value="clear" ${selected("clear", state.settings.narrationStyle)}>Clear and brisk</option>
            </select>
          </div>
          ${state.settings.narratorEngine === "system" ? `
            <div class="field narration-setting">
              <label for="narrator-voice">Device Voice</label>
              <select id="narrator-voice" data-setting="narratorVoice">
                ${renderNarratorVoiceOptions()}
              </select>
            </div>
          ` : `
            <div class="field narration-setting">
              <label for="neural-voice">Neural Voice</label>
              <select id="neural-voice" data-setting="neuralVoice">
                ${renderNeuralVoiceOptions()}
              </select>
            </div>
            <div class="neural-pack-status" data-neural-status data-status="${escapeHtml(neuralNarratorStatus.kind)}">
              <span data-neural-status-text>${escapeHtml(neuralNarratorStatus.message)}</span>
              <progress data-neural-progress max="100" value="${neuralNarratorStatus.progress ?? 0}" ${neuralNarratorStatus.progress === null ? "hidden" : ""}></progress>
            </div>
          `}
          <div class="toolbar-row narration-actions">
            <button type="button" class="ghost-button" data-action="preview-narrator">Preview Narrator</button>
            ${state.settings.narratorEngine === "neural" ? `<button type="button" class="ghost-button" data-action="prepare-neural-narrator">Prepare Offline Voice</button>` : ""}
          </div>
          <p class="meta-text">${state.settings.narratorEngine === "neural" ? "Neural generation runs separately from the reader so the app stays responsive. The model and voices you use are cached for offline reading." : "Device voice uses very little memory and is the safest choice for long reading sessions."}</p>
        </section>
        <section class="settings-band">
          <div class="section-head">
            <h3>Music Library</h3>
            ${authorOnly(`<button class="primary-button" data-action="open-music-studio">Add Music</button>`)}
          </div>
          <div class="music-list">
            ${renderMusicTrackList(isReaderEdition)}
          </div>
        </section>
      </div>
    `;
  }

  async function installStoryShelf() {
    if (isStandaloneApp()) {
      showToast(`${appDisplayName} is already installed on this device.`);
      return;
    }
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice.catch(() => null);
      deferredInstallPrompt = null;
      render();
      return;
    }
    openInstallGuide();
  }

  function openInstallGuide() {
    const appName = appDisplayName;
    const appleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const appleMac = /Macintosh|MacIntel/i.test(`${navigator.userAgent} ${navigator.platform}`) && !appleMobile;
    const steps = appleMobile
      ? [
          "Open this link in Safari.",
          "Tap the Share button.",
          "Choose Add to Home Screen.",
          "Turn on Open as Web App, then tap Add.",
        ]
      : appleMac
        ? [
            "Open this link in Safari.",
            "Choose File, then Add to Dock.",
            "Confirm the StoryShelf name and select Add.",
          ]
        : [
            "Open this link in your browser.",
            "Open the browser menu and choose Install App or Add to Home Screen.",
            "Confirm the StoryShelf installation.",
          ];
    openModal(`
      <div class="modal-head">
        <h2 class="section-title">Install ${appName}</h2>
        <button type="button" class="icon-button" data-close-modal aria-label="Close" title="Close">X</button>
      </div>
      <div class="modal-body install-guide">
        <div class="install-guide-brand">
          <img class="install-app-icon" src="icons/apple-touch-icon.png" alt="" width="72" height="72">
          <div>
            <strong>${appName}</strong>
            <p class="meta-text">Available from the Home Screen or Dock after installation.</p>
          </div>
        </div>
        <ol class="install-steps">
          ${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
        </ol>
      </div>
      <div class="modal-actions">
        <button type="button" class="primary-button" data-close-modal>Done</button>
      </div>
    `);
  }

  function isStandaloneApp() {
    return window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;
  }

  function renderMusicTrackList(readOnly = false) {
    if (!state.musicTracks.length) {
      return `<p class="meta-text">No custom music added yet.</p>`;
    }
    return state.musicTracks.map((track) => `
      <div class="music-item">
        <div>
          <strong>${escapeHtml(track.title)}</strong>
          <p class="tile-meta">${escapeHtml(track.fileName || "Custom audio")} - ${formatDate(track.updatedAt)}</p>
        </div>
        ${readOnly ? "" : `<button class="danger-button" data-action="remove-music-track" data-track-id="${track.id}">Remove</button>`}
      </div>
    `).join("");
  }

  function renderSwitch(label, setting, checked, id) {
    if (setting === "theme") {
      return `
        <div class="switch">
          <label for="${id}">${label}</label>
          <input id="${id}" data-setting="${setting}" type="checkbox" ${checked ? "checked" : ""} value="dark">
        </div>
      `;
    }
    return `
      <div class="switch">
        <label for="${id}">${label}</label>
        <input id="${id}" data-setting="${setting}" type="checkbox" ${checked ? "checked" : ""}>
      </div>
    `;
  }

  function renderBookDetail(bookId) {
    const book = findBook(bookId);
    if (!book) return `<p>Book not found.</p>`;
    const series = findSeries(book.seriesId);
    const isSaved = state.library.savedBookIds.includes(book.id);
    const bookmark = state.bookmarks[book.id];
    const downloadedChapters = book.chapters.filter((chapter) => chapter.pages.length > 0).length;
    const downloadableChapters = book.chapters.filter((chapter) => chapterPageCount(chapter) > 0).length;
    const allDownloaded = downloadableChapters > 0 && downloadedChapters === downloadableChapters;
    const canRead = isReaderEdition ? downloadedChapters > 0 : countPages(book) > 0;
    const canResume = Boolean(bookmark && book.chapters[bookmark.chapterIndex]?.pages?.length);
    return `
      <div class="toolbar-row">
        <button class="ghost-button" data-action="back-books">Back</button>
        ${series ? `<button class="ghost-button" data-series="${series.id}">${escapeHtml(series.title)}</button>` : ""}
      </div>
      <section class="section detail-grid">
        ${renderCover(book, "detail-cover")}
        <div>
          <div class="badge-row">
            <span class="badge strong">${escapeHtml(book.type)}</span>
            ${book.bookNumber ? `<span class="badge">Book #${book.bookNumber}</span>` : ""}
            ${itemFilters(book).map((genre) => `<span class="badge">${escapeHtml(genre)}</span>`).join("")}
          </div>
          <h2 class="detail-title">${escapeHtml(book.title)}</h2>
          <p class="detail-description">${escapeHtml(book.description)}</p>
          <div class="stat-grid">
            <div class="stat"><b>${book.chapters.length}</b><span>Chapters</span></div>
            <div class="stat"><b>${countPages(book)}</b><span>Pages</span></div>
            <div class="stat"><b>${itemFilters(book).length}</b><span>Filters</span></div>
            <div class="stat"><b>${formatDate(book.updatedAt)}</b><span>Updated</span></div>
          </div>
          <div class="toolbar-row">
            ${
              canRead
                ? `<button class="primary-button" data-action="${canResume ? "resume-book" : "read-book"}" data-book-id="${book.id}">${canResume ? "Resume Bookmark" : "Start Reading"}</button>`
                : `<button class="primary-button" type="button" disabled>${isReaderEdition ? "Download a Chapter First" : "Add Content First"}</button>`
            }
            <button class="ghost-button" data-action="save-book" data-book-id="${book.id}">${isSaved ? "Saved" : "Save to Library"}</button>
            ${readerOnly(`
              ${allDownloaded
                ? `<button class="danger-button" data-action="remove-book-download" data-book-id="${book.id}">Remove Book Download</button>`
                : `<button class="ghost-button" data-action="download-book" data-book-id="${book.id}" ${downloadableChapters ? "" : "disabled"}>${downloadableChapters ? "Download Book" : "No Pages Available"}</button>`}
              ${downloadedChapters > 0 && !allDownloaded
                ? `<button class="danger-button" data-action="remove-book-download" data-book-id="${book.id}">Remove Downloads</button>`
                : ""}
            `)}
            ${authorOnly(`
              <button class="ghost-button" data-action="edit-book" data-book-id="${book.id}">Edit Book</button>
              <button class="ghost-button" data-action="open-content-studio" data-book-id="${book.id}">Manage Content</button>
              <button class="danger-button" data-action="remove-book" data-book-id="${book.id}">Remove Book</button>
            `)}
          </div>
        </div>
      </section>
      <section class="section">
        <div class="section-head"><h3 class="section-title">Select Chapter</h3></div>
        <div class="chapter-list">
          ${book.chapters.map((chapter, index) => renderChapterRow(book, chapter, index)).join("") || `<p class="empty-text">No chapters yet.</p>`}
        </div>
      </section>
    `;
  }

  function renderChapterRow(book, chapter, index) {
    const canRead = chapter.pages.length > 0;
    const pageCount = chapterPageCount(chapter);
    return `
      <div class="chapter-row">
        <div class="chapter-index">${index + 1}</div>
        <div>
          <strong>${escapeHtml(chapter.title)}</strong>
          <p class="tile-meta">${pageCount} ${pageCount === 1 ? "page" : "pages"}${isReaderEdition && canRead ? " - Downloaded" : ""}</p>
        </div>
        <div class="toolbar-row">
          ${isReaderEdition
            ? canRead
              ? `<button class="primary-button" data-action="read-book" data-book-id="${book.id}" data-chapter="${index}">Read</button>
                 <button class="danger-button" data-action="remove-chapter-download" data-book-id="${book.id}" data-chapter="${index}">Remove Download</button>`
              : `<button class="primary-button" data-action="download-chapter" data-book-id="${book.id}" data-chapter="${index}" ${pageCount ? "" : "disabled"}>${pageCount ? "Download Chapter" : "No Pages Yet"}</button>`
            : canRead
              ? `<button class="primary-button" data-action="read-book" data-book-id="${book.id}" data-chapter="${index}">Read</button>`
              : `<button class="primary-button" type="button" disabled>No Pages Yet</button>`}
          ${authorOnly(`<button class="danger-button" data-action="remove-chapter" data-book-id="${book.id}" data-chapter="${index}">Remove</button>`)}
        </div>
      </div>
    `;
  }

  function renderSeriesDetail(seriesId) {
    const series = findSeries(seriesId);
    if (!series) return `<p>Series not found.</p>`;
    const children = state.series.filter((item) => item.parentId === series.id);
    const books = orderedBooksForSeriesTree(series.id);
    const filters = seriesSearchFilters(series);
    return `
      <div class="toolbar-row">
        <button class="ghost-button" data-action="back-series">Back</button>
        ${authorOnly(`
          <button class="ghost-button" data-action="edit-series" data-series-id="${series.id}">Edit Series</button>
          <button class="primary-button" data-action="open-series-studio" data-parent-id="${series.id}">Add Subseries</button>
          <button class="danger-button" data-action="remove-series" data-series-id="${series.id}">Delete Series</button>
        `)}
      </div>
      <section class="section detail-grid">
        ${renderCover(series, "series-cover")}
        <div>
          <div class="badge-row">
            <span class="badge strong">Series</span>
            ${filters.map((filter) => `<span class="badge">${escapeHtml(filter)}</span>`).join("")}
          </div>
          <h2 class="detail-title">${escapeHtml(series.title)}</h2>
          <p class="detail-description">${escapeHtml(series.description)}</p>
          <div class="stat-grid">
            <div class="stat"><b>${books.length}</b><span>Titles</span></div>
            <div class="stat"><b>${children.length}</b><span>Subseries</span></div>
            <div class="stat"><b>${filters.length}</b><span>Filters</span></div>
            <div class="stat"><b>${countSeriesPages(series.id)}</b><span>Pages</span></div>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="section-head"><h3 class="section-title">Books In Order</h3></div>
        <div class="book-row">${books.map(renderBookTile).join("") || `<p class="empty-text">No books in this series yet.</p>`}</div>
      </section>
      <section class="section">
        <div class="section-head"><h3 class="section-title">Subseries</h3></div>
        <div class="series-strip">${children.map(renderSeriesTile).join("") || `<p class="empty-text">No subseries yet.</p>`}</div>
      </section>
    `;
  }

  function renderReader() {
    const book = findBook(reader.bookId);
    if (!book) {
      setView({ name: "books" });
      return;
    }
    const position = readablePosition(book, reader.chapterIndex, reader.pageIndex);
    if (!position) {
      setView({ name: "detail", bookId: book.id });
      return;
    }
    reader = { bookId: book.id, chapterIndex: position.chapterIndex, pageIndex: position.pageIndex };
    const chapter = book.chapters[reader.chapterIndex];
    const page = chapter.pages[reader.pageIndex];
    const nextChapterIndex = nextReadableChapterIndex(book, reader.chapterIndex);
    const nextChapter = nextChapterIndex > -1 ? book.chapters[nextChapterIndex] : null;
    const isLastPage = reader.pageIndex >= chapter.pages.length - 1;
    const nextChapterButton = nextChapter
      ? `<button class="primary-button" data-reader-action="next-chapter">Next Chapter: ${escapeHtml(nextChapter.title)}</button>`
      : "";
    app.className = "reader-shell";
    app.innerHTML = `
      <header class="reader-topbar">
        <div class="reader-exit-actions">
          <button class="icon-button" data-reader-action="back" aria-label="Go back" title="Go back">&larr;</button>
          <button class="ghost-button" data-reader-action="close">Library</button>
        </div>
        <div class="reader-title">
          <h1>${escapeHtml(book.title)}</h1>
          <p>${escapeHtml(chapter.title)} • ${state.settings.readingMode === "flip" ? `Page ${reader.pageIndex + 1} of ${chapter.pages.length}` : `${chapter.pages.length} pages`}</p>
        </div>
        <div class="reader-tools">
          <button class="toolbar-button" data-reader-action="bookmark">Bookmark</button>
          <button class="toolbar-button" data-reader-action="narrate">${isNarrating() ? "Stop Voice" : "Narrate"}</button>
          <button class="toolbar-button" data-reader-action="music">${musicRequested ? "Stop Music" : "Play Music"}</button>
          <button class="icon-button" data-reader-action="font-down" title="Smaller text">A-</button>
          <button class="icon-button" data-reader-action="font-up" title="Larger text">A+</button>
          <button class="icon-button" data-reader-action="mode" title="Flip or scroll">${state.settings.readingMode === "flip" ? "S" : "F"}</button>
        </div>
      </header>
      <main class="reader-stage ${state.settings.readingMode === "scroll" ? "reader-scroll" : ""}">
        <div class="reader-frame">
          ${
            state.settings.readingMode === "scroll"
              ? chapter.pages.map((chapterPage, pageIndex) => renderPage(book, chapter, chapterPage, pageIndex)).join("")
              : renderPage(book, chapter, page, reader.pageIndex)
          }
          ${
            state.settings.readingMode === "flip"
              ? `<div class="reader-nav">
                  <button class="ghost-button" data-reader-action="prev" ${reader.pageIndex === 0 ? "disabled" : ""}>Previous</button>
                  <button class="primary-button" data-reader-action="next" ${isLastPage ? "disabled" : ""}>Next</button>
                  ${isLastPage ? nextChapterButton : ""}
                </div>`
              : nextChapterButton
                ? `<div class="reader-nav">${nextChapterButton}</div>`
                : ""
          }
        </div>
      </main>
    `;
    app.querySelectorAll("[data-reader-action]").forEach((button) => {
      button.addEventListener("click", () => handleReaderAction(button.dataset.readerAction, button));
    });
    if (musicRequested) {
      startMusic(page);
    }
  }

  function renderPage(book, chapter, page, pageIndex) {
    const visualSrc = mediaSrc(page.visualImage);
    const borderSrc = mediaSrc(page.borderImage);
    const hasImage = Boolean(visualSrc);
    const hasBorderImage = Boolean(borderSrc);
    const paperClass = state.settings.collectorPaper ? page.paper || "collector-parchment" : "";
    return `
      <article class="page-shell ${hasBorderImage ? "has-border-image" : ""}" data-page-index="${pageIndex}"${
        hasBorderImage ? ` style="--border-image-source: url(&quot;${escapeHtml(borderSrc)}&quot;)"` : ""
      }>
        <div class="page-background ${page.background || "bg-city"}"></div>
        <div class="page-border-image"></div>
        <div class="page-border ${page.border || "border-noir"}"></div>
        <div class="paper ${paperClass}">
          <div class="page-header">
            <span>${escapeHtml(chapter.title)}</span>
            <span>${escapeHtml(page.music || "Ambient")}</span>
          </div>
          <div class="page-body ${hasImage ? "" : "text-only"}">
            <div class="page-text">${escapeHtml(page.text)}</div>
            ${hasImage ? `<div class="page-visual"><img alt="" src="${escapeHtml(visualSrc)}"></div>` : ""}
          </div>
          <div class="page-footer">
            <span>${escapeHtml(book.title)}</span>
            <span>Page ${pageIndex + 1}</span>
          </div>
        </div>
      </article>
    `;
  }

  function handleReaderAction(action) {
    const book = findBook(reader.bookId);
    if (!book) {
      setView({ name: "books" });
      return;
    }
    const position = readablePosition(book, reader.chapterIndex, reader.pageIndex);
    if (!position) {
      setView({ name: "detail", bookId: reader.bookId });
      return;
    }
    reader = { bookId: book.id, chapterIndex: position.chapterIndex, pageIndex: position.pageIndex };
    const chapter = book.chapters[reader.chapterIndex];
    if (action === "back") {
      goBack({ name: "detail", bookId: reader.bookId });
    }
    if (action === "close") {
      setView({ name: "detail", bookId: reader.bookId });
    }
    if (action === "prev" && reader.pageIndex > 0) {
      reader.pageIndex -= 1;
      renderReader();
    }
    if (action === "next" && reader.pageIndex < chapter.pages.length - 1) {
      reader.pageIndex += 1;
      renderReader();
    }
    if (action === "next-chapter") {
      const nextChapterIndex = nextReadableChapterIndex(book, reader.chapterIndex);
      if (nextChapterIndex > -1) {
        reader.chapterIndex = nextChapterIndex;
        reader.pageIndex = 0;
        renderReader();
      }
    }
    if (action === "bookmark") {
      state.bookmarks[book.id] = {
        chapterIndex: reader.chapterIndex,
        pageIndex: reader.pageIndex,
        savedAt: new Date().toISOString(),
      };
      if (!state.library.savedBookIds.includes(book.id)) state.library.savedBookIds.push(book.id);
      saveState();
      renderReader();
    }
    if (action === "font-down") {
      state.settings.fontSize = Math.max(15, state.settings.fontSize - 1);
      saveState();
      renderReader();
    }
    if (action === "font-up") {
      state.settings.fontSize = Math.min(28, state.settings.fontSize + 1);
      saveState();
      renderReader();
    }
    if (action === "mode") {
      state.settings.readingMode = state.settings.readingMode === "flip" ? "scroll" : "flip";
      saveState();
      renderReader();
    }
    if (action === "narrate") {
      toggleNarration(currentPageText());
      renderReader();
    }
    if (action === "music") {
      musicRequested = !musicRequested;
      if (!musicRequested) stopMusic();
      renderReader();
    }
  }

  function chapterContentUrl(chapter) {
    const path = String(chapter?.contentPath || "").replace(/^\.\//, "");
    return path ? `./${path}` : "";
  }

  function readerDownloadRecords() {
    if (!state.readerDownloads || typeof state.readerDownloads !== "object") state.readerDownloads = {};
    return state.readerDownloads;
  }

  async function openReaderDownloadCache() {
    return "caches" in window ? caches.open(READER_DOWNLOAD_CACHE) : null;
  }

  async function downloadChapterPackage(book, chapterIndex) {
    const chapter = book?.chapters?.[chapterIndex];
    const contentUrl = chapterContentUrl(chapter);
    if (!chapter || !contentUrl) throw new Error("This chapter does not have a published download.");
    const response = await fetch(contentUrl, { cache: "no-store" });
    if (!response.ok) throw new Error(`Chapter download returned ${response.status}.`);
    const cache = await openReaderDownloadCache();
    const cacheCopy = response.clone();
    const payload = await response.json();
    if (cache) await cache.put(contentUrl, cacheCopy);
    const assets = Array.isArray(payload.assets) ? payload.assets : [];
    for (const asset of assets) {
      const assetResponse = await fetch(asset, { cache: "no-store" });
      if (cache && assetResponse.ok) await cache.put(asset, assetResponse.clone());
    }
    chapter.pages = normalizePages(payload.pages, chapterIndex);
    readerDownloadRecords()[contentUrl] = { assets, downloadedAt: new Date().toISOString() };
    saveState();
    return chapter.pages.length;
  }

  async function downloadChapter(bookId, chapterIndex, button) {
    const book = findBook(bookId);
    if (!book) return;
    const originalLabel = button?.textContent || "Download Chapter";
    if (button) {
      button.disabled = true;
      button.textContent = "Downloading...";
    }
    try {
      const pages = await downloadChapterPackage(book, chapterIndex);
      render();
      showToast(`Chapter downloaded for offline reading: ${pages} pages.`);
    } catch (error) {
      console.warn("StoryShelf could not download the chapter.", error);
      showToast("Chapter download failed. Check the connection and try again.");
      if (button) {
        button.disabled = false;
        button.textContent = originalLabel;
      }
    }
  }

  async function downloadBook(bookId, button) {
    const book = findBook(bookId);
    if (!book) return;
    const originalLabel = button?.textContent || "Download Book";
    if (button) button.disabled = true;
    try {
      const pending = book.chapters
        .map((chapter, index) => ({ chapter, index }))
        .filter(({ chapter }) => chapterPageCount(chapter) > 0 && !chapter.pages.length);
      for (let position = 0; position < pending.length; position += 1) {
        const { index } = pending[position];
        if (button) button.textContent = `Downloading ${position + 1} of ${pending.length}`;
        await downloadChapterPackage(book, index);
      }
      render();
      showToast(`${book.title} is ready for offline reading.`);
    } catch (error) {
      console.warn("StoryShelf could not download the book.", error);
      showToast("Book download stopped. Already completed chapters remain available.");
      if (button) {
        button.disabled = false;
        button.textContent = originalLabel;
      }
    }
  }

  async function removeChapterDownload(bookId, chapterIndex) {
    const book = findBook(bookId);
    const chapter = book?.chapters?.[chapterIndex];
    if (!chapter) return;
    const contentUrl = chapterContentUrl(chapter);
    const records = readerDownloadRecords();
    const removedAssets = records[contentUrl]?.assets || [];
    delete records[contentUrl];
    chapter.pages = [];
    const cache = await openReaderDownloadCache();
    if (cache && contentUrl) await cache.delete(contentUrl);
    await removeUnusedDownloadedAssets(cache, removedAssets);
    saveState();
    render();
    showToast("Chapter download removed. Its cover and details are still available.");
  }

  async function removeBookDownload(bookId) {
    const book = findBook(bookId);
    if (!book) return;
    const records = readerDownloadRecords();
    const cache = await openReaderDownloadCache();
    const removedAssets = [];
    for (const chapter of book.chapters) {
      const contentUrl = chapterContentUrl(chapter);
      removedAssets.push(...(records[contentUrl]?.assets || []));
      delete records[contentUrl];
      chapter.pages = [];
      if (cache && contentUrl) await cache.delete(contentUrl);
    }
    await removeUnusedDownloadedAssets(cache, removedAssets);
    saveState();
    render();
    showToast(`${book.title} was removed from offline downloads.`);
  }

  async function removeUnusedDownloadedAssets(cache, candidates) {
    if (!cache) return;
    const retained = new Set(
      Object.values(readerDownloadRecords()).flatMap((record) => Array.isArray(record?.assets) ? record.assets : []),
    );
    for (const asset of new Set(candidates)) {
      if (!retained.has(asset)) await cache.delete(asset);
    }
  }

  async function hydrateReaderDownloads() {
    const cache = await openReaderDownloadCache();
    const records = readerDownloadRecords();
    if (!cache) return;
    for (const book of state.books) {
      for (let index = 0; index < book.chapters.length; index += 1) {
        const chapter = book.chapters[index];
        const contentUrl = chapterContentUrl(chapter);
        if (!contentUrl || !records[contentUrl]) continue;
        const response = await cache.match(contentUrl);
        if (!response) {
          delete records[contentUrl];
          continue;
        }
        try {
          const payload = await response.json();
          chapter.pages = normalizePages(payload.pages, index);
        } catch (error) {
          delete records[contentUrl];
        }
      }
    }
  }

  function startReading(bookId, chapterIndex = 0) {
    const book = findBook(bookId);
    if (!book) {
      setView({ name: "books" });
      return;
    }
    const position = readablePosition(book, chapterIndex, 0);
    if (!position) {
      setView({ name: "detail", bookId });
      return;
    }
    reader = { bookId, chapterIndex: position.chapterIndex, pageIndex: position.pageIndex };
    navigateTo({ name: "reader" });
  }

  function resumeBook(bookId) {
    const book = findBook(bookId);
    if (!book) {
      setView({ name: "books" });
      return;
    }
    const mark = state.bookmarks[bookId];
    const position = readablePosition(book, mark?.chapterIndex || 0, mark?.pageIndex || 0);
    if (!position) {
      setView({ name: "detail", bookId });
      return;
    }
    reader = {
      bookId,
      chapterIndex: position.chapterIndex,
      pageIndex: position.pageIndex,
    };
    navigateTo({ name: "reader" });
  }

  function readablePosition(book, chapterIndex = 0, pageIndex = 0) {
    const preferredChapter = book.chapters[chapterIndex];
    if (preferredChapter?.pages?.length) {
      return {
        chapterIndex,
        pageIndex: Math.min(pageIndex, preferredChapter.pages.length - 1),
      };
    }
    const firstChapterWithPages = book.chapters.findIndex((chapter) => chapter.pages.length > 0);
    if (firstChapterWithPages === -1) return null;
    return { chapterIndex: firstChapterWithPages, pageIndex: 0 };
  }

  function nextReadableChapterIndex(book, currentChapterIndex) {
    return book.chapters.findIndex((chapter, index) => index > currentChapterIndex && chapter.pages.length > 0);
  }

  function currentPageText() {
    const book = findBook(reader.bookId);
    if (!book) return "";
    const position = readablePosition(book, reader.chapterIndex, reader.pageIndex);
    if (!position) return "";
    const chapter = book.chapters[position.chapterIndex];
    const page = chapter.pages[position.pageIndex];
    return `${book.title}. ${chapter.title}. ${page.text}`;
  }

  function toggleNarration(text) {
    if (!supportsNarration()) {
      showToast("Narration is not supported by this browser.");
      return;
    }
    if (isNarrating() || systemNarrationBusy()) {
      stopNarration();
      return;
    }
    startNarration(text);
  }

  function previewNarrator() {
    if (!supportsNarration()) {
      showToast("Narration is not supported by this browser.");
      return;
    }
    if (isNarrating() || systemNarrationBusy()) {
      stopNarration();
      return;
    }
    startNarration(
      "The evening settled quietly over the library. Each word arrived with room to breathe, carrying the story forward like a familiar voice beside the fire.",
    );
  }

  function startNarration(text) {
    const chunks = splitNarrationText(text);
    if (!chunks.length || !supportsNarration()) return;

    stopNarration();
    const session = ++narrationSession;
    narrationActive = true;
    updateNarrationButtons();

    if (state.settings.narratorEngine === "neural" && "WebAssembly" in window) {
      const context = ensureNarrationAudioContext();
      context?.resume().catch(() => {});
      startNeuralNarration(chunks, session);
      return;
    }

    startSystemNarration(chunks, session);
  }

  function startSystemNarration(chunks, session) {
    if (!supportsSystemNarration()) {
      finishNarration(session);
      showToast("No device narrator is available.");
      return;
    }
    const profile = narrationProfile();
    const voice = preferredNarratorVoice(narratorVoices());
    let chunkIndex = 0;

    const speakNext = () => {
      if (!narrationActive || session !== narrationSession) return;
      if (chunkIndex >= chunks.length) {
        finishNarration(session);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunks[chunkIndex]);
      chunkIndex += 1;
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = navigator.language || "en-US";
      }
      utterance.rate = profile.rate;
      utterance.pitch = profile.pitch;
      utterance.volume = 1;
      utterance.onend = () => {
        activeNarrationUtterance = null;
        speakNext();
      };
      utterance.onerror = (event) => {
        if (session !== narrationSession || event.error === "canceled" || event.error === "interrupted") return;
        finishNarration(session);
        showToast("The narrator stopped unexpectedly. Try another installed voice.");
      };
      activeNarrationUtterance = utterance;
      speechSynthesis.speak(utterance);
    };

    speakNext();
  }

  function supportsNarration() {
    return "WebAssembly" in window || supportsSystemNarration();
  }

  function supportsSystemNarration() {
    return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  }

  function systemNarrationBusy() {
    return supportsSystemNarration() && (speechSynthesis.speaking || speechSynthesis.pending);
  }

  function isNarrating() {
    return narrationActive;
  }

  function stopNarration() {
    narrationSession += 1;
    narrationActive = false;
    activeNarrationUtterance = null;
    if (activeNarrationSource) {
      try {
        activeNarrationSource.stop();
      } catch (error) {
        // The source may already have reached its natural end.
      }
      activeNarrationSource = null;
    }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    updateNarrationButtons();
  }

  function finishNarration(session) {
    if (session !== narrationSession) return;
    narrationActive = false;
    activeNarrationUtterance = null;
    activeNarrationSource = null;
    updateNarrationButtons();
  }

  function updateNarrationButtons() {
    const readerButton = app.querySelector('[data-reader-action="narrate"]');
    if (readerButton) readerButton.textContent = isNarrating() ? "Stop Voice" : "Narrate";
    const previewButton = app.querySelector('[data-action="preview-narrator"]');
    if (previewButton) previewButton.textContent = isNarrating() ? "Stop Preview" : "Preview Narrator";
  }

  function narrationProfile() {
    const profiles = {
      natural: { rate: 0.96, pitch: 0.98 },
      warm: { rate: 0.9, pitch: 0.96 },
      dramatic: { rate: 0.88, pitch: 0.94 },
      clear: { rate: 1.02, pitch: 1 },
    };
    return profiles[state.settings.narrationStyle] || profiles.natural;
  }

  const neuralVoices = [
    { id: "af_heart", label: "Heart", detail: "American, expressive" },
    { id: "af_bella", label: "Bella", detail: "American, warm" },
    { id: "af_nicole", label: "Nicole", detail: "American, audiobook" },
    { id: "af_kore", label: "Kore", detail: "American, clear" },
    { id: "af_aoede", label: "Aoede", detail: "American, bright" },
    { id: "af_sarah", label: "Sarah", detail: "American, composed" },
    { id: "am_fenrir", label: "Fenrir", detail: "American, resonant" },
    { id: "am_michael", label: "Michael", detail: "American, relaxed" },
    { id: "bf_emma", label: "Emma", detail: "British, warm" },
    { id: "bf_isabella", label: "Isabella", detail: "British, poised" },
    { id: "bm_fable", label: "Fable", detail: "British, storyteller" },
    { id: "bm_george", label: "George", detail: "British, measured" },
  ];

  function renderNeuralVoiceOptions() {
    const currentVoice = String(state.settings.neuralVoice || "");
    return [
      `<option value="" ${selected("", currentVoice)}>Best voice for each book</option>`,
      ...neuralVoices.map(
        (voice) => `<option value="${voice.id}" ${selected(voice.id, currentVoice)}>${escapeHtml(`${voice.label} - ${voice.detail}`)}</option>`,
      ),
    ].join("");
  }

  function preferredNeuralVoice() {
    const selectedVoice = String(state.settings.neuralVoice || "");
    if (neuralVoices.some((voice) => voice.id === selectedVoice)) return selectedVoice;
    if (state.settings.narratorStrategy === "oneForAll" || !reader.bookId) return "af_heart";
    const book = findBook(reader.bookId);
    const candidates = ["af_heart", "af_bella", "af_nicole", "am_fenrir", "am_michael", "bf_emma", "bm_fable"];
    const narratorKey = `${book?.narrator || ""}-${book?.id || reader.bookId}`;
    return candidates[stableTextNumber(narratorKey) % candidates.length];
  }

  async function prepareNeuralNarrator() {
    try {
      await getNeuralNarrator();
      setNeuralNarratorStatus("loading", "Saving selected voice for offline reading...", null);
      await cacheNeuralVoice(preferredNeuralVoice());
      setNeuralNarratorStatus("ready", "Neural voice pack ready offline", null);
      showToast("Neural narrator is ready for offline reading.");
    } catch (error) {
      if (error?.name === "AbortError") return;
      console.warn("StoryShelf could not prepare the neural narrator.", error);
      showToast("Neural voice download failed. Check the connection and try again.");
    }
  }

  async function cacheNeuralVoice(voiceId) {
    if (!("caches" in window)) return;
    const voiceUrl = `https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/${voiceId}.bin`;
    const cache = await caches.open("kokoro-voices");
    if (await cache.match(voiceUrl)) return;
    const response = await fetch(voiceUrl);
    if (!response.ok) throw new Error(`Voice download failed with status ${response.status}.`);
    await cache.put(voiceUrl, response.clone());
  }

  async function getNeuralNarrator() {
    setNeuralNarratorStatus("loading", "Preparing neural voice pack...", 0);
    try {
      await requestNeuralNarrator("prepare");
      setNeuralNarratorStatus("ready", "Neural voice pack ready offline", null);
      return true;
    } catch (error) {
      if (error?.name === "AbortError") throw error;
      setNeuralNarratorStatus("error", "Neural voice pack could not start safely", null);
      throw error;
    }
  }

  function requestNeuralNarrator(action, payload = {}) {
    const worker = ensureNeuralNarratorWorker();
    if (!worker) return Promise.reject(new Error("Background narration is not supported."));
    const id = ++neuralNarratorRequestId;
    return new Promise((resolve, reject) => {
      neuralNarratorRequests.set(id, { resolve, reject });
      worker.postMessage({ id, action, ...payload });
    });
  }

  function ensureNeuralNarratorWorker() {
    if (neuralNarratorWorker) return neuralNarratorWorker;
    if (!("Worker" in window)) return null;
    const worker = new Worker("./neural-narrator.worker.js?v=crashSafe2", { type: "module" });
    worker.addEventListener("message", (event) => {
      const message = event.data || {};
      if (message.type === "progress") {
        updateNeuralDownloadProgress(message);
        return;
      }
      const request = neuralNarratorRequests.get(message.id);
      if (!request) return;
      neuralNarratorRequests.delete(message.id);
      if (message.type === "error") request.reject(new Error(message.message || "Neural narration failed."));
      else request.resolve(message);
    });
    worker.addEventListener("error", (event) => {
      failNeuralNarratorWorker(new Error(event.message || "The neural narrator stopped."));
    });
    worker.addEventListener("messageerror", () => {
      failNeuralNarratorWorker(new Error("The neural narrator returned unreadable audio."));
    });
    neuralNarratorWorker = worker;
    return worker;
  }

  function failNeuralNarratorWorker(error) {
    neuralNarratorRequests.forEach((request) => request.reject(error));
    neuralNarratorRequests.clear();
    neuralNarratorWorker?.terminate();
    neuralNarratorWorker = null;
    setNeuralNarratorStatus("error", "Neural voice stopped; device voice is still available", null);
  }

  function releaseNeuralNarratorWorker() {
    const error = new DOMException("Neural narration was turned off.", "AbortError");
    neuralNarratorRequests.forEach((request) => request.reject(error));
    neuralNarratorRequests.clear();
    neuralNarratorWorker?.terminate();
    neuralNarratorWorker = null;
  }

  function updateNeuralDownloadProgress(progress) {
    if (progress?.status !== "progress") return;
    const percentage = progress.total ? Math.max(0, Math.min(100, Math.round((progress.loaded / progress.total) * 100))) : null;
    const isModel = String(progress.file || "").endsWith(".onnx");
    const message = isModel
      ? `Downloading neural model${percentage === null ? "" : ` - ${percentage}%`}`
      : "Preparing neural voice pack...";
    setNeuralNarratorStatus("loading", message, percentage);
  }

  function setNeuralNarratorStatus(kind, message, progress) {
    neuralNarratorStatus = { kind, message, progress };
    const status = document.querySelector("[data-neural-status]");
    const text = status?.querySelector("[data-neural-status-text]");
    const progressBar = status?.querySelector("[data-neural-progress]");
    const button = document.querySelector('[data-action="prepare-neural-narrator"]');
    if (status) status.dataset.status = kind;
    if (text) text.textContent = message;
    if (progressBar) {
      progressBar.hidden = progress === null;
      progressBar.value = progress ?? 0;
    }
    if (button) {
      button.disabled = kind === "loading";
      button.textContent = kind === "ready" ? "Voice Pack Ready" : kind === "loading" ? "Preparing Voice..." : "Prepare Offline Voice";
    }
  }

  async function startNeuralNarration(chunks, session) {
    try {
      await getNeuralNarrator();
      const profile = narrationProfile();
      for (const chunk of chunks) {
        if (!narrationActive || session !== narrationSession) return;
        const audio = await requestNeuralNarrator("generate", {
          text: chunk,
          voice: preferredNeuralVoice(),
          speed: profile.rate,
        });
        if (!narrationActive || session !== narrationSession) return;
        await playNeuralAudio(audio.samples, audio.samplingRate, session);
      }
      finishNarration(session);
    } catch (error) {
      if (!narrationActive || session !== narrationSession) return;
      console.warn("StoryShelf neural narration failed.", error);
      if (supportsSystemNarration()) {
        showToast("Neural voice is unavailable. Using the device narrator.");
        startSystemNarration(chunks, session);
      } else {
        finishNarration(session);
        showToast("The neural voice could not start.");
      }
    }
  }

  function ensureNarrationAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!narrationAudioContext) narrationAudioContext = new AudioContextClass();
    return narrationAudioContext;
  }

  function playNeuralAudio(samples, samplingRate, session) {
    const context = ensureNarrationAudioContext();
    if (!context) return Promise.reject(new Error("Web Audio is not supported."));
    if (!(samples instanceof Float32Array)) return Promise.reject(new Error("The neural voice returned invalid audio."));
    const buffer = context.createBuffer(1, samples.length, samplingRate);
    buffer.copyToChannel(samples, 0);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
    activeNarrationSource = source;
    return new Promise((resolve) => {
      source.onended = () => {
        if (activeNarrationSource === source) activeNarrationSource = null;
        resolve();
      };
      if (session !== narrationSession) {
        resolve();
        return;
      }
      source.start();
    });
  }

  function narratorVoices() {
    if (!("speechSynthesis" in window)) return [];
    return [...speechSynthesis.getVoices()].sort((first, second) => {
      const scoreDifference = naturalVoiceScore(second) - naturalVoiceScore(first);
      return scoreDifference || first.name.localeCompare(second.name);
    });
  }

  function preferredNarratorVoice(voices) {
    if (!voices.length) return null;
    const selectedVoice = String(state.settings.narratorVoice || "");
    if (selectedVoice) {
      const exactVoice = voices.find((voice) => voiceKey(voice) === selectedVoice || voice.name === selectedVoice);
      if (exactVoice) return exactVoice;
    }

    if (state.settings.narratorStrategy === "oneForAll" || !reader.bookId) return voices[0];
    const highestScore = naturalVoiceScore(voices[0]);
    const naturalCandidates = voices
      .filter((voice) => naturalVoiceScore(voice) >= highestScore - 18)
      .slice(0, 4);
    const book = findBook(reader.bookId);
    const narratorKey = `${book?.narrator || ""}-${book?.id || reader.bookId}`;
    return naturalCandidates[stableTextNumber(narratorKey) % naturalCandidates.length] || voices[0];
  }

  function naturalVoiceScore(voice) {
    const name = String(voice?.name || "").toLowerCase();
    const language = String(voice?.lang || "").toLowerCase();
    const browserLanguage = String(navigator.language || "en-US").toLowerCase();
    let score = 0;
    if (/natural|neural|premium|enhanced/.test(name)) score += 100;
    if (/online/.test(name)) score += 55;
    if (/aria|ava|jenny|sonia|libby|ryan|guy|samantha|daniel|serena|google us english/.test(name)) score += 24;
    if (/zira/.test(name)) score += 20;
    else if (/mark|hazel|susan|george/.test(name)) score += 8;
    if (language === browserLanguage) score += 30;
    else if (language.split("-")[0] === browserLanguage.split("-")[0]) score += 22;
    else if (language.startsWith("en")) score += 14;
    if (voice?.localService) score += 8;
    if (voice?.default) score += 4;
    if (/espeak|festival|compact|desktop/.test(name)) score -= 80;
    return score;
  }

  function voiceKey(voice) {
    return String(voice?.voiceURI || voice?.name || "");
  }

  function renderNarratorVoiceOptions() {
    const voices = narratorVoices();
    const currentVoice = String(state.settings.narratorVoice || "");
    const options = [
      `<option value="" ${selected("", currentVoice)}>Best natural voice (automatic)</option>`,
    ];
    if (currentVoice && !voices.some((voice) => voiceKey(voice) === currentVoice || voice.name === currentVoice)) {
      options.push(`<option value="${escapeHtml(currentVoice)}" selected>${escapeHtml(currentVoice)} (unavailable)</option>`);
    }
    if (!voices.length) {
      options.push(`<option value="" disabled>System voices are still loading</option>`);
      return options.join("");
    }

    const seen = new Set();
    voices.forEach((voice) => {
      const key = voiceKey(voice);
      if (!key || seen.has(key)) return;
      seen.add(key);
      const quality = /natural|neural|premium|enhanced/i.test(voice.name) ? "Natural" : "Standard";
      const availability = voice.localService ? "Offline" : "Online";
      const label = `${voice.name} - ${voice.lang || "Unknown language"} - ${quality}, ${availability}`;
      options.push(`<option value="${escapeHtml(key)}" ${selected(key, currentVoice)}>${escapeHtml(label)}</option>`);
    });
    return options.join("");
  }

  function refreshNarratorVoiceSelect() {
    const select = document.getElementById("narrator-voice");
    if (!select) return;
    select.innerHTML = renderNarratorVoiceOptions();
  }

  function initializeNarratorVoices() {
    if (!("speechSynthesis" in window)) return;
    const refresh = () => refreshNarratorVoiceSelect();
    if (speechSynthesis.addEventListener) {
      speechSynthesis.addEventListener("voiceschanged", refresh);
    } else {
      speechSynthesis.onvoiceschanged = refresh;
    }
    speechSynthesis.getVoices();
  }

  async function initializeNeuralNarratorStatus() {
    if (!("caches" in window)) return;
    try {
      const cacheNames = await caches.keys();
      for (const cacheName of cacheNames) {
        const requests = await (await caches.open(cacheName)).keys();
        const hasModel = requests.some(
          (request) => request.url.includes("Kokoro-82M-v1.0-ONNX") && /model_(quantized|q8f16)\.onnx/.test(request.url),
        );
        if (hasModel) {
          setNeuralNarratorStatus("cached", "Neural voice pack cached on this device", null);
          return;
        }
      }
    } catch (error) {
      console.warn("StoryShelf could not inspect the neural voice cache.", error);
    }
  }

  function stableTextNumber(value) {
    let number = 0;
    for (const character of String(value || "")) {
      number = (number * 31 + character.charCodeAt(0)) >>> 0;
    }
    return number;
  }

  function splitNarrationText(text, maximumLength = 360) {
    const paragraphs = String(text || "")
      .replace(/\r/g, "")
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    const chunks = [];

    paragraphs.forEach((paragraph) => {
      const sentences = narrationSentences(paragraph);
      let current = "";
      sentences.forEach((sentence) => {
        splitLongNarrationSentence(sentence, maximumLength).forEach((piece) => {
          const combined = current ? `${current} ${piece}` : piece;
          if (combined.length <= maximumLength) {
            current = combined;
          } else {
            if (current) chunks.push(current);
            current = piece;
          }
        });
      });
      if (current) chunks.push(current);
    });

    return chunks;
  }

  function narrationSentences(paragraph) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      return Array.from(new Intl.Segmenter(undefined, { granularity: "sentence" }).segment(paragraph))
        .map((segment) => segment.segment.trim())
        .filter(Boolean);
    }
    return (paragraph.match(/[^.!?]+(?:[.!?]+["')\]]*|$)/g) || [paragraph])
      .map((sentence) => sentence.trim())
      .filter(Boolean);
  }

  function splitLongNarrationSentence(sentence, maximumLength) {
    const pieces = [];
    let remaining = String(sentence || "").trim();
    const minimumBreak = Math.floor(maximumLength * 0.55);
    while (remaining.length > maximumLength) {
      const windowText = remaining.slice(0, maximumLength + 1);
      let breakIndex = Math.max(
        windowText.lastIndexOf(", "),
        windowText.lastIndexOf("; "),
        windowText.lastIndexOf(": "),
      );
      if (breakIndex < minimumBreak) breakIndex = windowText.lastIndexOf(" ");
      if (breakIndex < minimumBreak) breakIndex = maximumLength;
      pieces.push(remaining.slice(0, breakIndex + 1).trim());
      remaining = remaining.slice(breakIndex + 1).trim();
    }
    if (remaining) pieces.push(remaining);
    return pieces;
  }

  function startMusic(musicInput) {
    if (!musicRequested) return;
    const music = resolveMusicPayload(musicInput);
    if (music.type === "loading") {
      stopMusic();
      return;
    }
    if (audioEngine?.name === music.name && audioEngine.type === music.type && audioEngine.src === music.src) return;
    stopMusic();
    if (music.type === "track" && music.src) {
      const audio = new Audio(music.src);
      audio.loop = true;
      audio.volume = 0.55;
      const engine = { name: music.name, type: "track", src: music.src, audio };
      audioEngine = engine;
      audio.play().catch((error) => handleMusicPlaybackError(engine, error));
      return;
    }

    const preset = musicPresets[music.name] || musicPresets["Rain Noir"];
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      musicRequested = false;
      showToast("Music playback is unavailable on this device.");
      renderReader();
      return;
    }
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.value = preset.gain;
    master.connect(context.destination);
    const oscA = context.createOscillator();
    const oscB = context.createOscillator();
    const lfo = context.createOscillator();
    const lfoGain = context.createGain();
    oscA.type = preset.wave;
    oscB.type = "sine";
    oscA.frequency.value = preset.root;
    oscB.frequency.value = preset.fifth;
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 0.006;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    oscA.connect(master);
    oscB.connect(master);
    oscA.start();
    oscB.start();
    lfo.start();
    const engine = { name: music.name, type: "preset", src: music.src, context, nodes: [oscA, oscB, lfo] };
    audioEngine = engine;
    context.resume().catch((error) => handleMusicPlaybackError(engine, error));
  }

  function handleMusicPlaybackError(engine, error) {
    if (audioEngine !== engine) return;
    console.warn("Music playback failed.", error);
    musicRequested = false;
    stopMusic();
    if (view.name === "reader") renderReader();
    showToast("Music could not play. Press Play Music to try again.");
  }

  function stopMusic() {
    if (!audioEngine) return;
    if (audioEngine.audio) {
      audioEngine.audio.pause();
      audioEngine.audio.src = "";
      audioEngine = null;
      return;
    }
    audioEngine.nodes.forEach((node) => {
      try {
        node.stop();
      } catch (error) {
        console.warn(error);
      }
    });
    audioEngine.context.close();
    audioEngine = null;
  }

  function resolveMusicPayload(input) {
    if (input && typeof input === "object") {
      if (input.musicTrackId) {
        const track = findMusicTrack(input.musicTrackId);
        if (track) {
          const src = mediaSrc(track.src);
          return src ? { name: track.title, type: "track", src } : { name: track.title, type: "loading", src: "" };
        }
      }
      if (input.musicSrc) {
        const src = mediaSrc(input.musicSrc);
        return src ? { name: input.music || "Custom Track", type: "track", src } : { name: input.music || "Custom Track", type: "loading", src: "" };
      }
      return { name: input.music || "Rain Noir", type: "preset", src: "" };
    }
    return { name: input || "Rain Noir", type: "preset", src: "" };
  }

  function toggleSaved(bookId) {
    const ids = state.library.savedBookIds;
    if (ids.includes(bookId)) {
      state.library.savedBookIds = ids.filter((id) => id !== bookId);
    } else {
      ids.push(bookId);
    }
    saveState();
    render();
  }

  function openMusicStudio() {
    openModal(`
      <form id="music-form">
        <div class="modal-head">
          <h2 class="section-title">Add Music</h2>
          <button type="button" class="icon-button" data-close-modal>X</button>
        </div>
        <div class="modal-body form-grid">
          <div class="field">
            <label for="music-title">Track Name</label>
            <input id="music-title" name="title" placeholder="Storm Theme">
          </div>
          <div class="field">
            <label for="music-file">Audio File</label>
            <input id="music-file" name="file" type="file" accept="audio/*" required>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="ghost-button" data-close-modal>Cancel</button>
          <button class="primary-button">Add Music</button>
        </div>
      </form>
    `);

    document.getElementById("music-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const file = form.querySelector('[name="file"]')?.files?.[0];
      if (!file) return;
      const src = await fileToMediaRef(file, "music-track");
      const title = String(new FormData(form).get("title") || file.name.replace(/\.[^.]+$/, "")).trim() || "Custom Track";
      state.musicTracks = upsertById(state.musicTracks, {
        id: slugify(`music-${title}-${Date.now()}`),
        title,
        src,
        fileName: file.name,
        updatedAt: todayLocalDate(),
      });
      saveState();
      closeModal();
      render();
    });
  }

  function confirmRemoveMusicTrack(trackId) {
    const track = findMusicTrack(trackId);
    if (!track) return;
    openConfirmModal({
      title: `Remove ${track.title}?`,
      message: "This removes the uploaded track from your music library. Pages using it will fall back to their built-in music mood.",
      confirmLabel: "Remove Music",
      onConfirm: () => removeMusicTrack(track.id),
    });
  }

  function removeMusicTrack(trackId) {
    state.musicTracks = state.musicTracks.filter((track) => track.id !== trackId);
    state.books.forEach((book) => {
      book.chapters.forEach((chapter) => {
        chapter.pages.forEach((page) => {
          if (page.musicTrackId === trackId) {
            page.musicTrackId = "";
            page.musicSrc = "";
          }
        });
      });
    });
    saveState();
    render();
  }

  function confirmRemoveBook(bookId) {
    const book = findBook(bookId);
    if (!book) return;
    openConfirmModal({
      title: `Remove ${book.title}?`,
      message: "This removes the book from Books and My Library, clears its bookmark, and keeps any series folders in place.",
      confirmLabel: "Remove Book",
      onConfirm: () => removeBook(book.id),
    });
  }

  function removeBook(bookId) {
    state.books = state.books.filter((book) => book.id !== bookId);
    state.library.savedBookIds = state.library.savedBookIds.filter((id) => id !== bookId);
    delete state.bookmarks[bookId];
    saveState();
    setView({ name: "books" });
  }

  function confirmRemoveSeries(seriesId) {
    const series = findSeries(seriesId);
    if (!series) return;
    const directBookCount = state.books.filter((book) => book.seriesId === series.id).length;
    const directSubseriesCount = state.series.filter((item) => item.parentId === series.id).length;
    const destination = series.parentId ? "the parent series" : "the main Series screen";
    openConfirmModal({
      title: `Delete ${series.title}?`,
      message: `This removes only the series folder. ${directBookCount} direct book${directBookCount === 1 ? "" : "s"} and ${directSubseriesCount} direct subseries will move to ${destination}. Book pages and chapters will stay intact.`,
      confirmLabel: "Delete Series",
      onConfirm: () => removeSeries(series.id),
    });
  }

  function removeSeries(seriesId) {
    const series = findSeries(seriesId);
    if (!series) return;
    const parentId = series.parentId || "";

    state.books = state.books.map((book) => (book.seriesId === series.id ? { ...book, seriesId: parentId } : book));
    state.series = state.series
      .filter((item) => item.id !== series.id)
      .map((item) => (item.parentId === series.id ? { ...item, parentId } : item));

    saveState();
    setView(parentId ? { name: "seriesDetail", seriesId: parentId } : { name: "series" });
  }

  function confirmRemoveChapter(bookId, chapterIndex) {
    const book = findBook(bookId);
    const chapter = book?.chapters[chapterIndex];
    if (!book || !chapter) return;
    openConfirmModal({
      title: `Remove ${chapter.title}?`,
      message:
        book.chapters.length === 1
          ? "This removes the final chapter and all pages inside it. The book itself will stay in your library."
          : "This removes the chapter and all pages inside it. The book itself will stay in your library.",
      confirmLabel: "Remove Chapter",
      onConfirm: () => removeChapter(book.id, chapterIndex),
    });
  }

  function removeChapter(bookId, chapterIndex) {
    const book = findBook(bookId);
    if (!book || !book.chapters[chapterIndex]) return;
    book.chapters.splice(chapterIndex, 1);
    book.updatedAt = todayLocalDate();

    const bookmark = state.bookmarks[bookId];
    if (!book.chapters.length || bookmark?.chapterIndex === chapterIndex) {
      delete state.bookmarks[bookId];
    } else if (bookmark?.chapterIndex > chapterIndex) {
      bookmark.chapterIndex -= 1;
      bookmark.pageIndex = 0;
    }

    state.books = upsertById(state.books, book);
    saveState();
    setView({ name: "detail", bookId });
  }

  function confirmRemovePage(bookId, chapterIndex, pageIndex) {
    const book = findBook(bookId);
    const chapter = book?.chapters[chapterIndex];
    const page = chapter?.pages[pageIndex];
    if (!book || !chapter || !page) return;
    openConfirmModal({
      title: `Remove ${page.title || `Page ${pageIndex + 1}`}?`,
      message: "This removes only this page. The chapter, other pages, and the book itself will stay in place.",
      confirmLabel: "Remove Page",
      onConfirm: () => removePage(book.id, chapterIndex, pageIndex),
    });
  }

  function removePage(bookId, chapterIndex, pageIndex) {
    const book = findBook(bookId);
    const chapter = book?.chapters[chapterIndex];
    if (!book || !chapter || !chapter.pages[pageIndex]) return;
    chapter.pages.splice(pageIndex, 1);
    book.updatedAt = todayLocalDate();

    const bookmark = state.bookmarks[bookId];
    if (bookmark?.chapterIndex === chapterIndex) {
      if (!chapter.pages.length) {
        delete state.bookmarks[bookId];
      } else if (bookmark.pageIndex === pageIndex) {
        bookmark.pageIndex = Math.min(pageIndex, chapter.pages.length - 1);
      } else if (bookmark.pageIndex > pageIndex) {
        bookmark.pageIndex -= 1;
      }
    }

    state.books = upsertById(state.books, book);
    saveState();
    openContentStudio(book.id, chapterIndex);
    showToast("Page removed.");
  }

  function openConfirmModal({ title, message, confirmLabel, cancelLabel = "Cancel", onConfirm = null }) {
    modalRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal">
          <div class="modal-head">
            <h2 class="section-title">${escapeHtml(title)}</h2>
            <button type="button" class="icon-button" data-close-modal>X</button>
          </div>
          <div class="modal-body">
            <p class="detail-description">${escapeHtml(message)}</p>
          </div>
          <div class="modal-actions">
            <button type="button" class="ghost-button" data-close-modal>${escapeHtml(cancelLabel)}</button>
            <button type="button" class="danger-button" data-confirm-remove>${escapeHtml(confirmLabel)}</button>
          </div>
        </div>
      </div>
    `;
    modalRoot.querySelectorAll("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", closeModal);
    });
    modalRoot.querySelector("[data-confirm-remove]").addEventListener("click", () => {
      closeModal();
      if (onConfirm) onConfirm();
    });
  }

  function openBookStudio(bookId = "") {
    const existing = bookId ? findBook(bookId) : null;
    const isEditing = Boolean(existing);
    const currentFilters = itemFilters(existing);
    const selectedPresetFilters = currentFilters.filter((filter) => genreOptions.includes(filter));
    const customFilters = isEditing ? currentFilters.filter((filter) => !genreOptions.includes(filter)).join(", ") : "";
    const coverTheme = existing?.coverTheme || state.lastUsed.bookCoverTheme;
    openModal(`
      <form id="book-form">
        <div class="modal-head">
          <h2 class="section-title">${isEditing ? "Edit Book" : "Create Book or Novella"}</h2>
          <button type="button" class="icon-button" data-close-modal>X</button>
        </div>
        <div class="modal-body form-grid">
          <div class="field">
            <label for="book-title">Title</label>
            <input id="book-title" name="title" value="${escapeHtml(existing?.title || "")}" required>
          </div>
          <div class="field">
            <label for="book-series-search">Search Series</label>
            <input id="book-series-search" type="search" placeholder="Type a series or subseries name">
          </div>
          <div class="field">
            <label for="book-series">Choose Series</label>
            <select id="book-series" name="seriesId">
              ${renderSeriesOptions("Standalone", existing?.seriesId || "")}
            </select>
          </div>
          <div class="field">
            <label for="book-number">Book Number</label>
            <input id="book-number" name="bookNumber" type="number" min="0" step="0.5" value="${escapeHtml(String(existing?.bookNumber || 1))}">
          </div>
          <div class="field">
            <label for="book-type">Type</label>
            <select id="book-type" name="type">
              <option ${selected("Book", existing?.type || "Book")}>Book</option>
              <option ${selected("Novella", existing?.type || "Book")}>Novella</option>
            </select>
          </div>
          ${renderFilterCheckboxes("bookGenres", selectedPresetFilters, "bookCustomGenres", customFilters, "Filters")}
          <div class="field">
            <label for="book-cover-theme">Cover Style</label>
            <select id="book-cover-theme" name="coverTheme">
              ${renderCoverThemeOptions(coverTheme)}
            </select>
          </div>
          <div class="field">
            <label for="book-narrator">Default Narrator</label>
            <input id="book-narrator" name="narrator" value="${escapeHtml(existing?.narrator || "Default Narrator")}">
          </div>
          ${
            isEditing
              ? `<div class="field span-2">
                  <label>Current Cover</label>
                  <div class="cover-preview-row">
                    ${renderCover(existing, "mini-cover")}
                    <p class="meta-text">Upload a new image to replace this cover, or use the cover style when no image is saved.</p>
                  </div>
                </div>`
              : ""
          }
          <div class="field span-2">
            <label for="book-cover">Cover Image</label>
            <input id="book-cover" name="coverImage" type="file" accept="image/*">
          </div>
          ${
            existing?.coverImage
              ? `<label class="check-line span-2">
                  <input type="checkbox" name="removeCoverImage" value="1">
                  <span>Remove Current Cover Image</span>
                </label>`
              : ""
          }
          <div class="field span-2">
            <label for="book-description">Back Cover Description</label>
            <textarea id="book-description" name="description" required>${escapeHtml(existing?.description || "")}</textarea>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="ghost-button" data-close-modal>Cancel</button>
          <button class="primary-button">${isEditing ? "Save Book" : "Create"}</button>
        </div>
      </form>
    `);

    bindSeriesPickerSearch("book-series-search", "book-series");

    document.getElementById("book-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const coverImage = await fileToMediaRef(form.coverImage.files[0], "book-cover");
      const now = todayLocalDate();
      const title = data.get("title").trim();
      const selectedCoverTheme = coverThemeValue(data.get("coverTheme"), "cover-mystery");
      const book = existing
        ? {
            ...existing,
            title,
            seriesId: data.get("seriesId"),
            bookNumber: Number(data.get("bookNumber") || 1),
            type: data.get("type"),
            genres: getSelectedFilters(form, "bookGenres", "bookCustomGenres"),
            updatedAt: now,
            coverTheme: selectedCoverTheme,
            coverImage: coverImage || (data.get("removeCoverImage") ? "" : existing.coverImage || ""),
            narrator: String(data.get("narrator") || "").trim() || "Default Narrator",
            description: data.get("description"),
          }
        : {
            id: slugify(title),
            title,
            seriesId: data.get("seriesId"),
            bookNumber: Number(data.get("bookNumber") || 1),
            type: data.get("type"),
            genres: getSelectedFilters(form, "bookGenres", "bookCustomGenres"),
            publishedAt: now,
            updatedAt: now,
            coverTheme: selectedCoverTheme,
            coverImage,
            narrator: String(data.get("narrator") || "").trim() || "Default Narrator",
            description: data.get("description"),
            chapters: [],
          };
      rememberLastUsed({ bookCoverTheme: selectedCoverTheme });
      state.books = upsertById(state.books, book);
      if (!state.library.savedBookIds.includes(book.id)) state.library.savedBookIds.push(book.id);
      saveState();
      closeModal();
      setView({ name: "detail", bookId: book.id });
    });
  }

  function openSeriesStudio(seriesId = "", defaultParentId = "") {
    const existing = seriesId ? findSeries(seriesId) : null;
    const isEditing = Boolean(existing);
    const currentFilters = itemFilters(existing);
    const selectedPresetFilters = currentFilters.filter((filter) => genreOptions.includes(filter));
    const customFilters = isEditing ? currentFilters.filter((filter) => !genreOptions.includes(filter)).join(", ") : "";
    const blockedParentIds = isEditing ? [existing.id, ...descendantSeriesIds(existing.id)] : [];
    const parentId = isEditing ? existing.parentId || "" : defaultParentId || "";
    const coverTheme = existing?.coverTheme || state.lastUsed.seriesCoverTheme;
    openModal(`
      <form id="series-form">
        <div class="modal-head">
          <h2 class="section-title">${isEditing ? "Edit Series" : "Create Series or Subseries"}</h2>
          <button type="button" class="icon-button" data-close-modal>X</button>
        </div>
        <div class="modal-body form-grid">
          <div class="field">
            <label for="series-title">Title</label>
            <input id="series-title" name="title" value="${escapeHtml(existing?.title || "")}" required>
          </div>
          <div class="field">
            <label for="series-parent-search">Search Series</label>
            <input id="series-parent-search" type="search" placeholder="Type a parent series or subseries">
          </div>
          <div class="field">
            <label for="series-parent">Parent Series</label>
            <select id="series-parent" name="parentId">
              ${renderSeriesOptions("New Series", parentId, blockedParentIds)}
            </select>
          </div>
          ${renderFilterCheckboxes("seriesFilters", selectedPresetFilters, "seriesCustomFilters", customFilters, "Filters")}
          <div class="field">
            <label for="series-cover-theme">Cover Style</label>
            <select id="series-cover-theme" name="coverTheme">
              ${renderCoverThemeOptions(coverTheme)}
            </select>
          </div>
          <div class="field">
            <label for="series-cover">Cover Image</label>
            <input id="series-cover" name="coverImage" type="file" accept="image/*">
          </div>
          <div class="field span-2">
            <label for="series-description">Description</label>
            <textarea id="series-description" name="description" required>${escapeHtml(existing?.description || "")}</textarea>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="ghost-button" data-close-modal>Cancel</button>
          <button class="primary-button">${isEditing ? "Save Changes" : "Create"}</button>
        </div>
      </form>
    `);

    bindSeriesPickerSearch("series-parent-search", "series-parent");

    document.getElementById("series-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const title = data.get("title").trim();
      const coverImage = await fileToMediaRef(form.coverImage.files[0], "series-cover");
      const selectedParentId = data.get("parentId");
      const selectedCoverTheme = coverThemeValue(data.get("coverTheme"), "cover-mystery");
      const series = {
        id: existing?.id || slugify(title),
        title,
        parentId: blockedParentIds.includes(selectedParentId) ? "" : selectedParentId,
        description: data.get("description"),
        filters: getSelectedFilters(form, "seriesFilters", "seriesCustomFilters"),
        coverTheme: selectedCoverTheme,
        coverImage: coverImage || existing?.coverImage || "",
        updatedAt: todayLocalDate(),
      };
      rememberLastUsed({ seriesCoverTheme: selectedCoverTheme });
      state.series = upsertById(state.series, series);
      saveState();
      closeModal();
      setView({ name: "seriesDetail", seriesId: series.id });
    });
  }

  function renderContentPageActions(book) {
    if (!book.chapters.length) return "";
    return book.chapters.map((chapter, chapterIndex) => `
      <div class="page-editor-item">
        <strong>${chapterIndex + 1}. ${escapeHtml(chapter.title)}</strong>
        <div class="page-action-list">
          ${
            chapter.pages.length
              ? chapter.pages.map((page, pageIndex) => `
                <div class="page-action-row">
                  <span>${pageIndex + 1}. ${escapeHtml(page.title)}</span>
                  <button type="button" class="ghost-button compact-button" data-edit-page data-chapter-index="${chapterIndex}" data-page-index="${pageIndex}">Edit</button>
                  <button type="button" class="danger-button compact-button" data-remove-page data-chapter-index="${chapterIndex}" data-page-index="${pageIndex}">Remove</button>
                </div>
              `).join("")
              : `<p class="empty-text">No pages yet.</p>`
          }
        </div>
      </div>
    `).join("");
  }

  function openContentStudio(bookId, selectedChapterIndex = 0) {
    const book = findBook(bookId);
    if (!book) return;
    const activeChapterIndex = Math.min(Math.max(Number(selectedChapterIndex) || 0, 0), Math.max(book.chapters.length - 1, 0));
    const pageDefaults = state.lastUsed;
    const importStartPageNumber = nextBookPageNumber(book);
    openModal(`
      <form id="content-form" novalidate>
        <div class="modal-head">
          <h2 class="section-title">Manage Content</h2>
          <button type="button" class="icon-button" data-close-modal>X</button>
        </div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="field">
              <label for="content-chapter">Chapter</label>
              <select id="content-chapter" name="chapterIndex" ${book.chapters.length ? "" : "disabled"}>
                ${
                  book.chapters.length
                    ? book.chapters.map((chapter, index) => `<option value="${index}" ${index === activeChapterIndex ? "selected" : ""}>${index + 1}. ${escapeHtml(chapter.title)}</option>`).join("")
                    : `<option value="">Create a chapter first</option>`
                }
              </select>
            </div>
            <div class="field span-2 split-action-field">
              <label for="new-chapter-title">New Chapter Title</label>
              <div class="inline-field-action">
                <input id="new-chapter-title" name="newChapterTitle" placeholder="Chapter Two">
                <button type="button" class="primary-button" data-create-chapter>Add Chapter</button>
              </div>
            </div>
            <div class="content-divider span-2">
              <h3 class="section-title">Add Page</h3>
            </div>
            <div class="field">
              <label for="page-title">Page Title</label>
              <input id="page-title" name="pageTitle" value="New Page">
            </div>
            <div class="field">
              <label for="page-number">Page Number</label>
              <input id="page-number" name="pageNumber" type="number" min="1" value="${book.chapters[activeChapterIndex]?.pages.length + 1 || 1}">
            </div>
            <div class="field">
              <label for="page-theme">Page Theme</label>
              <select id="page-theme" name="visualTheme">
                ${renderPageThemeOptions(pageDefaults.pageTheme)}
              </select>
            </div>
            <div class="field">
              <label for="page-paper">Collector Paper</label>
              <select id="page-paper" name="paper">
                ${renderCollectorPaperOptions(pageDefaults.collectorPaper)}
              </select>
            </div>
            <div class="field">
              <label for="page-music">Page Music</label>
              <select id="page-music" name="musicChoice">
                ${renderMusicOptions(pageDefaults.pageMusicChoice)}
              </select>
            </div>
            <div class="field">
              <label for="page-music-upload">Upload Music</label>
              <input id="page-music-upload" name="musicUpload" type="file" accept="audio/*">
            </div>
            <div class="field">
              <label for="page-music-title">Uploaded Track Name</label>
              <input id="page-music-title" name="musicTitle" placeholder="Optional">
            </div>
            <div class="field">
              <label for="page-visual">Visual Image</label>
              <input id="page-visual" name="visualImage" type="file" accept="image/*">
            </div>
            <div class="field">
              <label for="page-border-image">Border Image</label>
              <input id="page-border-image" name="borderImage" type="file" accept="image/*">
            </div>
            <div class="field span-2">
              <label for="page-text">Page Text</label>
              <textarea id="page-text" name="text"></textarea>
            </div>
            <div class="content-divider span-2">
              <h3 class="section-title">Import Chapter</h3>
            </div>
            <div class="field">
              <label for="import-chapter-title">Chapter Title</label>
              <input id="import-chapter-title" name="importChapterTitle" placeholder="Chapter Three">
            </div>
            <div class="field">
              <label for="import-page-title-prefix">Page Title Prefix</label>
              <input id="import-page-title-prefix" name="importPageTitlePrefix" value="Page">
            </div>
            <div class="field">
              <label for="import-start-page-number">Starting Page Number</label>
              <input id="import-start-page-number" name="importStartPageNumber" type="number" min="1" value="${importStartPageNumber}">
            </div>
            <div class="field">
              <label for="import-page-theme">Import Page Theme</label>
              <select id="import-page-theme" name="importVisualTheme">
                ${renderPageThemeOptions(pageDefaults.pageTheme)}
              </select>
            </div>
            <div class="field">
              <label for="import-page-paper">Import Collector Paper</label>
              <select id="import-page-paper" name="importPaper">
                ${renderCollectorPaperOptions(pageDefaults.collectorPaper)}
              </select>
            </div>
            <div class="field">
              <label for="import-page-music">Import Page Music</label>
              <select id="import-page-music" name="importMusicChoice">
                ${renderMusicOptions(pageDefaults.pageMusicChoice)}
              </select>
            </div>
            <div class="field span-2">
              <label for="import-chapter-text">Full Chapter Text</label>
              <textarea id="import-chapter-text" name="importChapterText" class="tall-textarea" placeholder="Paste the entire chapter here. It will be split into pages of about ${IMPORT_PAGE_CHARACTER_LIMIT} characters, ending at sentence or paragraph breaks when possible."></textarea>
            </div>
            <div class="field span-2 split-action-field">
              <button type="button" class="primary-button" data-import-chapter>Import Chapter Into Pages</button>
            </div>
          </div>
          <div class="page-editor-list">
            ${book.chapters.map((chapter, chapterIndex) => `
              <div class="page-editor-item">
                <strong>${chapterIndex + 1}. ${escapeHtml(chapter.title)}</strong>
                <p class="tile-meta">${chapter.pages.map((page, pageIndex) => `${pageIndex + 1}. ${escapeHtml(page.title)}`).join(" • ")}</p>
              </div>
            `).join("") || `<p class="empty-text">No chapters yet. Create a chapter first.</p>`}
          </div>
          <div class="page-editor-list">
            ${renderContentPageActions(book)}
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="ghost-button" data-close-modal>Cancel</button>
          <button type="submit" class="primary-button" ${book.chapters.length ? "" : "disabled"}>Add Page</button>
        </div>
      </form>
    `);

    const chapterSelect = document.getElementById("content-chapter");
    const pageNumberInput = document.getElementById("page-number");
    const newChapterInput = document.getElementById("new-chapter-title");
    const createChapterButton = modalRoot.querySelector("[data-create-chapter]");
    const importChapterButton = modalRoot.querySelector("[data-import-chapter]");
    const createChapter = () => {
      const chapterTitle = String(newChapterInput?.value || "").trim() || `Chapter ${book.chapters.length + 1}`;
      book.chapters.push({ id: slugify(`${chapterTitle}-${Date.now()}`), title: chapterTitle, pages: [] });
      book.updatedAt = todayLocalDate();
      state.books = upsertById(state.books, book);
      saveState();
      openContentStudio(book.id, book.chapters.length - 1);
      showToast("Chapter created.");
    };
    chapterSelect?.addEventListener("change", () => {
      const selectedChapter = book.chapters[Number(chapterSelect.value)];
      if (pageNumberInput) pageNumberInput.value = String((selectedChapter?.pages.length || 0) + 1);
    });
    createChapterButton?.addEventListener("click", createChapter);
    newChapterInput?.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      createChapter();
    });

    importChapterButton?.addEventListener("click", async () => {
      const originalLabel = importChapterButton.textContent;
      importChapterButton.disabled = true;
      importChapterButton.textContent = "Importing...";
      try {
        const form = document.getElementById("content-form");
        const data = new FormData(form);
        const chapterText = normalizeChapterImportText(data.get("importChapterText"));
        if (!chapterText) {
          importChapterButton.disabled = false;
          importChapterButton.textContent = originalLabel;
          showToast("Paste chapter text first.");
          return;
        }

        const importedPages = splitChapterTextIntoPages(chapterText);
        if (!importedPages.length) {
          importChapterButton.disabled = false;
          importChapterButton.textContent = originalLabel;
          showToast("Paste chapter text first.");
          return;
        }

        const chapterTitle = String(data.get("importChapterTitle") || "").trim() || `Chapter ${book.chapters.length + 1}`;
        const pageTitlePrefix = String(data.get("importPageTitlePrefix") || "").trim() || "Page";
        const startPageNumberValue = Number(data.get("importStartPageNumber"));
        const startPageNumber =
          Number.isFinite(startPageNumberValue) && startPageNumberValue > 0 ? Math.floor(startPageNumberValue) : 1;
        const visualTheme = String(data.get("importVisualTheme") || "city");
        const theme = pageThemes[visualTheme] || pageThemes.city;
        const importMusicChoice = String(data.get("importMusicChoice") || "");
        const music = resolveMusicChoice(importMusicChoice, theme);
        rememberPageDefaults(visualTheme, data.get("importPaper"), music, importMusicChoice);
        const createdAt = Date.now();
        const importedChapter = {
          id: uniqueNestedId(book.chapters, `${chapterTitle}-${createdAt}`, "chapter"),
          title: chapterTitle,
          pages: importedPages.map((text, index) => {
            const pageNumber = startPageNumber + index;
            return {
              id: uniqueNestedId([], `${chapterTitle}-${pageTitlePrefix}-${pageNumber}-${createdAt}-${index}`, "page"),
              title: `${pageTitlePrefix} ${pageNumber}`,
              text,
              visualTheme,
              background: theme.background,
              border: theme.border,
              paper: data.get("importPaper"),
              music: music.title,
              musicTrackId: music.trackId,
              musicSrc: music.src,
            };
          }),
        };

        book.chapters.push(importedChapter);
        book.updatedAt = todayLocalDate();
        state.books = upsertById(state.books, book);
        const localSaved = saveState();
        let protectedSaved = false;
        try {
          await writeStateBackupWithTimeout(state);
          protectedSaved = true;
        } catch (error) {
          console.warn("Chapter imported, but protected backup could not be updated yet.", error);
        }
        openContentStudio(book.id, book.chapters.length - 1);
        showToast(
          localSaved
            ? `${chapterTitle} imported into ${importedPages.length} page${importedPages.length === 1 ? "" : "s"}.`
            : protectedSaved
              ? `${chapterTitle} imported in protected backup. Export a pack before closing if storage warnings continue.`
              : `${chapterTitle} imported for this session. Export a pack before closing.`,
        );
      } catch (error) {
        console.error("Chapter import failed.", error);
        importChapterButton.disabled = false;
        importChapterButton.textContent = originalLabel;
        showToast("Chapter import failed. Your pasted text is still here.");
      }
    });

    modalRoot.querySelectorAll("[data-edit-page]").forEach((button) => {
      button.addEventListener("click", () => {
        openPageEditStudio(book.id, Number(button.dataset.chapterIndex), Number(button.dataset.pageIndex));
      });
    });
    modalRoot.querySelectorAll("[data-remove-page]").forEach((button) => {
      button.addEventListener("click", () => {
        confirmRemovePage(book.id, Number(button.dataset.chapterIndex), Number(button.dataset.pageIndex));
      });
    });

    document.getElementById("content-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const chapterIndex = Number(data.get("chapterIndex"));
      const visualTheme = String(data.get("visualTheme") || "city");
      const theme = pageThemes[visualTheme] || pageThemes.city;
      const selectedChapter = book.chapters[chapterIndex];
      if (!selectedChapter) {
        showToast("Create a chapter first.");
        return;
      }
      const pageNumberValue = Number(data.get("pageNumber"));
      const requestedPageNumber =
        Number.isFinite(pageNumberValue) && pageNumberValue > 0 ? pageNumberValue : selectedChapter.pages.length + 1;
      const insertIndex = Math.min(requestedPageNumber - 1, selectedChapter.pages.length);
      const visualImage = await fileToMediaRef(form.querySelector('[name="visualImage"]')?.files?.[0], "page-visual");
      const borderImage = await fileToMediaRef(form.querySelector('[name="borderImage"]')?.files?.[0], "page-border");
      const music = await resolvePageMusic(form, data, theme);
      rememberPageDefaults(visualTheme, data.get("paper"), music, String(data.get("musicChoice") || ""));
      const pageTitle = String(data.get("pageTitle") || "").trim() || `Page ${insertIndex + 1}`;
      selectedChapter.pages.splice(insertIndex, 0, {
        id: slugify(`${pageTitle}-${Date.now()}`),
        title: pageTitle,
        text: String(data.get("text") || ""),
        visualTheme,
        background: theme.background,
        border: theme.border,
        paper: data.get("paper"),
        music: music.title,
        musicTrackId: music.trackId,
        musicSrc: music.src,
        visualImage,
        borderImage,
      });
      book.updatedAt = todayLocalDate();
      state.books = upsertById(state.books, book);
      saveState();
      closeModal();
      setView({ name: "detail", bookId: book.id });
      showToast("Page created.");
    });
  }

  function openPageEditStudio(bookId, chapterIndex, pageIndex) {
    const book = findBook(bookId);
    const chapter = book?.chapters[chapterIndex];
    const page = chapter?.pages[pageIndex];
    if (!book || !chapter || !page) return;
    openModal(`
      <form id="page-edit-form" novalidate>
        <div class="modal-head">
          <h2 class="section-title">Edit Page</h2>
          <button type="button" class="icon-button" data-close-modal>X</button>
        </div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="field">
              <label for="edit-page-title">Page Title</label>
              <input id="edit-page-title" name="pageTitle" value="${escapeHtml(page.title || `Page ${pageIndex + 1}`)}">
            </div>
            <div class="field">
              <label for="edit-page-theme">Page Theme</label>
              <select id="edit-page-theme" name="visualTheme">
                ${renderPageThemeOptions(page.visualTheme || "city")}
              </select>
            </div>
            <div class="field">
              <label for="edit-page-paper">Collector Paper</label>
              <select id="edit-page-paper" name="paper">
                ${renderCollectorPaperOptions(page.paper || "collector-parchment")}
              </select>
            </div>
            <div class="field">
              <label for="edit-page-music">Page Music</label>
              <select id="edit-page-music" name="musicChoice">
                ${renderMusicOptions(pageMusicChoice(page))}
              </select>
            </div>
            <div class="field">
              <label for="edit-page-music-upload">Upload Music</label>
              <input id="edit-page-music-upload" name="musicUpload" type="file" accept="audio/*">
            </div>
            <div class="field">
              <label for="edit-page-music-title">Uploaded Track Name</label>
              <input id="edit-page-music-title" name="musicTitle" placeholder="Optional">
            </div>
            <div class="field">
              <label for="edit-page-visual">Visual Image</label>
              <input id="edit-page-visual" name="visualImage" type="file" accept="image/*">
            </div>
            <div class="field">
              <label for="edit-page-border-image">Border Image</label>
              <input id="edit-page-border-image" name="borderImage" type="file" accept="image/*">
            </div>
            ${page.visualImage ? `
              <label class="check-line span-2">
                <input type="checkbox" name="removeVisualImage" value="1">
                <span>Remove Current Visual Image</span>
              </label>
            ` : ""}
            ${page.borderImage ? `
              <label class="check-line span-2">
                <input type="checkbox" name="removeBorderImage" value="1">
                <span>Remove Current Border Image</span>
              </label>
            ` : ""}
            <div class="field span-2">
              <label for="edit-page-text">Page Text</label>
              <textarea id="edit-page-text" name="text">${escapeHtml(page.text || "")}</textarea>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="ghost-button" data-action="back-to-content">Back</button>
          <button type="submit" class="primary-button">Save Page</button>
        </div>
      </form>
    `);

    modalRoot.querySelector('[data-action="back-to-content"]')?.addEventListener("click", () => openContentStudio(book.id));
    document.getElementById("page-edit-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const visualTheme = String(data.get("visualTheme") || "city");
      const theme = pageThemes[visualTheme] || pageThemes.city;
      const visualImage = await fileToMediaRef(form.querySelector('[name="visualImage"]')?.files?.[0], "page-visual");
      const borderImage = await fileToMediaRef(form.querySelector('[name="borderImage"]')?.files?.[0], "page-border");
      const music = await resolvePageMusic(form, data, theme);
      rememberPageDefaults(visualTheme, data.get("paper"), music, String(data.get("musicChoice") || ""));

      page.title = String(data.get("pageTitle") || "").trim() || `Page ${pageIndex + 1}`;
      page.text = String(data.get("text") || "");
      page.visualTheme = visualTheme;
      page.background = theme.background;
      page.border = theme.border;
      page.paper = data.get("paper");
      page.music = music.title;
      page.musicTrackId = music.trackId;
      page.musicSrc = music.src;

      if (visualImage) {
        page.visualImage = visualImage;
      } else if (data.get("removeVisualImage")) {
        delete page.visualImage;
      }

      if (borderImage) {
        page.borderImage = borderImage;
      } else if (data.get("removeBorderImage")) {
        delete page.borderImage;
      }

      book.updatedAt = todayLocalDate();
      state.books = upsertById(state.books, book);
      saveState();
      closeModal();
      setView({ name: "detail", bookId: book.id });
    });
  }

  function openModal(html) {
    modalRoot.innerHTML = `<div class="modal-backdrop"><div class="modal">${html}</div></div>`;
    modalRoot.querySelectorAll("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", closeModal);
    });
    modalRoot.querySelector(".modal-backdrop").addEventListener("click", (event) => {
      if (event.target.classList.contains("modal-backdrop")) closeModal();
    });
  }

  function closeModal() {
    modalRoot.innerHTML = "";
  }

  function showToast(message) {
    let toastRoot = document.getElementById("toast-root");
    if (!toastRoot) {
      toastRoot = document.createElement("div");
      toastRoot.id = "toast-root";
      document.body.appendChild(toastRoot);
    }
    toastRoot.innerHTML = `<div class="toast-popup" role="status">${escapeHtml(message)}</div>`;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastRoot.innerHTML = "";
    }, 2400);
  }

  async function exportPack() {
    const portableState = await createPortableState();
    const blob = new Blob([JSON.stringify(portableState, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `storyshelf-pack-${todayLocalDate()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function publishReaderLibrary(button) {
    if (!isBuilderEdition || !hasAccountAccess) return;
    const originalLabel = button?.textContent || "Publish Books to Reader";
    if (button) {
      button.disabled = true;
      button.textContent = "Preparing Library...";
    }
    showToast("Preparing all books and protected media for the Reader edition.");
    try {
      const portableState = await createPortableState({ optimizeImages: true });
      const response = await fetch("./publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(portableState),
      });
      if (response.status === 403) {
        showToast("Sign in again to publish your books.");
        return;
      }
      if (!response.ok) throw new Error(`Publisher returned ${response.status}.`);
      const result = await response.json();
      showToast(`Published ${result.books} books and ${result.pages} pages to StoryShelf Reader.`);
    } catch (error) {
      console.warn("StoryShelf could not publish the Reader library.", error);
      showToast("Reader publishing failed. Check the connection and try again.");
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = originalLabel;
      }
    }
  }

  async function createPortableState(options = {}) {
    const { optimizeImages = false } = options;
    const portable = structuredClone(state);
    const mediaTargets = [];
    for (const book of portable.books || []) {
      mediaTargets.push({ owner: book, key: "coverImage", value: book.coverImage });
      for (const chapter of book.chapters || []) {
        for (const page of chapter.pages || []) {
          mediaTargets.push({ owner: page, key: "visualImage", value: page.visualImage });
          mediaTargets.push({ owner: page, key: "borderImage", value: page.borderImage });
          mediaTargets.push({ owner: page, key: "musicSrc", value: page.musicSrc });
        }
      }
    }
    for (const series of portable.series || []) {
      mediaTargets.push({ owner: series, key: "coverImage", value: series.coverImage });
    }
    for (const track of portable.musicTracks || []) {
      mediaTargets.push({ owner: track, key: "src", value: track.src });
    }
    await hydratePortableMedia(mediaTargets);
    if (optimizeImages) await optimizePublicationCovers(mediaTargets);
    return portable;
  }

  async function hydratePortableMedia(targets) {
    const values = [...new Set(targets.map((target) => target.value).filter(Boolean))];
    const hydrated = new Map();
    let cursor = 0;
    const workers = Array.from({ length: Math.min(8, values.length) }, async () => {
      while (cursor < values.length) {
        const value = values[cursor];
        cursor += 1;
        hydrated.set(value, await hydrateMediaValue(value));
      }
    });
    await Promise.all(workers);
    for (const target of targets) {
      target.owner[target.key] = hydrated.get(target.value) || target.value || "";
    }
  }

  async function optimizePublicationCovers(targets) {
    const covers = targets.filter(
      (target) => target.key === "coverImage" && /^data:image\//i.test(target.owner[target.key] || ""),
    );
    for (const target of covers) {
      target.owner[target.key] = await resizePublicationImage(target.owner[target.key]);
    }
  }

  function resizePublicationImage(dataUrl) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => {
        try {
          const scale = Math.min(1, 960 / image.naturalWidth, 1440 / image.naturalHeight);
          const width = Math.max(1, Math.round(image.naturalWidth * scale));
          const height = Math.max(1, Math.round(image.naturalHeight * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const context = canvas.getContext("2d", { alpha: false });
          context.fillStyle = "#151817";
          context.fillRect(0, 0, width, height);
          context.drawImage(image, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        } catch (error) {
          resolve(dataUrl);
        }
      };
      image.onerror = () => resolve(dataUrl);
      image.src = dataUrl;
    });
  }

  async function loadPublishedReaderLibrary(mediaEnabled) {
    if (!isReaderEdition) return false;
    try {
      const response = await fetch("./published-catalog.json", { cache: "no-store" });
      if (!response.ok) return false;
      const publication = await response.json();
      if (!Array.isArray(publication.books) || !Array.isArray(publication.series)) return false;
      const published = normalizeState(publication);
      const validBookIds = new Set(published.books.map((book) => book.id));
      const personalBookmarks = Object.fromEntries(
        Object.entries(state.bookmarks || {}).filter(([bookId]) => validBookIds.has(bookId)),
      );
      const personalSavedBooks = (state.library?.savedBookIds || []).filter((bookId) => validBookIds.has(bookId));
      const personalDownloads = state.readerDownloads || {};
      state = normalizeState({
        ...published,
        settings: state.settings,
        lastUsed: state.lastUsed,
        bookmarks: personalBookmarks,
        library: { ...state.library, savedBookIds: personalSavedBooks },
        readerDownloads: personalDownloads,
      });
      await hydrateReaderDownloads();
      render();
      saveState({ preservePersistedPages: false });
      navigator.serviceWorker?.ready
        .then((registration) => registration.active?.postMessage({ type: "CACHE_PUBLISHED_ASSETS" }))
        .catch(() => null);
      return true;
    } catch (error) {
      console.warn("StoryShelf Reader could not load the published library.", error);
      return false;
    }
  }

  async function loadPublishedBuilderLibrary(mediaEnabled) {
    if (!isBuilderEdition) return false;
    try {
      const response = await fetch("./published-library.json", { cache: "no-store" });
      if (!response.ok) return false;
      const published = normalizeState(await response.json());
      if (!published.books?.length) return false;
      state = published;
      render();
      if (mediaEnabled) {
        const migrated = await migrateInlineMediaToVault();
        if (!migrated) saveState({ preservePersistedPages: false });
      }
      return true;
    } catch (error) {
      console.warn("StoryShelf Builder could not load the published library.", error);
      return false;
    }
  }

  async function hydrateMediaValue(value) {
    if (!isMediaRef(value)) return value || "";
    if (mediaSourceCache.has(value)) return mediaSourceCache.get(value);
    try {
      const asset = await getMediaAsset(value);
      if (asset?.dataUrl) {
        mediaSourceCache.set(value, asset.dataUrl);
        return asset.dataUrl;
      }
    } catch (error) {
      console.warn("Could not include protected media in export.", error);
    }
    return value;
  }

  function bindImportInput() {
    document.addEventListener("change", async (event) => {
      if (event.target.id !== "import-pack-input") return;
      const file = event.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const imported = JSON.parse(text);
        state = normalizeState(mergeState(state, imported));
        await migrateInlineMediaToVault();
        saveState({ preservePersistedPages: false });
        render();
      } catch (error) {
        alert("That content pack could not be imported.");
      }
    });
  }

  function sortedBooks() {
    return [...state.books].sort((a, b) => new Date(b.updatedAt || b.publishedAt) - new Date(a.updatedAt || a.publishedAt));
  }

  function booksByGenre(genres) {
    return sortedBooks().filter((book) => itemFilters(book).some((genre) => genres.includes(genre)));
  }

  function findBook(id) {
    return state.books.find((book) => book.id === id);
  }

  function findSeries(id) {
    return state.series.find((series) => series.id === id);
  }

  function findMusicTrack(id) {
    return state.musicTracks.find((track) => track.id === id);
  }

  function orderedBooksForSeries(seriesId) {
    return state.books
      .filter((book) => book.seriesId === seriesId)
      .sort((a, b) => Number(a.bookNumber || 0) - Number(b.bookNumber || 0));
  }

  function orderedBooksForSeriesTree(seriesId) {
    const seriesIds = new Set([seriesId, ...descendantSeriesIds(seriesId)]);
    return state.books
      .filter((book) => seriesIds.has(book.seriesId))
      .sort((a, b) => {
        const numberDiff = Number(a.bookNumber || 0) - Number(b.bookNumber || 0);
        return numberDiff || a.title.localeCompare(b.title);
      });
  }

  function descendantSeriesIds(seriesId) {
    const children = state.series.filter((series) => series.parentId === seriesId);
    return children.flatMap((series) => [series.id, ...descendantSeriesIds(series.id)]);
  }

  function countPages(book) {
    return book.chapters.reduce((total, chapter) => total + chapterPageCount(chapter), 0);
  }

  function chapterPageCount(chapter) {
    const publishedCount = Number(chapter?.pageCount);
    return Number.isFinite(publishedCount) ? publishedCount : chapter?.pages?.length || 0;
  }

  function nextBookPageNumber(book) {
    return countPages(book) + 1;
  }

  function countSeriesPages(seriesId) {
    return orderedBooksForSeriesTree(seriesId).reduce((total, book) => total + countPages(book), 0);
  }

  function formatDate(value) {
    if (!value) return "N/A";
    return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(`${value}T00:00:00`));
  }

  function todayLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function selected(value, current) {
    return value === current ? "selected" : "";
  }

  function coverThemeChoices() {
    return [
      ["cover-mystery", "Mystery"],
      ["cover-fantasy", "Fantasy"],
      ["cover-scifi", "Sci Fi"],
      ["cover-romance", "Romance"],
      ["cover-kids", "Kid Friendly"],
    ];
  }

  function coverThemeValue(value, fallback = "cover-mystery") {
    const stringValue = String(value || "");
    return coverThemeChoices().some(([optionValue]) => optionValue === stringValue) ? stringValue : fallback;
  }

  function renderCoverThemeOptions(selectedValue = "cover-mystery") {
    return coverThemeChoices()
      .map(([value, label]) => `<option value="${value}" ${selected(value, selectedValue)}>${escapeHtml(label)}</option>`)
      .join("");
  }

  function renderPageThemeOptions(selectedValue = "city") {
    return Object.entries(pageThemes)
      .map(([value, theme]) => `<option value="${value}" ${selected(value, selectedValue)}>${escapeHtml(theme.label)}</option>`)
      .join("");
  }

  function renderCollectorPaperOptions(selectedValue = "collector-parchment") {
    return collectorPapers
      .map((paper) => `<option value="${paper.id}" ${selected(paper.id, selectedValue)}>${escapeHtml(paper.label)}</option>`)
      .join("");
  }

  function renderFilterCheckboxes(name, selectedFilters = [], customName = "customFilters", customValue = "", label = "Filters") {
    const selectedSet = new Set(selectedFilters);
    return `
      <fieldset class="filter-field span-2">
        <legend>${escapeHtml(label)}</legend>
        <div class="filter-grid">
          ${genreOptions.map((filter) => {
            const id = `${name}-${slugBase(filter)}`;
            return `
              <label class="filter-option" for="${id}">
                <input id="${id}" type="checkbox" name="${name}" value="${escapeHtml(filter)}" ${selectedSet.has(filter) ? "checked" : ""}>
                <span>${escapeHtml(filter)}</span>
              </label>
            `;
          }).join("")}
        </div>
        <div class="field">
          <label for="${customName}">Custom Filters</label>
          <input id="${customName}" name="${customName}" value="${escapeHtml(customValue)}" placeholder="Noir, Cozy, Portal Fantasy">
        </div>
      </fieldset>
    `;
  }

  function renderMusicOptions(selectedValue = "") {
    const presetOptions = Object.keys(musicPresets).map((name) => {
      const value = `preset:${name}`;
      return `<option value="${value}" ${selected(value, selectedValue)}>${escapeHtml(name)}</option>`;
    });
    const customOptions = state.musicTracks.map((track) => {
      const value = `track:${track.id}`;
      return `<option value="${value}" ${selected(value, selectedValue)}>${escapeHtml(track.title)}</option>`;
    });
    return [
      `<option value="" ${selected("", selectedValue)}>Follow Page Theme</option>`,
      ...presetOptions,
      ...customOptions,
    ].join("");
  }

  function pageMusicChoice(page) {
    if (page.musicTrackId) return `track:${page.musicTrackId}`;
    if (page.music && musicPresets[page.music]) return `preset:${page.music}`;
    return "";
  }

  function rememberLastUsed(nextValues) {
    state.lastUsed = normalizeLastUsed({ ...state.lastUsed, ...nextValues });
  }

  function rememberPageDefaults(visualTheme, paper, music, selectedMusicChoice = "") {
    rememberLastUsed({
      pageTheme: String(visualTheme || ""),
      collectorPaper: String(paper || ""),
      pageMusicChoice: music?.trackId ? `track:${music.trackId}` : String(selectedMusicChoice || ""),
    });
  }

  function normalizeChapterImportText(text) {
    return String(text || "")
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((line) => line.replace(/[ \t]+$/g, ""))
      .join("\n")
      .replace(/^\n+|\n+$/g, "");
  }

  function splitChapterTextIntoPages(text, limit = IMPORT_PAGE_CHARACTER_LIMIT) {
    let remaining = normalizeChapterImportText(text);
    const pages = [];
    while (remaining.length > limit) {
      const splitIndex = chooseChapterImportSplitIndex(remaining, limit);
      const pageText = remaining.slice(0, splitIndex).trimEnd();
      if (pageText) pages.push(pageText);
      remaining = remaining.slice(splitIndex).trimStart();
    }
    if (remaining.trim()) pages.push(remaining.trimEnd());
    return pages;
  }

  function chooseChapterImportSplitIndex(text, limit) {
    const minimumBeforeLimit = Math.max(Math.floor(limit * 0.65), 1);
    const maximumAfterLimit = Math.min(text.length, limit + IMPORT_PAGE_EXTENSION_LIMIT);
    return (
      firstBreakInRange(text, limit, maximumAfterLimit, /\n{2,}/g) ||
      firstBreakInRange(text, limit, maximumAfterLimit, /[.!?]["')\]]?(?:\s+|$)/g) ||
      lastBreakInRange(text, minimumBeforeLimit, limit, /\n{2,}/g) ||
      lastBreakInRange(text, minimumBeforeLimit, limit, /[.!?]["')\]]?(?:\s+|$)/g) ||
      lastWordBreakBefore(text, minimumBeforeLimit, limit) ||
      limit
    );
  }

  function firstBreakInRange(text, start, end, pattern) {
    const snippet = text.slice(start, end);
    pattern.lastIndex = 0;
    const match = pattern.exec(snippet);
    return match ? start + match.index + match[0].length : 0;
  }

  function lastBreakInRange(text, start, end, pattern) {
    const snippet = text.slice(start, end);
    let lastBreak = 0;
    let match = null;
    pattern.lastIndex = 0;
    while ((match = pattern.exec(snippet))) {
      lastBreak = start + match.index + match[0].length;
    }
    return lastBreak;
  }

  function lastWordBreakBefore(text, start, end) {
    const snippet = text.slice(start, end);
    const whitespaceIndex = Math.max(snippet.lastIndexOf(" "), snippet.lastIndexOf("\n"), snippet.lastIndexOf("\t"));
    return whitespaceIndex > -1 ? start + whitespaceIndex + 1 : 0;
  }

  function resolveMusicChoice(choice, theme) {
    if (choice.startsWith("track:")) {
      const track = findMusicTrack(choice.slice("track:".length));
      if (track) return { title: track.title, trackId: track.id, src: "" };
    }
    if (choice.startsWith("preset:")) {
      return { title: choice.slice("preset:".length), trackId: "", src: "" };
    }
    return { title: theme.music, trackId: "", src: "" };
  }

  async function resolvePageMusic(form, data, theme) {
    const uploadedFile = form.querySelector('[name="musicUpload"]')?.files?.[0];
    if (uploadedFile) {
      const src = await fileToMediaRef(uploadedFile, "page-audio");
      const title =
        String(data.get("musicTitle") || uploadedFile.name.replace(/\.[^.]+$/, "")).trim() || "Custom Track";
      const track = {
        id: slugify(`music-${title}-${Date.now()}`),
        title,
        src,
        fileName: uploadedFile.name,
        updatedAt: todayLocalDate(),
      };
      state.musicTracks = upsertById(state.musicTracks, track);
      return { title: track.title, trackId: track.id, src: "" };
    }

    return resolveMusicChoice(String(data.get("musicChoice") || ""), theme);
  }

  function renderSeriesOptions(emptyLabel, selectedId = "", excludedIds = []) {
    const excluded = new Set(excludedIds);
    const options = [`<option value="" data-search="" ${selected("", selectedId)}>${escapeHtml(emptyLabel)}</option>`];
    state.series.forEach((series) => {
      if (excluded.has(series.id)) return;
      const label = seriesPathLabel(series.id);
      const searchText = uniqueFilters([
        label,
        series.title,
        series.description || "",
        ...seriesSearchFilters(series),
      ]).join(" ");
      options.push(
        `<option value="${series.id}" data-search="${escapeHtml(searchText.toLowerCase())}" ${selected(series.id, selectedId)}>${escapeHtml(label)}</option>`,
      );
    });
    return options.join("");
  }

  function bindSeriesPickerSearch(searchId, selectId) {
    const searchInput = document.getElementById(searchId);
    const select = document.getElementById(selectId);
    if (!searchInput || !select) return;

    const applyFilter = () => {
      const query = searchInput.value.trim().toLowerCase();
      let firstVisibleValue = "";
      Array.from(select.options).forEach((option) => {
        const isEmptyOption = option.value === "";
        const searchText = option.dataset.search || option.textContent.toLowerCase();
        const matches = isEmptyOption || !query || searchText.includes(query);
        option.hidden = !matches;
        option.disabled = !matches;
        if (matches && !isEmptyOption && !firstVisibleValue) firstVisibleValue = option.value;
      });

      if (select.selectedOptions[0]?.disabled || (query && !select.value && firstVisibleValue)) {
        select.value = firstVisibleValue || "";
      }
    };

    searchInput.addEventListener("input", applyFilter);
    applyFilter();
  }

  function seriesPathLabel(seriesId) {
    const labels = [];
    let current = findSeries(seriesId);
    let guard = 0;
    while (current && guard < 12) {
      labels.unshift(current.title);
      current = current.parentId ? findSeries(current.parentId) : null;
      guard += 1;
    }
    return labels.join(" / ");
  }

  function getSelectedFilters(form, checkboxName, customName) {
    return uniqueFilters([
      ...Array.from(form.querySelectorAll(`input[name="${checkboxName}"]:checked`)).map((input) => input.value),
      ...splitCustomFilters(form.elements[customName]?.value || ""),
    ]);
  }

  function splitCustomFilters(value) {
    return String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function itemFilters(item) {
    return uniqueFilters(item?.genres || item?.filters || []);
  }

  function seriesSearchFilters(series) {
    const childSeries = state.series.filter((item) => item.parentId === series.id);
    const childFilters = childSeries.flatMap((child) => seriesSearchFilters(child));
    const bookFilters = orderedBooksForSeriesTree(series.id).flatMap(itemFilters);
    return uniqueFilters([...itemFilters(series), ...childFilters, ...bookFilters]);
  }

  function uniqueFilters(values) {
    const seen = new Set();
    return (values || []).reduce((filters, value) => {
      const filter = String(value || "").trim();
      const key = filter.toLowerCase();
      if (!filter || seen.has(key)) return filters;
      seen.add(key);
      filters.push(filter);
      return filters;
    }, []);
  }

  function slugBase(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "item";
  }

  function slugify(value) {
    const base = slugBase(value);
    let slug = base;
    let counter = 2;
    const ids = new Set([...state.books.map((book) => book.id), ...state.series.map((series) => series.id)]);
    while (ids.has(slug)) {
      slug = `${base}-${counter}`;
      counter += 1;
    }
    return slug;
  }

  function uniqueNestedId(items, value, fallback = "item") {
    const base = slugBase(value) || fallback;
    let id = base;
    let counter = 2;
    const ids = new Set((items || []).map((item) => item.id).filter(Boolean));
    while (ids.has(id)) {
      id = `${base}-${counter}`;
      counter += 1;
    }
    return id;
  }

  function upsertById(list, item) {
    const index = list.findIndex((existing) => existing.id === item.id);
    if (index === -1) return [...list, item];
    return list.map((existing) => (existing.id === item.id ? item : existing));
  }

  function fileToDataUrl(file) {
    if (!file) return Promise.resolve("");
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  document.addEventListener("click", (event) => {
    const settingButton = event.target.closest("[data-setting-button]");
    if (!settingButton) return;
    state.settings[settingButton.dataset.settingButton] = settingButton.dataset.value;
    saveState();
    render();
  });

  bindImportInput();
  initializeNarratorVoices();
  render();
  initializeNeuralNarratorStatus();
  initializeMediaProtection().then(async (enabled) => {
    if (isReaderEdition) {
      await loadPublishedReaderLibrary(enabled);
      return;
    }
    if (isBuilderEdition) {
      const restored = enabled ? await restoreStateBackupFromVault().catch(() => false) : false;
      if (!restored) await loadPublishedBuilderLibrary(enabled);
      return;
    }
    if (!enabled) return;
    restoreStateBackupFromVault()
      .catch((error) => {
        console.warn("StoryShelf could not restore the protected state backup.", error);
        return false;
      })
      .then(() =>
        migrateInlineMediaToVault({ announce: true }).catch((error) => {
          console.warn("StoryShelf could not move media into protected storage.", error);
          showToast("Media protection could not finish. Export a backup before adding more images.");
        }),
      );
  });

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.warn("StoryShelf offline cache could not be registered.", error);
    });
  }

  if (hasAccountAccess && isBuilderEdition) {
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) location.reload();
    });
  }

  window.addEventListener("pagehide", () => {
    musicRequested = false;
    stopMusic();
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted && view.name === "reader") renderReader();
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (view.name === "settings") render();
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    showToast(`${appDisplayName} was installed successfully.`);
    render();
  });
})();

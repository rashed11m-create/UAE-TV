// UAE TV - Main JavaScript
let movies = [];
let series = [];
const API = "/api/content";
const WATCH_KEY = "uaeTVContinueWatching";
const avatars = ["Rashed", "Ahmed", "Mohammed", "Ali", "Sara", "Mariam", "Noor", "Omar"];

let currentCategory = "الكل";
let currentProfile = localStorage.getItem("uaeTVCurrentProfile");
let parentPIN = localStorage.getItem("uaeTVParentPIN");
let profiles = [];

try {
  profiles = JSON.parse(localStorage.getItem("uaeTVProfiles") || "[]");
  if (!Array.isArray(profiles)) profiles = [];
} catch {
  profiles = [];
}

let selectedAvatar = avatars[0];
let editingProfile = null;
let currentPlayingItem = null;
let currentVideo = null;
let progressSaveTimer = null;

// Page elements
const splashScreen = document.querySelector("#splashScreen");
const profilesScreen = document.querySelector("#profilesScreen");
const profilesList = document.querySelector("#profilesList");
const homeScreen = document.querySelector("#homeScreen");
const addProfileBtn = document.querySelector("#addProfileBtn");
const switchProfileBtn = document.querySelector("#switchProfileBtn");
const profileFormElement = document.querySelector("#profileForm");
const profileNameInput = document.querySelector("#profileName");
const kidsModeInput = document.querySelector("#kidsMode");
const avatarPicker = document.querySelector(".avatar-picker");
const cancelProfileBtn = document.querySelector("#cancelProfileBtn");
const moviesContainer = document.querySelector("#moviesContainer");
const seriesContainer = document.querySelector("#seriesContainer");
const searchInput = document.querySelector("#searchInput");
const movieModal = document.querySelector("#movieModal");
const movieDetails = document.querySelector("#movieDetails");
const closeModalBtn = document.querySelector("#closeModalBtn");
const continueSection = document.querySelector("#continueSection");
const continueContainer = document.querySelector("#continueContainer");

// Profiles
function avatarURL(seed) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

function saveProfiles() {
  localStorage.setItem("uaeTVProfiles", JSON.stringify(profiles));
}

function getCurrentProfile() {
  return profiles.find(profile => String(profile.id) === String(currentProfile));
}

async function loadContent() {
  try {
    const response = await fetch(API, { cache: "no-store" });
    if (!response.ok) throw new Error("Content loading failed");
    const data = await response.json();
    movies = Array.isArray(data.movies) ? data.movies : [];
    series = Array.isArray(data.series) ? data.series : [];
  } catch (error) {
    console.error("UAE TV content error:", error);
    movies = [];
    series = [];
  }
}

function displayProfiles() {
  if (!profilesList) return;
  profilesList.innerHTML = "";

  profiles.forEach(profile => {
    const card = document.createElement("div");
    card.className = "profile-card";

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "profile-card";
    selectButton.innerHTML = `
      <div class="profile-avatar"><img src="${avatarURL(profile.avatar)}" alt=""></div>
      <div class="profile-name"></div>
      <div>${profile.isKids ? "🧒 وضع الأطفال" : ""}</div>
    `;
    selectButton.querySelector(".profile-name").textContent = profile.name;
    selectButton.addEventListener("click", () => selectProfile(profile.id));

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "profile-edit";
    editButton.textContent = "تعديل";
    editButton.addEventListener("click", () => editProfile(profile.id));

    card.append(selectButton, editButton);
    profilesList.appendChild(card);
  });
}

function openProfileForm(existing = null) {
  editingProfile = existing;
  selectedAvatar = existing ? existing.avatar : avatars[0];
  profileFormElement.hidden = false;
  profilesList.hidden = true;
  addProfileBtn.hidden = true;
  profileNameInput.value = existing ? existing.name : "";
  kidsModeInput.checked = existing ? !!existing.isKids : false;
  avatarPicker.innerHTML = "";

  avatars.forEach(seed => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "avatar-option";
    if (seed === selectedAvatar) option.classList.add("selected");
    option.innerHTML = `<img src="${avatarURL(seed)}" alt="">`;
    option.addEventListener("click", () => {
      selectedAvatar = seed;
      avatarPicker.querySelectorAll(".avatar-option").forEach(item => item.classList.remove("selected"));
      option.classList.add("selected");
    });
    avatarPicker.appendChild(option);
  });
}

function closeProfileForm() {
  profileFormElement.hidden = true;
  profilesList.hidden = false;
  addProfileBtn.hidden = false;
  editingProfile = null;
}

if (profileFormElement) {
  profileFormElement.addEventListener("submit", event => {
    event.preventDefault();
    const name = profileNameInput.value.trim();
    if (!name) {
      alert("اكتب الاسم أولاً.");
      return;
    }

    const wantsKids = kidsModeInput.checked;
    if (wantsKids && !parentPIN) {
      const pin = prompt("أنشئ رقم PIN لولي الأمر من 4 أرقام:");
      if (!/^\d{4}$/.test(pin || "")) {
        alert("لازم يكون الرقم 4 أرقام.");
        return;
      }
      const confirmPIN = prompt("أكد رقم PIN:");
      if (pin !== confirmPIN) {
        alert("الرقمان غير متطابقين.");
        return;
      }
      parentPIN = pin;
      localStorage.setItem("uaeTVParentPIN", parentPIN);
    }

    if (editingProfile) {
      editingProfile.name = name;
      editingProfile.avatar = selectedAvatar;
      editingProfile.isKids = wantsKids;
    } else {
      profiles.push({
        id: Date.now().toString(),
        name,
        avatar: selectedAvatar,
        isKids: wantsKids
      });
    }

    saveProfiles();
    closeProfileForm();
    displayProfiles();
  });
}

if (addProfileBtn) {
  addProfileBtn.addEventListener("click", () => {
    if (profiles.length >= 6) {
      alert("الحد الأقصى 6 ملفات شخصية.");
      return;
    }
    openProfileForm();
  });
}

if (cancelProfileBtn) cancelProfileBtn.addEventListener("click", closeProfileForm);

function editProfile(id) {
  const profile = profiles.find(item => String(item.id) === String(id));
  if (profile) openProfileForm(profile);
}

function selectProfile(id) {
  currentProfile = String(id);
  localStorage.setItem("uaeTVCurrentProfile", currentProfile);
  profilesScreen.hidden = true;
  homeScreen.hidden = false;

  const profile = getCurrentProfile();
  const oldBanner = document.querySelector(".kids-banner");
  if (oldBanner) oldBanner.remove();

  if (profile && profile.isKids) {
    const banner = document.createElement("div");
    banner.className = "kids-banner";
    banner.textContent = "أنت الآن في وضع الأطفال";
    const main = homeScreen.querySelector("main");
    if (main) main.prepend(banner);
  }

  currentCategory = "الكل";
  if (searchInput) searchInput.value = "";
  updateCategoryButtons();
  renderContent();
  renderContinueWatching();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

if (switchProfileBtn) {
  switchProfileBtn.addEventListener("click", () => {
    const profile = getCurrentProfile();
    if (profile && profile.isKids) {
      const pin = prompt("أدخل PIN ولي الأمر للخروج من وضع الأطفال:");
      if (pin !== parentPIN) {
        alert("رقم PIN غير صحيح.");
        return;
      }
    }

    if (currentVideo) {
      saveCurrentVideoProgress();
      currentVideo.pause();
      currentVideo = null;
    }
    stopProgressTimer();
    homeScreen.hidden = true;
    profilesScreen.hidden = false;
    displayProfiles();
  });
}

// Continue watching storage
function getWatchHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(WATCH_KEY) || "{}");
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

function saveWatchHistory(history) {
  localStorage.setItem(WATCH_KEY, JSON.stringify(history));
}

function getMovieKey(item) {
  return [item.title || "", item.year || "", item.video || ""].join("|");
}

function saveProgress(item, currentTime, duration) {
  if (!currentProfile || !item) return;
  if (!Number.isFinite(currentTime) || currentTime < 5) return;

  const validDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const history = getWatchHistory();
  if (!history[currentProfile]) history[currentProfile] = {};

  const key = getMovieKey(item);

  if (validDuration > 30 && validDuration - currentTime < 30) {
    delete history[currentProfile][key];
  } else {
    const oldItem = history[currentProfile][key] || {};
    history[currentProfile][key] = {
      title: item.title || "",
      year: item.year || "",
      image: item.image || "",
      video: item.video || "",
      description: item.description || "",
      category: item.category || "",
      kidsSafe: !!item.kidsSafe,
      currentTime,
      duration: validDuration || oldItem.duration || 0,
      updatedAt: Date.now()
    };
  }

  saveWatchHistory(history);
  renderContinueWatching();
}

function saveCurrentVideoProgress() {
  if (!currentVideo || !currentPlayingItem) return;
  if (currentVideo.isRestoringPosition) return;
  saveProgress(currentPlayingItem, currentVideo.currentTime, currentVideo.duration);
}

function startProgressTimer() {
  stopProgressTimer();
  progressSaveTimer = setInterval(saveCurrentVideoProgress, 2000);
}

function stopProgressTimer() {
  if (progressSaveTimer) {
    clearInterval(progressSaveTimer);
    progressSaveTimer = null;
  }
}

function renderContinueWatching() {
  if (!continueSection || !continueContainer) return;

  if (!currentProfile) {
    continueSection.hidden = true;
    continueSection.style.display = "none";
    return;
  }

  const history = getWatchHistory();
  const profile = getCurrentProfile();
  const items = Object.values(history[currentProfile] || {})
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  const visibleItems = profile && profile.isKids ? items.filter(item => item.kidsSafe) : items;
  continueContainer.innerHTML = "";

  if (!visibleItems.length) {
    continueSection.hidden = true;
    continueSection.style.display = "none";
    return;
  }

  continueSection.hidden = false;
  continueSection.style.removeProperty("display");

  visibleItems.forEach(item => {
    const card = document.createElement("div");
    card.className = "movie";

    const img = document.createElement("img");
    img.src = item.image || "";
    img.alt = item.title || "";

    const title = document.createElement("h3");
    title.textContent = item.title || "";

    const percentage = item.duration > 0
      ? Math.min(100, Math.round((item.currentTime / item.duration) * 100))
      : 0;

    const progressText = document.createElement("p");
    progressText.className = "continue-label";
    progressText.textContent = item.duration > 0 ? `وصلت إلى ${percentage}%` : "تابع المشاهدة";

    const progressBar = document.createElement("div");
    progressBar.className = "continue-progress";
    const fill = document.createElement("div");
    fill.className = "continue-progress-fill";
    fill.style.width = `${percentage}%`;
    progressBar.appendChild(fill);

    card.append(img, title, progressText, progressBar);
    card.addEventListener("click", () => openMovie(item, item.currentTime || 0));
    continueContainer.appendChild(card);
  });
}

// Categories
function updateCategoryButtons() {
  document.querySelectorAll(".category-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.category === currentCategory);
  });
}

function setupCategories() {
  const categoriesList = document.querySelector("#categoriesList");
  if (!categoriesList) return;

  categoriesList.addEventListener("click", event => {
    const button = event.target.closest(".category-btn");
    if (!button) return;
    currentCategory = button.dataset.category || "الكل";
    updateCategoryButtons();
    renderContent();
  });
}

function matchesCategory(item) {
  if (currentCategory === "الكل") return true;
  return (item.category || "").trim() === currentCategory;
}

function matchesSearch(item, query) {
  if (!query) return true;
  return (
    (item.title || "").toLowerCase().includes(query) ||
    String(item.year || "").includes(query) ||
    (item.description || "").toLowerCase().includes(query)
  );
}

function renderContent() {
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const filteredMovies = movies.filter(movie => matchesCategory(movie) && matchesSearch(movie, query));
  const filteredSeries = series.filter(item => matchesCategory(item) && matchesSearch(item, query));
  displayMovies(filteredMovies);
  displaySeries(filteredSeries);
}

if (searchInput) searchInput.addEventListener("input", renderContent);

function displayMovies(list) {
  if (!moviesContainer) return;
  const profile = getCurrentProfile();
  if (profile && profile.isKids) list = list.filter(movie => movie.kidsSafe);
  moviesContainer.innerHTML = "";

  if (!list.length) {
    moviesContainer.textContent = "ما حصلنا أفلام في هذا التصنيف.";
    return;
  }

  list.forEach(movie => {
    const card = document.createElement("div");
    card.className = "movie";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    const img = document.createElement("img");
    img.src = movie.image || "";
    img.alt = movie.title || "";

    const title = document.createElement("h3");
    title.textContent = movie.title || "";

    const year = document.createElement("p");
    year.textContent = movie.year || "";

    card.append(img, title, year);
    card.addEventListener("click", () => openMovie(movie));
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMovie(movie);
      }
    });
    moviesContainer.appendChild(card);
  });
}

function displaySeries(list) {
  if (!seriesContainer) return;
  const profile = getCurrentProfile();
  if (profile && profile.isKids) list = list.filter(item => item.kidsSafe);
  seriesContainer.innerHTML = "";

  if (!list.length) {
    seriesContainer.textContent = "ما حصلنا مسلسلات في هذا التصنيف.";
    return;
  }

  list.forEach(item => {
    const card = document.createElement("div");
    card.className = "movie";
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    const img = document.createElement("img");
    img.src = item.image || "";
    img.alt = item.title || "";

    const title = document.createElement("h3");
    title.textContent = item.title || "";

    const year = document.createElement("p");
    year.textContent = item.year || "";

    card.append(img, title, year);
    card.addEventListener("click", () => openMovie(item));
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMovie(item);
      }
    });
    seriesContainer.appendChild(card);
  });
}

// YouTube URL helper
function getYouTubeID(url) {
  try {
    const link = new URL(url);
    const host = link.hostname.replace("www.", "");

    if (host === "youtu.be") return link.pathname.slice(1).split("/")[0];

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (link.pathname.includes("/shorts/")) return link.pathname.split("/shorts/")[1].split("/")[0];
      if (link.pathname.includes("/embed/")) return link.pathname.split("/embed/")[1].split("/")[0];
      if (link.pathname.includes("/live/")) return link.pathname.split("/live/")[1].split("/")[0];
      return link.searchParams.get("v");
    }

    return null;
  } catch {
    return null;
  }
}

// MP4 custom player
function createCustomPlayer(container, videoURL, item, resumeTime = 0) {
  const player = document.createElement("div");
  player.className = "uae-player";

  const video = document.createElement("video");
  video.src = videoURL;
  video.preload = "metadata";
  video.playsInline = true;
  video.controls = false;
  currentVideo = video;

  const brand = document.createElement("div");
  brand.className = "uae-player-brand";
  brand.textContent = "UAE TV";

  const centerPlay = document.createElement("button");
  centerPlay.className = "uae-player-play-center";
  centerPlay.type = "button";
  centerPlay.textContent = "▶";

  const controls = document.createElement("div");
  controls.className = "uae-player-controls";

  const progress = document.createElement("input");
  progress.className = "uae-player-progress";
  progress.type = "range";
  progress.min = "0";
  progress.max = "100";
  progress.value = "0";

  const buttons = document.createElement("div");
  buttons.className = "uae-player-buttons";

  const playButton = document.createElement("button");
  playButton.type = "button";
  playButton.textContent = "▶";

  const time = document.createElement("span");
  time.className = "uae-player-time";
  time.textContent = "00:00 / 00:00";

  const spacer = document.createElement("span");
  spacer.className = "uae-player-spacer";

  const muteButton = document.createElement("button");
  muteButton.type = "button";
  muteButton.textContent = "🔊";

  const fullscreenButton = document.createElement("button");
  fullscreenButton.type = "button";
  fullscreenButton.textContent = "⛶";

  buttons.append(playButton, time, spacer, muteButton, fullscreenButton);
  controls.append(progress, buttons);
  player.append(video, brand, centerPlay, controls);
  container.replaceChildren(player);

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);
    return String(minutes).padStart(2, "0") + ":" + String(remaining).padStart(2, "0");
  }

  function togglePlay() {
    if (video.paused) video.play().catch(error => console.error("Video play error:", error));
    else video.pause();
  }

  function updatePlayButtons() {
    const playing = !video.paused;
    playButton.textContent = playing ? "Ⅱ" : "▶";
    centerPlay.textContent = playing ? "Ⅱ" : "▶";
    centerPlay.style.display = playing ? "none" : "block";
  }

  playButton.addEventListener("click", togglePlay);
  centerPlay.addEventListener("click", togglePlay);
  video.addEventListener("click", togglePlay);
  video.addEventListener("play", updatePlayButtons);
  video.addEventListener("pause", updatePlayButtons);
  video.addEventListener("ended", updatePlayButtons);

  video.addEventListener("loadedmetadata", () => {
    const canResume =
      resumeTime > 0 &&
      Number.isFinite(video.duration) &&
      resumeTime < video.duration - 5;

    const updateTimeDisplay = () => {
      time.textContent = formatTime(video.currentTime) + " / " + formatTime(video.duration);
      progress.value = video.duration ? (video.currentTime / video.duration) * 100 : 0;
    };

    if (canResume) {
      video.isRestoringPosition = true;
      let finished = false;
      let fallbackTimer;

      const finishRestore = () => {
        if (finished) return;
        finished = true;
        clearTimeout(fallbackTimer);
        video.isRestoringPosition = false;
        updateTimeDisplay();
        saveCurrentVideoProgress();
        video.play().catch(() => updatePlayButtons());
      };

      video.addEventListener("seeked", finishRestore, { once: true });
      video.addEventListener("error", finishRestore, { once: true });
      try {
        video.currentTime = resumeTime;
      } catch (error) {
        console.warn("Could not restore video position:", error);
        finishRestore();
      }
      fallbackTimer = setTimeout(finishRestore, 2000);
      return;
    }

    video.isRestoringPosition = false;
    updateTimeDisplay();
    video.play().catch(() => updatePlayButtons());
  }, { once: true });

  video.addEventListener("timeupdate", () => {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      progress.value = (video.currentTime / video.duration) * 100;
      time.textContent = formatTime(video.currentTime) + " / " + formatTime(video.duration);
    } else {
      time.textContent = formatTime(video.currentTime) + " / --:--";
    }
    saveCurrentVideoProgress();
  });

  video.addEventListener("pause", saveCurrentVideoProgress);
  video.addEventListener("seeking", saveCurrentVideoProgress);
  video.addEventListener("durationchange", saveCurrentVideoProgress);

  progress.addEventListener("input", () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    video.currentTime = (Number(progress.value) / 100) * video.duration;
  });

  video.addEventListener("ended", () => {
    const history = getWatchHistory();
    if (history[currentProfile]) delete history[currentProfile][getMovieKey(item)];
    saveWatchHistory(history);
    renderContinueWatching();
  });

  muteButton.addEventListener("click", () => {
    video.muted = !video.muted;
    muteButton.textContent = video.muted ? "🔇" : "🔊";
  });

  fullscreenButton.addEventListener("click", async () => {
    try {
      if (typeof video.webkitEnterFullscreen === "function" && !document.fullscreenElement) {
        video.controls = true;
        video.webkitEnterFullscreen();
        return;
      }

      if (document.fullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
      } else if (player.requestFullscreen) {
        await player.requestFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  });

  video.addEventListener("webkitendfullscreen", () => {
    video.controls = false;
  });

  let hideTimer;
  function showControls() {
    player.classList.remove("hide-controls");
    clearTimeout(hideTimer);
    if (!video.paused) {
      hideTimer = setTimeout(() => player.classList.add("hide-controls"), 3500);
    }
  }

  player.addEventListener("mousemove", showControls);
  player.addEventListener("touchstart", showControls);
  player.addEventListener("click", showControls);
  video.addEventListener("play", showControls);

  video.addEventListener("error", () => {
    saveCurrentVideoProgress();
    const message = document.createElement("p");
    message.textContent = "تعذر تشغيل الفيديو. تأكد من الرابط وصلاحية الوصول إليه.";
    message.className = "uae-player-message";
    container.replaceChildren(message);
  });

  startProgressTimer();
  return video;
}

// Open movie or series details
function openMovie(item, resumeTime = 0) {
  if (!item || !movieDetails || !movieModal) return;

  if (currentVideo) {
    saveCurrentVideoProgress();
    currentVideo.pause();
    currentVideo = null;
  }

  stopProgressTimer();
  currentPlayingItem = item;

  movieDetails.innerHTML = `
    <h2 id="detailTitle" style="margin:15px 0 8px"></h2>
    <p id="detailYear" style="color:#aaa"></p>
    <p id="detailDescription" style="line-height:1.8"></p>
    <p id="detailCategory" style="color:#aaa"></p>

    <div id="videoPlayer" style="width:100%;margin-top:20px">
      <div style="
        width:100%;
        aspect-ratio:16/9;
        background:#000;
        border-radius:12px;
        display:flex;
        align-items:center;
        justify-content:center;
        color:#aaa;
        text-align:center;
      ">اضغط مشاهدة الآن لتشغيل الفيديو</div>
    </div>

    <button id="watchMovie" type="button" style="
      background:#e50914;
      color:white;
      border:0;
      padding:13px 25px;
      border-radius:7px;
      margin-top:15px;
      cursor:pointer;
      width:100%;
      font-size:16px;
    ">▶ مشاهدة الآن</button>
  `;

  const detailTitle = movieDetails.querySelector("#detailTitle");
  const detailYear = movieDetails.querySelector("#detailYear");
  const detailDescription = movieDetails.querySelector("#detailDescription");
  const detailCategory = movieDetails.querySelector("#detailCategory");

  detailTitle.textContent = item.title || "";
  detailYear.textContent = "سنة الإنتاج: " + (item.year || "غير محدد");
  detailDescription.textContent = item.description || "";
  detailCategory.textContent = "التصنيف: " + (item.category || "غير محدد");

  const player = movieDetails.querySelector("#videoPlayer");
  const watchButton = movieDetails.querySelector("#watchMovie");

  watchButton.addEventListener("click", () => {
    if (!item.video) {
      alert("رابط الفيديو غير موجود.");
      return;
    }

    const youtubeID = getYouTubeID(item.video);

    if (youtubeID) {
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(youtubeID) + "?autoplay=1&rel=0";
      iframe.title = item.title || "UAE TV Video";
      iframe.style.width = "100%";
      iframe.style.aspectRatio = "16/9";
      iframe.style.border = "0";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      player.replaceChildren(iframe);
      currentVideo = null;
      stopProgressTimer();
    } else {
      createCustomPlayer(player, item.video, item, resumeTime);
    }

    watchButton.hidden = true;
  });

  movieModal.hidden = false;
}

function closeMovieModal() {
  if (currentVideo) {
    saveCurrentVideoProgress();
    currentVideo.pause();
    currentVideo.removeAttribute("src");
    currentVideo.load();
    currentVideo = null;
  }

  stopProgressTimer();
  const player = document.querySelector("#videoPlayer");
  if (player) player.replaceChildren();
  if (movieModal) movieModal.hidden = true;
  currentPlayingItem = null;
  renderContinueWatching();
}

if (closeModalBtn) closeModalBtn.addEventListener("click", closeMovieModal);

if (movieModal) {
  movieModal.addEventListener("click", event => {
    if (event.target === movieModal) closeMovieModal();
  });
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") saveCurrentVideoProgress();
});

window.addEventListener("pagehide", saveCurrentVideoProgress);

// Navigation
document.querySelectorAll("[data-section]").forEach(button => {
  button.addEventListener("click", () => {
    const section = button.dataset.section;
    const targets = {
      home: null,
      movies: document.querySelector("#moviesSection"),
      series: document.querySelector("#seriesSection"),
      subscriptions: document.querySelector("#subscriptionsSection")
    };

    if (section === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const target = targets[section];
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// Splash screen / app startup
async function startApp() {
  if (profilesScreen) profilesScreen.hidden = true;
  if (homeScreen) homeScreen.hidden = true;

  displayProfiles();
  setupCategories();
  await loadContent();

  setTimeout(() => {
    if (splashScreen) splashScreen.classList.add("hide");
    setTimeout(() => {
      if (splashScreen) splashScreen.hidden = true;
      if (homeScreen) homeScreen.hidden = true;
      if (profilesScreen) profilesScreen.hidden = false;
      displayProfiles();
    }, 850);
  }, 2500);
}

startApp();

// ===============================
// UAE TV - Main JavaScript
// ===============================

let movies = [];
let series = [];

const API = "/api/content";

const avatars = [
  "Rashed", "Ahmed", "Mohammed", "Ali",
  "Sara", "Mariam", "Noor", "Omar"
];

let currentCategory = "الكل";

function avatarURL(seed) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

// عناصر الصفحة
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

// ===============================
// الملفات الشخصية
// ===============================

let profiles = [];

try {
  profiles = JSON.parse(localStorage.getItem("uaeTVProfiles") || "[]");
  if (!Array.isArray(profiles)) profiles = [];
} catch {
  profiles = [];
}

profiles.forEach(profile => {
  if (profile.isKids === undefined) profile.isKids = false;
});

let currentProfile = localStorage.getItem("uaeTVCurrentProfile");
let parentPIN = localStorage.getItem("uaeTVParentPIN");

let selectedAvatar = avatars[0];
let editingProfile = null;

// ===============================
// تحميل المحتوى
// ===============================

async function loadContent() {
  try {
    const response = await fetch(API, { cache: "no-store" });

    if (!response.ok) {
      throw new Error("تعذر تحميل المحتوى.");
    }

    const data = await response.json();

    movies = Array.isArray(data.movies) ? data.movies : [];
    series = Array.isArray(data.series) ? data.series : [];

    return true;

  } catch (error) {
    console.error("UAE TV API:", error);
    movies = [];
    series = [];
    return false;
  }
}

function saveProfiles() {
  localStorage.setItem("uaeTVProfiles", JSON.stringify(profiles));
}

function getCurrentProfile() {
  return profiles.find(profile => profile.id === currentProfile);
}

// ===============================
// عرض الملفات الشخصية
// ===============================

function displayProfiles() {
  profilesList.innerHTML = "";

  profiles.forEach(profile => {
    const card = document.createElement("div");
    card.className = "profile-card";

    const selectButton = document.createElement("button");
    selectButton.type = "button";
    selectButton.className = "profile-card";

    selectButton.innerHTML = `
      <div class="profile-avatar">
        <img src="${avatarURL(profile.avatar)}" alt="">
      </div>
      <div class="profile-name"></div>
      <div>${profile.isKids ? "🧒 وضع الأطفال" : ""}</div>
    `;

    selectButton.querySelector(".profile-name").textContent = profile.name;
    selectButton.onclick = () => selectProfile(profile.id);

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "profile-edit";
    editButton.textContent = "تعديل";
    editButton.onclick = () => editProfile(profile.id);

    card.append(selectButton, editButton);
    profilesList.appendChild(card);
  });
}

// ===============================
// إضافة وتعديل الحسابات
// ===============================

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

    if (seed === selectedAvatar) {
      option.classList.add("selected");
    }

    option.innerHTML = `<img src="${avatarURL(seed)}" alt="">`;

    option.onclick = () => {
      selectedAvatar = seed;

      avatarPicker.querySelectorAll(".avatar-option")
        .forEach(item => item.classList.remove("selected"));

      option.classList.add("selected");
    };

    avatarPicker.appendChild(option);
  });
}

function closeProfileForm() {
  profileFormElement.hidden = true;
  profilesList.hidden = false;
  addProfileBtn.hidden = false;
  editingProfile = null;
}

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

addProfileBtn.addEventListener("click", () => {
  if (profiles.length >= 6) {
    alert("الحد الأقصى 6 ملفات شخصية.");
    return;
  }

  openProfileForm();
});

cancelProfileBtn.addEventListener("click", closeProfileForm);

function editProfile(id) {
  const profile = profiles.find(item => item.id === id);
  if (profile) openProfileForm(profile);
}

// ===============================
// اختيار الحساب
// ===============================

function selectProfile(id) {
  currentProfile = id;
  localStorage.setItem("uaeTVCurrentProfile", id);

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

  window.scrollTo({ top: 0, behavior: "smooth" });
}

switchProfileBtn.addEventListener("click", () => {
  const profile = getCurrentProfile();

  if (profile && profile.isKids) {
    const pin = prompt("أدخل PIN ولي الأمر للخروج من وضع الأطفال:");

    if (pin !== parentPIN) {
      alert("رقم PIN غير صحيح.");
      return;
    }
  }

  homeScreen.hidden = true;
  profilesScreen.hidden = false;

  displayProfiles();
});

// ===============================
// التصنيفات
// ===============================

function updateCategoryButtons() {
  document.querySelectorAll(".category-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === currentCategory
    );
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

// ===============================
// البحث والتصفية
// ===============================

function matchesSearch(item, query) {
  if (!query) return true;

  return (
    (item.title || "").toLowerCase().includes(query) ||
    String(item.year || "").includes(query) ||
    (item.description || "").toLowerCase().includes(query)
  );
}

function renderContent() {
  const query = searchInput
    ? searchInput.value.trim().toLowerCase()
    : "";

  const filteredMovies = movies.filter(movie =>
    matchesCategory(movie) && matchesSearch(movie, query)
  );

  const filteredSeries = series.filter(item =>
    matchesCategory(item) && matchesSearch(item, query)
  );

  displayMovies(filteredMovies);
  displaySeries(filteredSeries);
}

if (searchInput) {
  searchInput.addEventListener("input", renderContent);
}

// ===============================
// عرض الأفلام
// ===============================

function displayMovies(list) {
  if (!moviesContainer) return;

  const profile = getCurrentProfile();

  if (profile && profile.isKids) {
    list = list.filter(movie => movie.kidsSafe);
  }

  moviesContainer.innerHTML = "";

  if (!list.length) {
    moviesContainer.textContent = "ما حصلنا أفلام في هذا التصنيف.";
    return;
  }

  list.forEach(movie => {
    const card = document.createElement("div");
    card.className = "movie";

    const img = document.createElement("img");
    img.src = movie.image || "";
    img.alt = movie.title || "";

    const title = document.createElement("h3");
    title.textContent = movie.title || "";

    const year = document.createElement("p");
    year.textContent = movie.year || "";

    card.append(img, title, year);
    card.addEventListener("click", () => openMovie(movie));

    moviesContainer.appendChild(card);
  });
}

// ===============================
// عرض المسلسلات
// ===============================

function displaySeries(list) {
  if (!seriesContainer) return;

  const profile = getCurrentProfile();

  if (profile && profile.isKids) {
    list = list.filter(item => item.kidsSafe);
  }

  seriesContainer.innerHTML = "";

  if (!list.length) {
    seriesContainer.textContent = "ما حصلنا مسلسلات في هذا التصنيف.";
    return;
  }

  list.forEach(item => {
    const card = document.createElement("div");
    card.className = "movie";

    const img = document.createElement("img");
    img.src = item.image || "";
    img.alt = item.title || "";

    const title = document.createElement("h3");
    title.textContent = item.title || "";

    const year = document.createElement("p");
    year.textContent = item.year || "";

    card.append(img, title, year);
    card.addEventListener("click", () => openMovie(item));

    seriesContainer.appendChild(card);
  });
}

// ===============================
// استخراج رابط يوتيوب
// ===============================

function getYouTubeID(url) {
  try {
    const link = new URL(url);
    const host = link.hostname.replace("www.", "");

    if (host === "youtu.be") {
      return link.pathname.slice(1).split("/")[0];
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (link.pathname.includes("/shorts/")) {
        return link.pathname.split("/shorts/")[1].split("/")[0];
      }

      if (link.pathname.includes("/embed/")) {
        return link.pathname.split("/embed/")[1].split("/")[0];
      }

      if (link.pathname.includes("/live/")) {
        return link.pathname.split("/live/")[1].split("/")[0];
      }

      return link.searchParams.get("v");
    }

    return null;

  } catch {
    return null;
  }
}

// ===============================
// تصميم المشغّل السينمائي
// ===============================

function addPlayerStyles() {
  if (document.querySelector("#uaePlayerStyles")) return;

  const style = document.createElement("style");
  style.id = "uaePlayerStyles";

  style.textContent = `
    .uae-player {
      position:relative;
      width:100%;
      aspect-ratio:16/9;
      background:#000;
      overflow:hidden;
      border-radius:12px;
      margin-top:20px;
      font-family:Arial,sans-serif;
      color:white;
    }

    .uae-player video,
    .uae-player iframe {
      width:100%;
      height:100%;
      border:0;
      object-fit:contain;
      background:#000;
    }

    .uae-player video {
      position:absolute;
      inset:0;
    }

    .uae-player-controls {
      position:absolute;
      bottom:0;
      left:0;
      right:0;
      padding:35px 12px 12px;
      background:linear-gradient(transparent,rgba(0,0,0,.9));
      display:flex;
      flex-direction:column;
      gap:9px;
      opacity:1;
      transition:opacity .25s;
      z-index:3;
    }

    .uae-player.hide-controls .uae-player-controls {
      opacity:0;
      pointer-events:none;
    }

    .uae-player-buttons {
      display:flex;
      align-items:center;
      gap:12px;
    }

    .uae-player button {
      background:transparent;
      border:0;
      color:white;
      cursor:pointer;
      font-size:19px;
      padding:5px;
      min-width:30px;
    }

    .uae-player button:focus-visible {
      outline:2px solid #e50914;
      border-radius:5px;
    }

    .uae-player-time {
      font-size:12px;
      white-space:nowrap;
    }

    .uae-player-progress {
      width:100%;
      height:5px;
      accent-color:#e50914;
      cursor:pointer;
    }

    .uae-player-spacer {
      flex:1;
    }

    .uae-player-brand {
      position:absolute;
      top:12px;
      right:14px;
      z-index:2;
      font-weight:bold;
      letter-spacing:2px;
      color:white;
      text-shadow:0 2px 5px #000;
      pointer-events:none;
    }

    .uae-player-play-center {
      position:absolute;
      left:50%;
      top:50%;
      transform:translate(-50%,-50%);
      width:58px;
      height:58px;
      border-radius:50%;
      background:rgba(229,9,20,.9)!important;
      font-size:25px!important;
      z-index:2;
    }

    .uae-player-message {
      color:#aaa;
      padding:15px;
      text-align:center;
    }

    @media(max-width:600px) {
      .uae-player-controls {
        gap:5px;
        padding:25px 8px 8px;
      }

      .uae-player button {
        font-size:16px;
      }
    }
  `;

  document.head.appendChild(style);
}

// ===============================
// إنشاء مشغّل MP4
// ===============================

function createCustomPlayer(container, videoURL, title) {
  addPlayerStyles();

  const player = document.createElement("div");
  player.className = "uae-player";

  const video = document.createElement("video");
  video.src = videoURL;
  video.preload = "metadata";
  video.playsInline = true;
  video.controls = false;

  const brand = document.createElement("div");
  brand.className = "uae-player-brand";
  brand.textContent = "UAE TV";

  const centerPlay = document.createElement("button");
  centerPlay.className = "uae-player-play-center";
  centerPlay.type = "button";
  centerPlay.textContent = "▶";
  centerPlay.setAttribute("aria-label", "تشغيل");

  const controls = document.createElement("div");
  controls.className = "uae-player-controls";

  const progress = document.createElement("input");
  progress.className = "uae-player-progress";
  progress.type = "range";
  progress.min = "0";
  progress.max = "100";
  progress.value = "0";
  progress.setAttribute("aria-label", "تقدم الفيديو");

  const buttons = document.createElement("div");
  buttons.className = "uae-player-buttons";

  const playButton = document.createElement("button");
  playButton.type = "button";
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "تشغيل");

  const time = document.createElement("span");
  time.className = "uae-player-time";
  time.textContent = "00:00 / 00:00";

  const spacer = document.createElement("span");
  spacer.className = "uae-player-spacer";

  const muteButton = document.createElement("button");
  muteButton.type = "button";
  muteButton.textContent = "🔊";
  muteButton.setAttribute("aria-label", "كتم الصوت");

  const fullscreenButton = document.createElement("button");
  fullscreenButton.type = "button";
  fullscreenButton.textContent = "⛶";
  fullscreenButton.setAttribute("aria-label", "ملء الشاشة");

  buttons.append(
    playButton,
    time,
    spacer,
    muteButton,
    fullscreenButton
  );

  controls.append(progress, buttons);

  player.append(video, brand, centerPlay, controls);
  container.replaceChildren(player);

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "00:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remaining).padStart(2, "0")
    );
  }

  function togglePlay() {
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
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

  video.addEventListener("timeupdate", () => {
    if (!video.duration) return;

    progress.value = (video.currentTime / video.duration) * 100;

    time.textContent =
      formatTime(video.currentTime) +
      " / " +
      formatTime(video.duration);
  });

  video.addEventListener("loadedmetadata", () => {
    time.textContent =
      "00:00 / " + formatTime(video.duration);
  });

  progress.addEventListener("input", () => {
    if (!video.duration) return;

    video.currentTime =
      (Number(progress.value) / 100) * video.duration;
  });

  muteButton.addEventListener("click", () => {
    video.muted = !video.muted;
    muteButton.textContent = video.muted ? "🔇" : "🔊";
  });

  fullscreenButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (player.requestFullscreen) {
        await player.requestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen:", error);
    }
  });

  let hideTimer;

  function showControls() {
    player.classList.remove("hide-controls");

    clearTimeout(hideTimer);

    if (!video.paused) {
      hideTimer = setTimeout(() => {
        player.classList.add("hide-controls");
      }, 3500);
    }
  }

  player.addEventListener("mousemove", showControls);
  player.addEventListener("touchstart", showControls);
  player.addEventListener("click", showControls);

  video.addEventListener("play", showControls);

  video.addEventListener("error", () => {
    container.innerHTML = `
      <p class="uae-player-message">
        تعذر تشغيل الفيديو. تأكد من الرابط وصلاحية الوصول إليه.
      </p>
    `;
  });

  video.play().catch(() => {
    updatePlayButtons();
  });

  return video;
}

// ===============================
// تفاصيل المحتوى وتشغيل الفيديو
// ===============================

function openMovie(item) {
  movieDetails.innerHTML = `
    <h2 id="detailTitle"></h2>
    <p id="detailYear"></p>
    <p id="detailDescription"></p>
    <p id="detailCategory"></p>

    <div id="videoPlayer" style="
      width:100%;
      margin-top:20px;
    ">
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
      ">
        اضغط مشاهدة الآن لتشغيل الفيديو
      </div>
    </div>

    <button id="watchMovie" style="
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

  document.querySelector("#detailTitle").textContent =
    item.title || "";

  document.querySelector("#detailYear").textContent =
    "سنة الإنتاج: " + (item.year || "غير محدد");

  document.querySelector("#detailDescription").textContent =
    item.description || "";

  document.querySelector("#detailCategory").textContent =
    "التصنيف: " + (item.category || "غير محدد");

  const player = document.querySelector("#videoPlayer");
  const watchButton = document.querySelector("#watchMovie");

  watchButton.onclick = () => {
    if (!item.video) {
      alert("رابط الفيديو غير موجود.");
      return;
    }

    const youtubeID = getYouTubeID(item.video);

    if (youtubeID) {
      const iframe = document.createElement("iframe");

      iframe.src =
        "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(youtubeID) +
        "?autoplay=1&rel=0";

      iframe.title = item.title || "UAE TV Video";
      iframe.style.width = "100%";
      iframe.style.aspectRatio = "16/9";
      iframe.style.border = "0";
      iframe.allow =
        "autoplay; encrypted-media; picture-in-picture; fullscreen";

      iframe.allowFullscreen = true;

      player.replaceChildren(iframe);

    } else {
      createCustomPlayer(player, item.video, item.title);
    }
  };

  movieModal.hidden = false;
}

// ===============================
// إغلاق نافذة التفاصيل
// ===============================

function closeMovieModal() {
  movieModal.hidden = true;

  const player = document.querySelector("#videoPlayer");

  if (player) {
    const video = player.querySelector("video");

    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }

    player.replaceChildren();
  }
}

closeModalBtn.addEventListener("click", closeMovieModal);

movieModal.addEventListener("click", event => {
  if (event.target === movieModal) {
    closeMovieModal();
  }
});

// ===============================
// التنقل بين الأقسام
// ===============================

document.querySelectorAll("[data-section]").forEach(button => {
  button.addEventListener("click", () => {
    const section = button.dataset.section;

    if (section === "home") {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }

    if (section === "movies") {
      document.querySelector("#moviesSection")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }

    if (section === "series") {
      document.querySelector("#seriesSection")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  });
});

// ===============================
// شاشة البداية واختيار الحساب
// ===============================

async function startApp() {
  profilesScreen.hidden = true;
  homeScreen.hidden = true;

  displayProfiles();

  setupCategories();

  await loadContent();

  setTimeout(() => {
    splashScreen.classList.add("hide");

    setTimeout(() => {
      splashScreen.hidden = true;

      homeScreen.hidden = true;
      profilesScreen.hidden = false;

      displayProfiles();

    }, 850);

  }, 2500);
}

// تشغيل التطبيق
startApp();

// ===============================
// UAE TV - Main JavaScript
// ===============================

// الأفلام
const movies = [
  {
    title: "الفيلم الأول",
    year: "2026",
    image: "https://placehold.co/600x900/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الأول.",
    video: "",
    kidsSafe: true
  },
  {
    title: "الفيلم الثاني",
    year: "2025",
    image: "https://placehold.co/600x900/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الثاني.",
    video: "",
    kidsSafe: false
  },
  {
    title: "الفيلم الثالث",
    year: "2024",
    image: "https://placehold.co/600x900/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الثالث.",
    video: "",
    kidsSafe: true
  }
];

// المسلسلات
const series = [];

// الصور الشخصية
const avatars = [
  "Rashed",
  "Ahmed",
  "Mohammed",
  "Ali",
  "Sara",
  "Mariam",
  "Noor",
  "Omar"
];

// رابط الصورة الشخصية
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

// البيانات المحفوظة
let profiles = [];

try {
  profiles = JSON.parse(
    localStorage.getItem("uaeTVProfiles") || "[]"
  );

  if (!Array.isArray(profiles)) {
    profiles = [];
  }
} catch {
  profiles = [];
}

profiles.forEach(profile => {
  if (profile.isKids === undefined) {
    profile.isKids = false;
  }
});

let currentProfile = localStorage.getItem("uaeTVCurrentProfile");
let parentPIN = localStorage.getItem("uaeTVParentPIN");

let selectedAvatar = avatars[0];
let editingProfile = null;

// حفظ الملفات الشخصية
function saveProfiles() {
  localStorage.setItem(
    "uaeTVProfiles",
    JSON.stringify(profiles)
  );
}

// الملف الشخصي الحالي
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
    selectButton.className = "profile-card";

    selectButton.innerHTML = `
      <div class="profile-avatar">
        <img src="${avatarURL(profile.avatar)}" alt="">
      </div>
      <div class="profile-name"></div>
      <div>${profile.isKids ? "🧒 وضع الأطفال" : ""}</div>
    `;

    selectButton.querySelector(".profile-name").textContent =
      profile.name;

    selectButton.onclick = () => selectProfile(profile.id);

    const editButton = document.createElement("button");
    editButton.className = "profile-edit";
    editButton.textContent = "تعديل";

    editButton.onclick = () => editProfile(profile.id);

    card.append(selectButton, editButton);
    profilesList.appendChild(card);
  });
}

// ===============================
// إنشاء وتعديل ملف شخصي
// ===============================

function openProfileForm(existing = null) {
  editingProfile = existing;

  selectedAvatar = existing
    ? existing.avatar
    : avatars[0];

  profileFormElement.hidden = false;
  profilesList.hidden = true;
  addProfileBtn.hidden = true;

  profileNameInput.value = existing
    ? existing.name
    : "";

  kidsModeInput.checked = existing
    ? !!existing.isKids
    : false;

  avatarPicker.innerHTML = "";

  avatars.forEach(seed => {
    const option = document.createElement("button");

    option.type = "button";
    option.className = "avatar-option";

    if (seed === selectedAvatar) {
      option.classList.add("selected");
    }

    option.innerHTML = `
      <img src="${avatarURL(seed)}" alt="">
    `;

    option.onclick = () => {
      selectedAvatar = seed;

      avatarPicker
        .querySelectorAll(".avatar-option")
        .forEach(item => item.classList.remove("selected"));

      option.classList.add("selected");
    };

    avatarPicker.appendChild(option);
  });
}

// إغلاق نموذج الملف الشخصي
function closeProfileForm() {
  profileFormElement.hidden = true;
  profilesList.hidden = false;
  addProfileBtn.hidden = false;
  editingProfile = null;
}

// حفظ الملف الشخصي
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
      name: name,
      avatar: selectedAvatar,
      isKids: wantsKids
    });
  }

  saveProfiles();
  closeProfileForm();
  displayProfiles();
});

// زر إضافة ملف شخصي
addProfileBtn.addEventListener("click", () => {
  if (profiles.length >= 6) {
    alert("الحد الأقصى 6 ملفات شخصية.");
    return;
  }

  openProfileForm();
});

// زر إلغاء
cancelProfileBtn.addEventListener("click", closeProfileForm);

// تعديل ملف شخصي
function editProfile(id) {
  const profile = profiles.find(item => item.id === id);

  if (profile) {
    openProfileForm(profile);
  }
}

// ===============================
// اختيار الملف الشخصي
// ===============================

function selectProfile(id) {
  currentProfile = id;

  localStorage.setItem("uaeTVCurrentProfile", id);

  profilesScreen.hidden = true;
  homeScreen.hidden = false;

  const profile = getCurrentProfile();

  const oldBanner = document.querySelector(".kids-banner");

  if (oldBanner) {
    oldBanner.remove();
  }

  if (profile && profile.isKids) {
    const banner = document.createElement("div");

    banner.className = "kids-banner";
    banner.textContent = "🧒 أنت الآن في وضع الأطفال";

    homeScreen.querySelector("main").prepend(banner);
  }

  displayMovies(movies);
  displaySeries(series);
}

// تغيير الملف الشخصي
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
// عرض الأفلام
// ===============================

function displayMovies(list) {
  if (!moviesContainer) return;

  const profile = getCurrentProfile();

  if (profile && profile.isKids) {
    list = list.filter(movie => movie.kidsSafe);
  }

  if (!list.length) {
    moviesContainer.innerHTML = "<p>ما حصلنا أفلام.</p>";
    return;
  }

  moviesContainer.innerHTML = list.map((movie, index) => `
    <div class="movie" data-index="${index}">
      <img src="${movie.image}" alt="${movie.title}">
      <h3>${movie.title}</h3>
      <p>${movie.year}</p>
    </div>
  `).join("");

  moviesContainer.querySelectorAll(".movie").forEach(card => {
    card.addEventListener("click", () => {
      const index = Number(card.dataset.index);
      const movie = list[index];

      if (movie) {
        openMovie(movie);
      }
    });
  });
}

// ===============================
// عرض المسلسلات
// ===============================

function displaySeries(list) {
  if (!seriesContainer) return;

  if (!list.length) {
    seriesContainer.innerHTML = "<p>سيتم إضافة المسلسلات قريباً.</p>";
    return;
  }

  seriesContainer.innerHTML = list.map((item, index) => `
    <div class="movie">
      <img src="${item.image}" alt="${item.title}">
      <h3>${item.title}</h3>
      <p>${item.year}</p>
    </div>
  `).join("");
}

// ===============================
// تفاصيل الفيلم
// ===============================

function openMovie(movie) {
  movieDetails.innerHTML = `
    <img src="${movie.image}" alt="">
    <h2></h2>
    <p></p>
    <p></p>
    <button id="watchMovie">▶ مشاهدة الفيلم</button>
  `;

  movieDetails.querySelector("h2").textContent = movie.title;

  movieDetails.querySelectorAll("p")[0].textContent =
    "سنة الإنتاج: " + movie.year;

  movieDetails.querySelectorAll("p")[1].textContent =
    movie.description;

  movieModal.hidden = false;

  document.querySelector("#watchMovie").onclick = () => {
    if (movie.video) {
      window.open(movie.video, "_blank");
    } else {
      alert("سيتم إضافة رابط الفيلم قريباً.");
    }
  };
}

// إغلاق التفاصيل
closeModalBtn.addEventListener("click", () => {
  movieModal.hidden = true;
});

movieModal.addEventListener("click", event => {
  if (event.target === movieModal) {
    movieModal.hidden = true;
  }
});

// ===============================
// البحث
// ===============================

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();

  const results = movies.filter(movie =>
    movie.title.toLowerCase().includes(query) ||
    movie.year.includes(query) ||
    movie.description.toLowerCase().includes(query)
  );

  displayMovies(results);
});

// ===============================
// شاشة البداية
// ===============================

profilesScreen.hidden = true;
homeScreen.hidden = true;

displayProfiles();

setTimeout(() => {
  splashScreen.classList.add("hide");

  setTimeout(() => {
    splashScreen.hidden = true;

    if (
      currentProfile &&
      profiles.some(profile => profile.id === currentProfile)
    ) {
      selectProfile(currentProfile);
    } else {
      profilesScreen.hidden = false;
      homeScreen.hidden = true;
    }

  }, 850);

}, 2500);

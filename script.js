// UAE TV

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

// الشخصيات الكرتونية
const avatars = [
  "Rashed", "Ahmed", "Mohammed", "Ali",
  "Sara", "Mariam", "Noor", "Omar"
];

function avatarURL(seed) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

// الملفات الشخصية
let profiles = JSON.parse(
  localStorage.getItem("uaeTVProfiles") || "[]"
);

profiles.forEach(profile => {
  if (profile.isKids === undefined) profile.isKids = false;
});

let currentProfile = localStorage.getItem("uaeTVCurrentProfile");
let parentPIN = localStorage.getItem("uaeTVParentPIN");

const profilesScreen = document.querySelector("#profilesScreen");
const profilesList = document.querySelector("#profilesList");
const app = document.querySelector("#app");
const container = document.querySelector(".movies");
const search = document.querySelector("#search");

// التصميم
const style = document.createElement("style");

style.textContent = `
.profiles-screen {
  min-height: 100vh;
  background: #080808;
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 15px;
  text-align: center;
}

.profiles-screen h1 {
  color: #e50914;
  font-size: 38px;
  margin-bottom: 20px;
}

.profiles-screen h2 {
  margin-bottom: 30px;
}

.profiles-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
}

.profile-card {
  width: 140px;
  background: transparent;
  border: 2px solid transparent;
  border-radius: 14px;
  padding: 10px;
  color: white;
  cursor: pointer;
}

.profile-card:hover,
.profile-card:focus {
  border-color: #e50914;
  outline: none;
}

.profile-avatar {
  width: 100px;
  height: 100px;
  border-radius: 14px;
  background: #252525;
  margin: auto auto 10px;
  overflow: hidden;
}

.profile-avatar img {
  width: 100%;
  height: 100%;
}

.profile-name {
  font-size: 17px;
  margin-bottom: 10px;
}

.profile-edit {
  background: #333;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 15px;
  cursor: pointer;
}

#addProfile,
#saveProfile {
  background: #e50914;
  color: white;
  border: none;
  padding: 13px 25px;
  border-radius: 8px;
  cursor: pointer;
}

.avatar-picker {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin: 20px 0;
}

.avatar-option {
  width: 70px;
  height: 70px;
  background: #252525;
  border: 2px solid transparent;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
}

.avatar-option img {
  width: 100%;
}

.avatar-option.selected {
  border-color: #e50914;
}

.profile-form input {
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #555;
  background: #222;
  color: white;
  margin: 10px;
}

.kids-setting {
  margin: 15px;
  color: white;
}

#changeProfile {
  background: #292929;
  color: white;
  border: 1px solid #444;
  padding: 10px 15px;
  border-radius: 8px;
  cursor: pointer;
}

.kids-banner {
  background: #172b45;
  color: white;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 20px;
  text-align: center;
}

.movie {
  cursor: pointer;
}

.movie-details {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0,0,0,.92);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.movie-details.active {
  display: flex;
}

.details-box {
  background: #181818;
  border: 1px solid #333;
  border-radius: 15px;
  max-width: 750px;
  width: 100%;
  padding: 25px;
  position: relative;
}

.details-box img {
  width: 190px;
  max-height: 270px;
  object-fit: cover;
  border-radius: 10px;
}

.details-box button {
  background: #e50914;
  color: white;
  border: none;
  border-radius: 7px;
  padding: 12px 25px;
  cursor: pointer;
  margin-top: 15px;
}

.close-details {
  position: absolute;
  top: 12px;
  left: 15px;
  background: #333 !important;
}

[hidden] {
  display: none !important;
}

@media(max-width:600px) {
  .profile-avatar {
    width: 90px;
    height: 90px;
  }

  .profile-card {
    width: 120px;
  }

  .details-box img {
    width: 140px;
  }
}
`;

document.head.appendChild(style);

// حفظ الملفات
function saveProfiles() {
  localStorage.setItem("uaeTVProfiles", JSON.stringify(profiles));
}

// الملف الحالي
function getCurrentProfile() {
  return profiles.find(profile => profile.id === currentProfile);
}

// عرض الملفات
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

    selectButton.querySelector(".profile-name").textContent = profile.name;
    selectButton.onclick = () => selectProfile(profile.id);

    const editButton = document.createElement("button");
    editButton.className = "profile-edit";
    editButton.textContent = "تعديل";
    editButton.onclick = () => editProfile(profile.id);

    card.append(selectButton, editButton);
    profilesList.appendChild(card);
  });
}

// اختيار صورة واسم
function profileForm(existing = null) {
  const form = document.createElement("div");
  form.className = "profile-form";

  let selectedAvatar = existing ? existing.avatar : avatars[0];

  form.innerHTML = `
    <h2>${existing ? "تعديل الملف الشخصي" : "ملف شخصي جديد"}</h2>
    <input id="profileName" placeholder="اكتب الاسم">
    <div class="avatar-picker"></div>

    <label class="kids-setting">
      <input type="checkbox" id="kidsMode">
      تفعيل وضع الأطفال 🧒
    </label>

    <br>
    <button id="saveProfile">حفظ</button>
    <button id="cancelProfile">إلغاء</button>
  `;

  profilesList.innerHTML = "";
  profilesList.appendChild(form);

  const nameInput = form.querySelector("#profileName");
  const kidsCheckbox = form.querySelector("#kidsMode");

  nameInput.value = existing ? existing.name : "";
  kidsCheckbox.checked = existing ? !!existing.isKids : false;

  const picker = form.querySelector(".avatar-picker");

  avatars.forEach(seed => {
    const option = document.createElement("button");
    option.className = "avatar-option";

    if (seed === selectedAvatar) option.classList.add("selected");

    option.innerHTML = `<img src="${avatarURL(seed)}" alt="">`;

    option.onclick = () => {
      selectedAvatar = seed;

      picker.querySelectorAll(".avatar-option").forEach(item =>
        item.classList.remove("selected")
      );

      option.classList.add("selected");
    };

    picker.appendChild(option);
  });

  form.querySelector("#saveProfile").onclick = () => {
    const name = nameInput.value.trim();

    if (!name) {
      alert("اكتب الاسم أولاً");
      return;
    }

    const wantsKids = kidsCheckbox.checked;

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

    if (existing) {
      existing.name = name;
      existing.avatar = selectedAvatar;
      existing.isKids = wantsKids;
    } else {
      profiles.push({
        id: Date.now().toString(),
        name,
        avatar: selectedAvatar,
        isKids: wantsKids
      });
    }

    saveProfiles();
    displayProfiles();
  };

  form.querySelector("#cancelProfile").onclick = displayProfiles;
}

// إضافة ملف
document.querySelector("#addProfile").onclick = () => {
  if (profiles.length >= 6) {
    alert("الحد الأقصى 6 ملفات شخصية.");
    return;
  }

  profileForm();
};

// تعديل ملف
function editProfile(id) {
  const profile = profiles.find(item => item.id === id);
  if (profile) profileForm(profile);
}

// اختيار ملف
function selectProfile(id) {
  currentProfile = id;
  localStorage.setItem("uaeTVCurrentProfile", id);

  profilesScreen.hidden = true;
  app.hidden = false;

  const profile = getCurrentProfile();

  const oldBanner = document.querySelector(".kids-banner");
  if (oldBanner) oldBanner.remove();

  if (profile && profile.isKids) {
    const banner = document.createElement("div");
    banner.className = "kids-banner";
    banner.textContent = "🧒 أنت الآن في وضع الأطفال";
    app.querySelector("main").prepend(banner);
  }

  displayMovies(movies);
}

// تغيير الملف
document.querySelector("#changeProfile").onclick = () => {
  const profile = getCurrentProfile();

  if (profile && profile.isKids) {
    const pin = prompt("أدخل PIN ولي الأمر للخروج من وضع الأطفال:");

    if (pin !== parentPIN) {
      alert("رقم PIN غير صحيح.");
      return;
    }
  }

  app.hidden = true;
  profilesScreen.hidden = false;
  displayProfiles();
};

// بدء التطبيق
displayProfiles();

if (
  currentProfile &&
  profiles.some(profile => profile.id === currentProfile)
) {
  selectProfile(currentProfile);
} else {
  profilesScreen.hidden = false;
  app.hidden = true;
}

// نافذة تفاصيل الفيلم
document.body.insertAdjacentHTML("beforeend", `
  <div class="movie-details" id="movieModal">
    <div class="details-box">
      <button class="close-details" id="closeModal">✕</button>
      <div id="movieInfo"></div>
    </div>
  </div>
`);

const modal = document.querySelector("#movieModal");
const movieInfo = document.querySelector("#movieInfo");

// عرض الأفلام مع فلتر الأطفال
function displayMovies(list) {
  if (!container) return;

  const profile = getCurrentProfile();

  if (profile && profile.isKids) {
    list = list.filter(movie => movie.kidsSafe);
  }

  if (!list.length) {
    container.innerHTML = "<p>ما حصلنا أفلام.</p>";
    return;
  }

  container.innerHTML = list.map(movie => `
    <div class="movie" data-index="${movies.indexOf(movie)}">
      <img src="${movie.image}" alt="${movie.title}">
      <h3>${movie.title}</h3>
      <p>${movie.year}</p>
    </div>
  `).join("");
}

// فتح تفاصيل الفيلم
container.addEventListener("click", event => {
  const card = event.target.closest(".movie");
  if (!card) return;

  const movie = movies[Number(card.dataset.index)];

  movieInfo.innerHTML = `
    <img src="${movie.image}" alt="">
    <h2></h2>
    <p></p>
    <p></p>
    <button id="watchMovie">▶ مشاهدة الفيلم</button>
  `;

  movieInfo.querySelector("h2").textContent = movie.title;
  movieInfo.querySelectorAll("p")[0].textContent =
    "سنة الإنتاج: " + movie.year;
  movieInfo.querySelectorAll("p")[1].textContent =
    movie.description;

  modal.classList.add("active");

  document.querySelector("#watchMovie").onclick = () => {
    if (movie.video) {
      window.open(movie.video, "_blank");
    } else {
      alert("سيتم إضافة رابط الفيلم قريباً.");
    }
  };
});

// إغلاق التفاصيل
document.querySelector("#closeModal").onclick = () => {
  modal.classList.remove("active");
};

modal.addEventListener("click", event => {
  if (event.target === modal) modal.classList.remove("active");
});

// البحث
if (search) {
  search.addEventListener("input", () => {
    const query = search.value.trim().toLowerCase();

    const results = movies.filter(movie =>
      movie.title.toLowerCase().includes(query) ||
      movie.year.includes(query) ||
      movie.description.toLowerCase().includes(query)
    );

    displayMovies(results);
  });
}

displayMovies(movies);

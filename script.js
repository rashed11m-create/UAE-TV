// UAE TV - Profiles & Movies

const movies = [
  {
    title: "الفيلم الأول",
    year: "2026",
    image: "https://placehold.co/600x900/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الأول.",
    video: ""
  },
  {
    title: "الفيلم الثاني",
    year: "2025",
    image: "https://placehold.co/600x900/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الثاني.",
    video: ""
  },
  {
    title: "الفيلم الثالث",
    year: "2024",
    image: "https://placehold.co/600x900/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الثالث.",
    video: ""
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

let currentProfile = localStorage.getItem("uaeTVCurrentProfile");

const profilesScreen = document.querySelector("#profilesScreen");
const profilesList = document.querySelector("#profilesList");
const app = document.querySelector("#app");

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
  font-size: 28px;
  margin-bottom: 30px;
}

.profiles-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 25px;
  margin-bottom: 30px;
}

.profile-card {
  width: 145px;
  background: transparent;
  border: 2px solid transparent;
  border-radius: 14px;
  padding: 12px;
  color: white;
  cursor: pointer;
}

.profile-card:hover,
.profile-card:focus {
  border-color: #e50914;
  outline: none;
}

.profile-avatar {
  width: 110px;
  height: 110px;
  border-radius: 14px;
  background: #252525;
  margin: auto auto 12px;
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
  padding: 7px 15px;
  cursor: pointer;
}

#addProfile {
  background: #e50914;
  color: white;
  border: none;
  padding: 14px 28px;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
}

.avatar-picker {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin: 20px 0;
}

.avatar-option {
  width: 75px;
  height: 75px;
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

#changeProfile {
  background: #292929;
  color: white;
  border: 1px solid #444;
  padding: 10px 15px;
  border-radius: 8px;
  cursor: pointer;
}

[hidden] {
  display: none !important;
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

// عرض شاشة اختيار المستخدم
function displayProfiles() {
  profilesList.innerHTML = "";

  profiles.forEach(profile => {
    const card = document.createElement("div");
    card.className = "profile-card";

    card.innerHTML = `
      <button class="profile-card">
        <div class="profile-avatar">
          <img src="${avatarURL(profile.avatar)}" alt="">
        </div>
        <div class="profile-name"></div>
      </button>
      <button class="profile-edit">تعديل</button>
    `;

    card.querySelector(".profile-name").textContent = profile.name;

    card.querySelector(".profile-card").addEventListener("click", () => {
      selectProfile(profile.id);
    });

    card.querySelector(".profile-edit").addEventListener("click", () => {
      editProfile(profile.id);
    });

    profilesList.appendChild(card);
  });
}

// إنشاء أو تعديل ملف
function profileForm(existing = null) {
  const form = document.createElement("div");
  form.className = "profile-form";

  let selectedAvatar = existing ? existing.avatar : avatars[0];

  form.innerHTML = `
    <h2>${existing ? "تعديل الملف الشخصي" : "ملف شخصي جديد"}</h2>
    <input id="profileName" placeholder="اكتب الاسم">
    <div class="avatar-picker"></div>
    <button id="saveProfile">حفظ</button>
    <button id="cancelProfile">إلغاء</button>
  `;

  profilesList.innerHTML = "";
  profilesList.appendChild(form);

  const nameInput = form.querySelector("#profileName");
  nameInput.value = existing ? existing.name : "";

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

    if (existing) {
      existing.name = name;
      existing.avatar = selectedAvatar;
    } else {
      profiles.push({
        id: Date.now().toString(),
        name,
        avatar: selectedAvatar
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
    alert("الحد الأقصى 6 ملفات شخصية");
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
}

// تغيير الملف
document.querySelector("#changeProfile").onclick = () => {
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

// تفاصيل الأفلام
const container = document.querySelector(".movies");
const search = document.querySelector("#search");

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

function displayMovies(list) {
  if (!container) return;

  if (!list.length) {
    container.innerHTML = "<p>ما حصلنا أفلام بهذا الاسم.</p>";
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

    displayMovies(movies.filter(movie =>
      movie.title.toLowerCase().includes(query) ||
      movie.year.includes(query) ||
      movie.description.toLowerCase().includes(query)
    ));
  });
}

displayMovies(movies);

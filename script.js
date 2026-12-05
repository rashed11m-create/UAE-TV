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

const container = document.querySelector(".movies");
const search = document.querySelector("#search");

// تصميم نافذة تفاصيل الفيلم
const modalStyle = document.createElement("style");

modalStyle.textContent = `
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
  margin-bottom: 15px;
}

.details-box h2 {
  color: #fff;
  margin-bottom: 12px;
}

.details-box p {
  color: #bbb;
  margin-bottom: 12px;
}

.details-box button {
  background: #e50914;
  color: white;
  border: none;
  border-radius: 7px;
  padding: 12px 25px;
  cursor: pointer;
  font-size: 16px;
  margin-top: 10px;
}

.close-details {
  position: absolute;
  top: 12px;
  left: 15px;
  background: #333 !important;
  padding: 7px 13px !important;
}

@media(max-width:600px) {
  .details-box img {
    width: 140px;
  }
}
`;

document.head.appendChild(modalStyle);

// إنشاء نافذة التفاصيل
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

  if (list.length === 0) {
    container.innerHTML = "<p>ما حصلنا أفلام بهذا الاسم.</p>";
    return;
  }

  container.innerHTML = list.map((movie, index) => `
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
    <img src="${movie.image}" alt="${movie.title}">
    <h2>${movie.title}</h2>
    <p>سنة الإنتاج: ${movie.year}</p>
    <p>${movie.description}</p>
    <button id="watchMovie">▶ مشاهدة الفيلم</button>
  `;

  modal.classList.add("active");

  document.querySelector("#watchMovie").onclick = () => {
    if (movie.video) {
      window.open(movie.video, "_blank");
    } else {
      alert("سيتم إضافة رابط مشاهدة الفيلم قريباً.");
    }
  };
});

// إغلاق النافذة
document.querySelector("#closeModal").onclick = () => {
  modal.classList.remove("active");
};

modal.addEventListener("click", event => {
  if (event.target === modal) {
    modal.classList.remove("active");
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    modal.classList.remove("active");
  }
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

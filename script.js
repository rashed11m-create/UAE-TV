const movies = [
  {
    title: "الفيلم الأول",
    year: "2026",
    image: "https://placehold.co/300x450/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الأول"
  },
  {
    title: "الفيلم الثاني",
    year: "2025",
    image: "https://placehold.co/300x450/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الثاني"
  },
  {
    title: "الفيلم الثالث",
    year: "2024",
    image: "https://placehold.co/300x450/181818/ffffff?text=UAE+TV",
    description: "وصف الفيلم الثالث"
  }
];

const moviesContainer = document.querySelector(".movies");

if (moviesContainer) {
  moviesContainer.innerHTML = movies.map(movie => `
    <div class="movie">
      <img src="${movie.image}" alt="${movie.title}">
      <h3>${movie.title}</h3>
      <p>${movie.year}</p>
      <p>${movie.description}</p>
    </div>
  `).join("");
}

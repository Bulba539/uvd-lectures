const LECTURES_URL = 'lectures.json';
let lectures = [];
let currentLecture = null;
let currentSlide = 0;

async function loadLectures() {
  try {
    const res = await fetch(LECTURES_URL);
    lectures = await res.json();
    renderLectureList();
  } catch (e) {
    document.getElementById('lectures-list').innerHTML =
      '<p style="color:#f66">Не удалось загрузить лекции. Проверь lectures.json.</p>';
    console.error(e);
  }
}

function renderLectureList() {
  const container = document.getElementById('lectures-list');
  container.innerHTML = lectures.map((lec, i) => `
    <div class="lecture-card" onclick="openLecture(${i})">
      <h2>${lec.title}</h2>
      <p>${lec.description || ''}</p>
      <div class="meta">${lec.slides.length} слайдов</div>
    </div>
  `).join('');
}

function openLecture(index) {
  currentLecture = lectures[index];
  currentSlide = 0;
  renderLectureView();
}

function renderLectureView() {
  const main = document.querySelector('main .container');
  main.innerHTML = `
    <div class="lecture-view">
      <aside class="sidebar">
        <h3>Содержание</h3>
        <ul id="slide-menu"></ul>
      </aside>
      <section class="slide-container" id="slide-container"></section>
    </div>
  `;
  renderSlideMenu();
  renderSlide();
}

function renderSlideMenu() {
  const menu = document.getElementById('slide-menu');
  menu.innerHTML = currentLecture.slides.map((s, i) => `
    <li class="${i === currentSlide ? 'active' : ''}" onclick="goToSlide(${i})">${s.title}</li>
  `).join('');
}

function renderSlide() {
  const slide = currentLecture.slides[currentSlide];
  const container = document.getElementById('slide-container');
  const total = currentLecture.slides.length;

  container.innerHTML = `
    <div class="slide-counter">Слайд ${currentSlide + 1} из ${total}</div>
    <h2 class="slide-title">${slide.title}</h2>
    <div class="slide-content">
      ${slide.bullets && slide.bullets.length ? `<ul>${slide.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
      ${slide.note ? `<div class="slide-note">${slide.note}</div>` : ''}
    </div>
    <div class="slide-nav">
      <button class="btn btn-outline" onclick="prevSlide()" ${currentSlide === 0 ? 'disabled' : ''}>← Назад</button>
      <button class="btn btn-outline" onclick="backToLectures()">К списку лекций</button>
      <button class="btn" onclick="nextSlide()" ${currentSlide === total - 1 ? 'disabled' : ''}>Вперёд →</button>
    </div>
    <div class="progress-bar"><div class="progress-fill" style="width:${((currentSlide + 1) / total) * 100}%"></div></div>
  `;
  renderSlideMenu();
}

function goToSlide(i) { currentSlide = i; renderSlide(); }
function nextSlide() { if (currentSlide < currentLecture.slides.length - 1) { currentSlide++; renderSlide(); } }
function prevSlide() { if (currentSlide > 0) { currentSlide--; renderSlide(); } }

function backToLectures() {
  document.querySelector('main .container').innerHTML = `
    <section id="lectures-list" class="lectures-list"></section>
  `;
  renderLectureList();
}

document.addEventListener('keydown', (e) => {
  if (!currentLecture) return;
  if (e.key === 'ArrowRight') nextSlide();
  if (e.key === 'ArrowLeft') prevSlide();
  if (e.key === 'Escape') backToLectures();
});

loadLectures();

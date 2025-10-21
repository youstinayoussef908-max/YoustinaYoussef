/* =========================================
   UTILITIES
   ========================================= */
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

/* =========================================
   DARK/LIGHT MODE TOGGLE
   ========================================= */
const modeToggle = $('#mode-toggle');
const body = document.body;

// Load saved mode or default to dark
const currentMode = localStorage.getItem('mode') || 'dark';
body.classList.toggle('light-mode', currentMode === 'light');

if (modeToggle) {
  modeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    const mode = body.classList.contains('light-mode') ? 'light' : 'dark';
    localStorage.setItem('mode', mode);
  });
}

/* =========================================
   TYPEWRITER EFFECT (HERO)
   ========================================= */
const typewriterElement = $('#typewriter');
if (typewriterElement) {
  const sentences = [
    "من الصفر إلى بطلة الويب 🌟",
    "Roadmap كامل بالعربي",
    "خطوة بخطوة حتى الاحتراف"
  ];
  let sentenceIndex = 0;
  let charIndex = 0;
  let currentSentence = '';
  let isDeleting = false;

  function typeWriter() {
    if (sentenceIndex === sentences.length) sentenceIndex = 0;
    currentSentence = sentences[sentenceIndex];

    if (isDeleting) {
      typewriterElement.textContent = currentSentence.substring(0, charIndex--);
      if (charIndex < 0) {
        isDeleting = false;
        sentenceIndex++;
      }
    } else {
      typewriterElement.textContent = currentSentence.substring(0, charIndex++);
      if (charIndex > currentSentence.length) {
        isDeleting = true;
      }
    }
    setTimeout(typeWriter, isDeleting ? 100 : 150);
  }
  typeWriter();
}

/* =========================================
   PROGRESS TRACKER (LOCALSTORAGE)
   ========================================= */
const progressKey = 'youstina-progress';
const checkboxes = $$('.level-checkbox');
const progressBar = $('#progress-bar');
const progressText = $('#progress-text');

function loadProgress() {
  const saved = JSON.parse(localStorage.getItem(progressKey)) || {};
  checkboxes.forEach(cb => {
    cb.checked = saved[cb.dataset.level] || false;
  });
  updateProgress();
}

function saveProgress() {
  const data = {};
  checkboxes.forEach(cb => data[cb.dataset.level] = cb.checked);
  localStorage.setItem(progressKey, JSON.stringify(data));
}

function updateProgress() {
  const total = checkboxes.length;
  const checked = Array.from(checkboxes).filter(cb => cb.checked).length;
  const percent = Math.round((checked / total) * 100);

  if (progressBar) {
    progressBar.style.width = `${percent}%`;
    progressBar.setAttribute('aria-valuenow', percent);
  }
  if (progressText) progressText.textContent = `${percent}% مكتمل`;

  if (percent === 100) {
    showConfetti();
  }
}

checkboxes.forEach(cb => {
  cb.addEventListener('change', () => {
    saveProgress();
    updateProgress();
  });
});

/* =========================================
   SMOOTH SCROLL & ACTIVE NAV
   ========================================= */
const links = $$('a[href^="#"]');
links.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* =========================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================= */
const revealElements = $$('.level-card, .project-box');
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
    }
  });
}, { threshold: 0.2 });

revealElements.forEach(el => revealObserver.observe(el));

/* =========================================
   MODAL FOR RESOURCES
   ========================================= */
const modal = $('#resource-modal');
const modalTitle = $('#modal-title');
const modalBody = $('#modal-body');
const closeModal = $('#close-modal');

$$('.resource-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const title = link.textContent;
    const url = link.href;
    modalTitle.textContent = title;
    modalBody.innerHTML = `
      <p>ده لينك المصدر:</p>
      <a href="${url}" target="_blank" rel="noopener" class="modal-link">افتح المصدر</a>
      <button class="copy-btn" data-url="${url}">انسخ اللينك</button>
    `;
    modal.classList.add('show');
  });
});

if (closeModal) {
  closeModal.addEventListener('click', () => modal.classList.remove('show'));
}

window.addEventListener('click', e => {
  if (e.target === modal) modal.classList.remove('show');
});

/* =========================================
   COPY URL BUTTON
   ========================================= */
document.addEventListener('click', e => {
  if (e.target.classList.contains('copy-btn')) {
    const url = e.target.dataset.url;
    navigator.clipboard.writeText(url).then(() => {
      e.target.textContent = 'تم النسخ!';
      setTimeout(() => e.target.textContent = 'انسخ اللينك', 2000);
    });
  }
});

/* =========================================
   CONFETTI ANIMATION
   ========================================= */
function showConfetti() {
  const canvas = document.createElement('canvas');
  canvas.id = 'confetti';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#f093fb', '#667eea', '#764ba2', '#00c853', '#ffab00'];

  for (let i = 0; i < 150; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      vx: Math.random() * 6 - 3,
      vy: Math.random() * 3 + 2,
      size: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.lineWidth = p.size;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.size);
      ctx.stroke();

      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05; // gravity
      p.tilt += 0.5;
    });

    if (particles[0].y < canvas.height + 10) {
      requestAnimationFrame(draw);
    } else {
      canvas.remove();
    }
  }

  draw();
}

/* =========================================
   ANIMATED COUNTER
   ========================================= */
const counter = $('#level-counter');
if (counter) {
  const target = +counter.dataset.target;
  let current = 0;
  const increment = target / 100;
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    counter.textContent = Math.floor(current);
  }, 20);
}

/* =========================================
   INITIALIZE
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
  loadProgress();
  updateProgress();
});
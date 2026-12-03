function dismissIntroSplash() {
  const splash = document.getElementById("intro-splash");
  if (!splash) return;
  splash.classList.add("hide");
  setTimeout(() => {
    if (splash.parentNode) splash.parentNode.removeChild(splash);
  }, 400);
}

setTimeout(dismissIntroSplash, 1250);
window.addEventListener("load", () => setTimeout(dismissIntroSplash, 950));

const mobileToggle = document.getElementById("mobile-menu-toggle");
const mobileDrawer = document.getElementById("mobile-drawer");

if (mobileToggle && mobileDrawer) {
  mobileToggle.addEventListener("click", () => {
    mobileDrawer.classList.toggle("hidden");
  });

  mobileDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileDrawer.classList.add("hidden");
    });
  });
}

const HERO_SLIDES = [
  {
    badge: "عصائر فريش ١٠٠٪",
    sub: "الأكثر مبيعاً في ديروط",
    title: "مانجو بيور طازجة",
    desc: "عصير مانجو طبيعي مركز ١٠٠٪ يُعصر لحظة طلبك بدون أي إضافات",
    img: "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?w=1000&q=85",
    link: "../menu/menu.html?cat=cat-fresh"
  },
  {
    badge: "توقيع الخلاط X",
    sub: "ميكس الفواكه والآيس كريم",
    title: "كوكتيل الخلاط X الفاخر",
    desc: "طبقات فاكهة طازجة مع بولة آيس كريم ومكسرات وعسل أبيض",
    img: "https://images.unsplash.com/photo-1546173159-315724a31696?w=1000&q=85",
    link: "../menu/menu.html?cat=cat-cocktail"
  },
  {
    badge: "ميلك شيك كريمي",
    sub: "عشاق الشوكولاتة",
    title: "ميلك شيك نوتيلا",
    desc: "آيس كريم فانيليا وشوكولاتة مخفوق مع نوتيلا أصلية",
    img: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=1000&q=85",
    link: "../menu/menu.html?cat=cat-milkshake"
  },
  {
    badge: "ركن الحلويات الساخنة",
    sub: "تحلية مقرمشة",
    title: "وافل فور سيزون",
    desc: "وافل ذهبي مقرمش بأربع صوصات: نوتيلا، لوتس، فستق، وكراميل",
    img: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?w=1000&q=85",
    link: "../menu/menu.html?cat=cat-waffle"
  }
];

const SLIDE_INTERVAL_MS = 15000;
let currentSlideIndex = 0;
let slideTimerId = null;

const slideImg = document.getElementById("hero-slide-img");
const slideBadge = document.getElementById("hero-slide-badge");
const slideSub = document.getElementById("hero-slide-sub");
const slideTitle = document.getElementById("hero-slide-title");
const slideDesc = document.getElementById("hero-slide-desc");
const slideLink = document.getElementById("hero-slide-link");
const dotsWrap = document.getElementById("slider-dots");
const timerBar = document.getElementById("slider-timer-bar");

function restartProgressBar() {
  if (!timerBar) return;
  timerBar.style.transition = "none";
  timerBar.style.width = "0%";
  void timerBar.offsetWidth;
  timerBar.style.transition = `width ${SLIDE_INTERVAL_MS}ms linear`;
  timerBar.style.width = "100%";
}

function renderDots() {
  if (!dotsWrap) return;
  dotsWrap.replaceChildren();
  HERO_SLIDES.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `slider-dot ${idx === currentSlideIndex ? "active" : ""}`;
    dot.ariaLabel = `عرض ${idx + 1}`;
    dot.onclick = () => goToSlide(idx);
    dotsWrap.appendChild(dot);
  });
}

function goToSlide(index) {
  if (!slideImg) return;
  currentSlideIndex = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
  const item = HERO_SLIDES[currentSlideIndex];

  slideImg.classList.add("is-fading");
  setTimeout(() => {
    slideImg.src = item.img;
    slideImg.alt = item.title;
    slideBadge.textContent = item.badge;
    slideSub.textContent = item.sub;
    slideTitle.textContent = item.title;
    slideDesc.textContent = item.desc;
    slideLink.href = item.link;
    slideImg.classList.remove("is-fading");
  }, 240);

  renderDots();
  restartProgressBar();
  clearInterval(slideTimerId);
  slideTimerId = setInterval(() => goToSlide(currentSlideIndex + 1), SLIDE_INTERVAL_MS);
}

const prevBtn = document.getElementById("slide-prev-btn");
const nextBtn = document.getElementById("slide-next-btn");
if (prevBtn) prevBtn.onclick = () => goToSlide(currentSlideIndex - 1);
if (nextBtn) nextBtn.onclick = () => goToSlide(currentSlideIndex + 1);

if (slideImg) {
  renderDots();
  restartProgressBar();
  slideTimerId = setInterval(() => goToSlide(currentSlideIndex + 1), SLIDE_INTERVAL_MS);
}
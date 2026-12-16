/* ============================================================
   SLIDERS.JS | Hero Slider, Testimonial & Project Carousel
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // === HERO SLIDER ===
  const heroSlides = document.querySelectorAll('.hero__slide');
  const heroPrev = document.getElementById('heroPrev');
  const heroNext = document.getElementById('heroNext');

  if (heroSlides.length > 1) {
    let currentSlide = 0;
    let autoPlayInterval;

    function showSlide(index) {
      heroSlides.forEach(slide => slide.classList.remove('active'));
      currentSlide = (index + heroSlides.length) % heroSlides.length;
      heroSlides[currentSlide].classList.add('active');
    }

    function nextSlide() {
      showSlide(currentSlide + 1);
    }

    function prevSlide() {
      showSlide(currentSlide - 1);
    }

    function startAutoPlay() {
      autoPlayInterval = setInterval(nextSlide, 5000);
    }

    function resetAutoPlay() {
      clearInterval(autoPlayInterval);
      startAutoPlay();
    }

    if (heroNext) {
      heroNext.addEventListener('click', () => {
        nextSlide();
        resetAutoPlay();
      });
    }

    if (heroPrev) {
      heroPrev.addEventListener('click', () => {
        prevSlide();
        resetAutoPlay();
      });
    }

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    const heroSection = document.querySelector('.hero');

    if (heroSection) {
      heroSection.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      heroSection.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
          if (diff > 0) {
            nextSlide();
          } else {
            prevSlide();
          }
          resetAutoPlay();
        }
      }, { passive: true });
    }

    startAutoPlay();
  }

  // === TESTIMONIAL CAROUSEL ===
  const track = document.getElementById('testimonialsTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dotsContainer = document.getElementById('carouselDots');

  if (track && prevBtn && nextBtn && dotsContainer) {
    let currentIndex = 0;
    let slidesPerView = 3;
    let autoplayInterval;

    function getSlidesPerView() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1024) return 2;
      return 3;
    }

    function getTotalSlides() {
      return track.children.length;
    }

    function getMaxIndex() {
      return Math.max(0, getTotalSlides() - slidesPerView);
    }

    function updateCarousel() {
      const slides = track.children;
      if (!slides.length) return;

      const wrapper = track.parentElement;
      const wrapperWidth = wrapper.offsetWidth;
      const gap = 20;
      const slideWidth = (wrapperWidth - gap * (slidesPerView - 1)) / slidesPerView;

      Array.from(slides).forEach(slide => {
        slide.style.flex = `0 0 ${slideWidth}px`;
        slide.style.margin = `0 ${gap / 2}px`;
      });

      const offset = currentIndex * (slideWidth + gap);
      track.style.transform = `translateX(-${offset}px)`;

      updateDots();
    }

    function createDots() {
      const totalDots = getMaxIndex() + 1;
      dotsContainer.innerHTML = '';
      for (let i = 0; i < totalDots; i++) {
        const dot = document.createElement('button');
        dot.classList.add('carousel-dot');
        if (i === 0) dot.classList.add('active');
        dot.setAttribute('aria-label', `Slide ${i + 1}`);
        dot.addEventListener('click', () => {
          currentIndex = i;
          updateCarousel();
          resetAutoplay();
        });
        dotsContainer.appendChild(dot);
      }
    }

    function updateDots() {
      const dots = dotsContainer.querySelectorAll('.carousel-dot');
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });
    }

    function goNext() {
      currentIndex = currentIndex >= getMaxIndex() ? 0 : currentIndex + 1;
      updateCarousel();
    }

    function goPrev() {
      currentIndex = currentIndex <= 0 ? getMaxIndex() : currentIndex - 1;
      updateCarousel();
    }

    function startAutoplay() {
      autoplayInterval = setInterval(goNext, 5000);
    }

    function resetAutoplay() {
      clearInterval(autoplayInterval);
      startAutoplay();
    }

    prevBtn.addEventListener('click', () => { goPrev(); resetAutoplay(); });
    nextBtn.addEventListener('click', () => { goNext(); resetAutoplay(); });

    // Touch/swipe support
    let tStartX = 0;
    let tEndX = 0;
    track.addEventListener('touchstart', (e) => {
      tStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    track.addEventListener('touchend', (e) => {
      tEndX = e.changedTouches[0].screenX;
      const diff = tStartX - tEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goNext(); else goPrev();
        resetAutoplay();
      }
    }, { passive: true });

    // Init & resize
    function initCarousel() {
      slidesPerView = getSlidesPerView();
      currentIndex = Math.min(currentIndex, getMaxIndex());
      createDots();
      updateCarousel();
    }

    initCarousel();
    window.addEventListener('resize', initCarousel);
    startAutoplay();
  }

  // === PROJECT CAROUSEL ===
  // De kaarten komen uit het CMS. Hier verdelen we ze over slides: twee naast elkaar, op mobiel één.
  const projectTrack = document.querySelector('.projects__track');
  const projectDots = document.getElementById('projectDots');
  const projectCards = projectTrack ? Array.from(projectTrack.querySelectorAll('.project-card')) : [];

  if (projectDots && projectCards.length) {
    const mobile = window.matchMedia('(max-width: 768px)');
    let slides = [];
    let perSlide = 0;
    let current = 0;
    let timer;

    const show = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
      Array.from(projectDots.children).forEach((dot, i) => dot.classList.toggle('active', i === current));
    };
    const go = (index) => {
      show(index);
      clearInterval(timer);
      if (slides.length > 1) timer = setInterval(() => show(current + 1), 18000);
    };

    const build = () => {
      const next = mobile.matches ? 1 : 2;
      if (next === perSlide) return;
      perSlide = next;
      slides = [];
      for (let i = 0; i < projectCards.length; i += perSlide) {
        const slide = document.createElement('div');
        slide.className = 'projects__slide';
        const grid = document.createElement('div');
        grid.className = 'projects__grid';
        grid.append(...projectCards.slice(i, i + perSlide));
        slide.append(grid);
        slides.push(slide);
      }
      projectTrack.replaceChildren(...slides);
      projectDots.replaceChildren(...slides.map((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot';
        dot.setAttribute('aria-label', `Projecten slide ${i + 1}`);
        dot.addEventListener('click', () => go(i));
        return dot;
      }));
      projectDots.parentElement.hidden = slides.length < 2;
      go(0);
    };

    document.getElementById('projectPrev')?.addEventListener('click', () => go(current - 1));
    document.getElementById('projectNext')?.addEventListener('click', () => go(current + 1));

    let touchX = 0;
    projectTrack.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].screenX; }, { passive: true });
    projectTrack.addEventListener('touchend', (e) => {
      const diff = touchX - e.changedTouches[0].screenX;
      if (mobile.matches && Math.abs(diff) > 50) go(current + (diff > 0 ? 1 : -1));
    }, { passive: true });

    mobile.addEventListener('change', build);
    build();
  }
});

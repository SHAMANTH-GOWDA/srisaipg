/* ============================================
   Sri Sai PG Website – script.js
   ============================================ */

/* ---- Navbar Scroll & Mobile Menu ---- */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  
  // AOS-like Reveal
  const reveals = document.querySelectorAll('[data-aos]');
  reveals.forEach(reveal => {
    const windowHeight = window.innerHeight;
    const elementTop = reveal.getBoundingClientRect().top;
    const elementVisible = 100;
    if (elementTop < windowHeight - elementVisible) {
      reveal.classList.add('visible');
    }
  });
});

function toggleMenu() {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
}

function closeMenu() {
  hamburger.classList.remove('active');
  navLinks.classList.remove('open');
}

/* ---- Enquiry Form Submit ---- */
function submitForm(event) {
  event.preventDefault();
  const btn = document.querySelector('.form-submit');
  btn.textContent = 'Sending...';
  btn.disabled = true;
  
  setTimeout(() => {
    document.getElementById('enquiry-form').classList.add('hidden');
    document.getElementById('form-success').classList.remove('hidden');
  }, 1200);
}

/* ============================================
   IMAGE FRAME ANIMATION (INTRO & GALLERY)
   ============================================ */
const TOTAL_FRAMES = 223;
const introCanvas = document.getElementById('intro-canvas');
const introCtx = introCanvas.getContext('2d');
const galleryCanvas = document.getElementById('gallery-canvas');
const galleryCtx = galleryCanvas.getContext('2d');

let frames = [];
let loadedFrames = 0;
let isIntroActive = true;
let currentGalleryFrame = 0;
let playingGallery = false;
let galleryInterval;

// Format frame number to 3 digits e.g. "001"
const formatFrameNum = (num) => String(num).padStart(3, '0');

// Resize canvases to match parent/window
function resizeCanvases() {
  introCanvas.width = window.innerWidth;
  introCanvas.height = window.innerHeight;
  
  const galleryWrapper = galleryCanvas.parentElement;
  galleryCanvas.width = galleryWrapper.clientWidth;
  galleryCanvas.height = galleryWrapper.clientWidth * (3/4); // 4:3 aspect ratio
  
  if (frames[TOTAL_FRAMES - 1]) {
    if (isIntroActive) drawImageCover(introCtx, introCanvas, frames[TOTAL_FRAMES-1]);
    drawImageCover(galleryCtx, galleryCanvas, frames[currentGalleryFrame]);
  }
}
window.addEventListener('resize', resizeCanvases);

// Preload frames
function preloadFrames() {
  const progressBar = document.getElementById('intro-bar');
  
  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const img = new Image();
    // Assuming structure: ./ezgif-7ab7a57f354ee44c-jpg/ezgif-frame-001.jpg
    img.src = `ezgif-7ab7a57f354ee44c-jpg/ezgif-frame-${formatFrameNum(i)}.jpg`;
    
    img.onload = () => {
      loadedFrames++;
      frames[i-1] = img;
      
      // Update loading bar
      const progress = (loadedFrames / TOTAL_FRAMES) * 100;
      if (progressBar) progressBar.style.width = `${progress}%`;
      
  // Once 10 frames are loaded, we can start animating intro to avoid wait
      if (loadedFrames === 10) {
         animateIntro();
      }
      
      // Auto-play the gallery right away, even before all load
      if (loadedFrames === 1 && !playingGallery) {
          togglePlay();
      }
      
      // All loaded
      if (loadedFrames === TOTAL_FRAMES) {
        resizeCanvases();
      }
    };
  }
}

// Draw image covering entire canvas (like object-fit: cover)
function drawImageCover(ctx, canvas, img) {
  if (!img) return;
  const canvasRatio = canvas.width / canvas.height;
  const imgRatio = img.width / img.height;
  
  let drawWidth = canvas.width;
  let drawHeight = canvas.height;
  let offsetX = 0;
  let offsetY = 0;
  
  if (canvasRatio > imgRatio) {
    drawHeight = canvas.width / imgRatio;
    offsetY = (canvas.height - drawHeight) / 2;
  } else {
    drawWidth = canvas.height * imgRatio;
    offsetX = (canvas.width - drawWidth) / 2;
  }
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// Intro Animation
function animateIntro() {
  if (!isIntroActive) return;
  
  // Auto-skip after 8 seconds
  setTimeout(() => {
    if (isIntroActive) skipIntro();
  }, 8000);

  let currentFrame = 0;
  function step() {
    if (!isIntroActive) return;
    if (frames[currentFrame]) {
      drawImageCover(introCtx, introCanvas, frames[currentFrame]);
    }
    currentFrame++;
    
    if (currentFrame < loadedFrames) {
      setTimeout(() => requestAnimationFrame(step), 60); // Slower fps for intro
    } else if (loadedFrames === TOTAL_FRAMES) {
      // Finished all frames, wait briefly and transition out
      setTimeout(skipIntro, 1000);
    }
  }
  requestAnimationFrame(step);
}

// Skip intro / End intro
function skipIntro() {
  isIntroActive = false;
  const introScreen = document.getElementById('intro-screen');
  introScreen.style.transition = "opacity 0.8s ease, visibility 0.8s ease";
  introScreen.style.opacity = "0";
  setTimeout(() => {
    introScreen.style.visibility = "hidden";
    introScreen.style.display = "none";
  }, 800);
  
  // Set first main reveal to visible
  document.querySelectorAll('[data-aos]').forEach(el => el.classList.add('visible'));
}

/* ---- Gallery Controls ---- */
function updateGalleryFrame() {
  if (frames[currentGalleryFrame]) {
    drawImageCover(galleryCtx, galleryCanvas, frames[currentGalleryFrame]);
  }
}

function togglePlay() {
  if (!playingGallery) {
    playingGallery = true;
    galleryInterval = setInterval(() => {
      // Loop forever
      currentGalleryFrame = (currentGalleryFrame + 1) % loadedFrames;
      updateGalleryFrame();
    }, 45); // Adjust speed
  }
}

function stopGalleryPlay() {
  playingGallery = false;
  clearInterval(galleryInterval);
  document.getElementById('play-btn').textContent = '▶ Play Tour';
}

// Init
window.addEventListener('DOMContentLoaded', () => {
  resizeCanvases();
  preloadFrames();
});

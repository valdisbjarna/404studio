document.addEventListener('DOMContentLoaded', function () {

  const blocks    = document.querySelectorAll('.block');
  const info      = document.getElementById('info');
  const heroTitle = document.querySelector('.hero__title');
  const navBlack  = document.querySelector('.nav--black');
  const content   = document.querySelector('.content');

  // Team block click info
  function showInfo(index) {
    const block = document.querySelector(`.block[data-index="${index}"]`);
    const name  = block?.querySelector('.overlay__name')?.textContent || index;
    info.textContent = `about ${name}`;
  }

  blocks.forEach(b => {
    b.addEventListener('click', () => showInfo(b.dataset.index));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showInfo(b.dataset.index);
      }
    });
  });

  // Nav split color effect 
  function updateNavClip() {
    if (!navBlack || !content) return;

    const navHeight  = navBlack.getBoundingClientRect().height;
    const contentTop = content.getBoundingClientRect().top;

    const overlap = Math.max(0, Math.min(navHeight, navHeight - contentTop));

    // Convert to percentage of nav height
    const pct = (overlap / navHeight) * 100; // 0% = nothing covered, 100% = fully covered

    // Reveal the black nav from top downward as overlap grows
	navBlack.style.clipPath = `inset(${100 - pct}% 0 0 0)`;  
}

  // Hero title scrolls up with content
  function updateHeroTitle() {
    if (!heroTitle) return;
    const scrollY = window.scrollY;
    heroTitle.style.transform = `translateY(-${Math.min(scrollY, window.innerHeight)}px)`;
  }

  function handleScroll() {
    updateNavClip();
    updateHeroTitle();
  }

  // Run once on load in case page is already scrolled
  handleScroll();

  window.addEventListener('scroll', handleScroll, { passive: true });

});
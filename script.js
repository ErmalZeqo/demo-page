const menuButton = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('.nav-links');
    menuButton.addEventListener('click', () => {
      const isOpen = navigation.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
      menuButton.textContent = isOpen ? '✕' : '☰';
    });
    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navigation.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Ouvrir le menu');
        menuButton.textContent = '☰';
      });
    });

    const ctfCarousel = document.getElementById('ctf-carousel');
    if (ctfCarousel) {
      const ctfSlides = Array.from(ctfCarousel.querySelectorAll('[data-ctf-slide]'));
      const ctfDots = Array.from(ctfCarousel.querySelectorAll('[data-ctf-go]'));
      const ctfPrev = ctfCarousel.querySelector('[data-ctf-prev]');
      const ctfNext = ctfCarousel.querySelector('[data-ctf-next]');
      const ctfCounter = ctfCarousel.querySelector('[data-ctf-counter]');
      let currentCtfSlide = 0;

      const showCtfSlide = (nextIndex) => {
        if (!ctfSlides.length) return;
        currentCtfSlide = Math.max(0, Math.min(nextIndex, ctfSlides.length - 1));

        ctfSlides.forEach((slide, index) => {
          const isActive = index === currentCtfSlide;
          slide.hidden = !isActive;
          slide.classList.toggle('is-active', isActive);
          slide.setAttribute('aria-hidden', String(!isActive));
        });

        ctfDots.forEach((dot, index) => {
          dot.setAttribute('aria-pressed', String(index === currentCtfSlide));
        });

        if (ctfCounter) {
          ctfCounter.textContent = `${String(currentCtfSlide + 1).padStart(2, '0')} / ${String(ctfSlides.length).padStart(2, '0')}`;
        }
        if (ctfPrev) ctfPrev.disabled = currentCtfSlide === 0;
        if (ctfNext) ctfNext.disabled = currentCtfSlide === ctfSlides.length - 1;
      };

      ctfPrev?.addEventListener('click', () => showCtfSlide(currentCtfSlide - 1));
      ctfNext?.addEventListener('click', () => showCtfSlide(currentCtfSlide + 1));
      ctfDots.forEach((dot) => {
        dot.addEventListener('click', () => showCtfSlide(Number(dot.dataset.ctfGo)));
      });
      ctfCarousel.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          showCtfSlide(currentCtfSlide - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          showCtfSlide(currentCtfSlide + 1);
        }
      });
      showCtfSlide(0);
    }

    const copyEmailButton = document.querySelector('[data-copy-email]');
    if (copyEmailButton) {
      copyEmailButton.addEventListener('click', async () => {
        const email = copyEmailButton.dataset.copyEmail;
        const feedback = copyEmailButton.parentElement.querySelector('.copy-feedback');
        try {
          await navigator.clipboard.writeText(email);
          if (feedback) feedback.textContent = 'Copié';
          copyEmailButton.setAttribute('aria-label', 'Adresse e-mail copiée');
          window.setTimeout(() => {
            if (feedback) feedback.textContent = '';
            copyEmailButton.setAttribute('aria-label', "Copier l'adresse e-mail");
          }, 1800);
        } catch (error) {
          if (feedback) feedback.textContent = email;
        }
      });
    }

    const certFilterButtons = document.querySelectorAll('[data-cert-filter]');
    const certCards = document.querySelectorAll('[data-cert-card]');
    const certEmptyState = document.getElementById('cert-empty-state');

    certFilterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const selectedCategory = button.dataset.certFilter;
        let visibleCards = 0;

        certFilterButtons.forEach((filterButton) => {
          filterButton.setAttribute('aria-pressed', String(filterButton === button));
        });

        certCards.forEach((card) => {
          const categories = card.dataset.categories.split(' ');
          const isVisible = selectedCategory === 'all' || categories.includes(selectedCategory);
          card.hidden = !isVisible;
          if (isVisible) visibleCards += 1;
        });

        certEmptyState.hidden = visibleCards !== 0;
      });
    });

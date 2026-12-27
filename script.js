document.addEventListener('DOMContentLoaded', () => {
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Navbar & Back to Top
      const backToTopBtn = document.getElementById('backToTop');
      const onScroll = () => {
        const y = window.scrollY;
        if (backToTopBtn) backToTopBtn.classList.toggle('visible', y > 400);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      // Trigger Hero masking text animation shortly after paint
      const heroMaskRoot = document.getElementById('heroMaskRoot');
      if (heroMaskRoot) {
        if (prefersReducedMotion) {
          heroMaskRoot.classList.add('hero-mask-active');
        } else {
          window.requestAnimationFrame(() => {
            setTimeout(() => heroMaskRoot.classList.add('hero-mask-active'), 80);
          });
        }
      }

      // Smooth Scrolling for internal anchor links (with navbar offset)
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
          const href = anchor.getAttribute('href');
          if (!href || href === '#') return;
          const target = document.querySelector(href);
          if (!target) return;
          e.preventDefault();
          const navOffset = 0;
          const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
          window.scrollTo({
            top: Math.max(0, top),
            behavior: prefersReducedMotion ? 'auto' : 'smooth'
          });
        });
      });

      // Scroll Progress Bar & subtle scroll-linked parallax
      const scrollProgress = document.getElementById('scrollProgress');
      const heroBgArt = document.getElementById('heroBgArt');
      const aboutFlowerArt = document.getElementById('aboutFlowerArt');

      const updateScrollEffects = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (scrollProgress && docHeight > 0) {
          scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
        }
        if (!prefersReducedMotion) {
          if (heroBgArt && scrollTop < window.innerHeight * 1.2) {
            heroBgArt.style.transform = `translate3d(0, ${scrollTop * 0.14}px, 0)`;
          }
          if (aboutFlowerArt) {
            const rect = aboutFlowerArt.getBoundingClientRect();
            const offset = (window.innerHeight * 0.5 - rect.top) * 0.06;
            const clamped = Math.max(-28, Math.min(28, offset));
            aboutFlowerArt.style.transform = `translate3d(0, ${clamped}px, 0)`;
          }
        }
      };

      window.addEventListener('scroll', updateScrollEffects, { passive: true });
      updateScrollEffects();


      if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
      }

      // Scroll Reveal
      const revealEls = document.querySelectorAll('.reveal');
      if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('in-view'));
      } else {
        const revealObserver = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                obs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
        );
        revealEls.forEach((el) => revealObserver.observe(el));
      }

      // Button Ripple
      document.querySelectorAll('.ripple-effect').forEach((btn) => {
        btn.addEventListener('click', function (e) {
          if (prefersReducedMotion) return;
          const rect = this.getBoundingClientRect();
          const diameter = Math.max(rect.width, rect.height);
          const circle = document.createElement('span');
          circle.className = 'ripple-circle';
          circle.style.width = `${diameter}px`;
          circle.style.height = `${diameter}px`;
          circle.style.left = `${e.clientX - rect.left - diameter / 2}px`;
          circle.style.top = `${e.clientY - rect.top - diameter / 2}px`;
          const prev = this.querySelector('.ripple-circle');
          if (prev) prev.remove();
          this.appendChild(circle);
          setTimeout(() => circle.remove(), 650);
        });
      });
      // Subtle glowing star-dust particles on Hero canvas
      const canvas = document.getElementById('hero-particles');
      if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        const colors = [
          'rgba(220, 235, 250, 0.55)',
          'rgba(185, 169, 223, 0.45)',
          'rgba(155, 184, 240, 0.4)'
        ];
        let particles = [];
        let animId = null;

        const resizeCanvas = () => {
          const hero = canvas.parentElement;
          canvas.width = hero ? hero.clientWidth : window.innerWidth;
          canvas.height = hero ? hero.clientHeight : window.innerHeight;
        };

        const createParticles = () => {
          particles = Array.from({ length: 28 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 2 + 0.9,
            vx: (Math.random() - 0.5) * 0.25,
            vy: (Math.random() - 0.5) * 0.22,
            color: colors[Math.floor(Math.random() * colors.length)]
          }));
        };

        const draw = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -8) p.x = canvas.width + 8;
            if (p.x > canvas.width + 8) p.x = -8;
            if (p.y < -8) p.y = canvas.height + 8;
            if (p.y > canvas.height + 8) p.y = -8;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
          }
          animId = window.requestAnimationFrame(draw);
        };

        resizeCanvas();
        createParticles();
        draw();

        window.addEventListener('resize', () => {
          resizeCanvas();
          if (animId) window.cancelAnimationFrame(animId);
          createParticles();
          draw();
        });
      }
    });

/**
 * The Innocent Amit — Main Interaction Script
 * Features:
 * - Dark/Light theme switcher with localStorage & system preference detection
 * - Accessible mobile navigation drawer with auto-close
 * - Smooth anchor scrolling respecting prefers-reduced-motion
 * - Scroll reveal animations via IntersectionObserver
 * - Active navigation link highlighting by visible section
 * - Sticky header scroll state & back-to-top button
 * - Dynamic copyright year
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'innocent-amit-theme';
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ========================================================================
     1. DARK / LIGHT THEME SWITCHER
     ======================================================================== */
  const themeToggle = document.getElementById('theme-toggle');
  const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedTheme() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored === 'light' || stored === 'dark' ? stored : null;
    } catch (error) {
      return null;
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      const nextMode = theme === 'dark' ? 'light' : 'dark';
      themeToggle.setAttribute('aria-label', `Switch to ${nextMode} mode`);
    }
  }

  function initTheme() {
    const saved = getSavedTheme();
    const initialTheme = saved || (systemThemeQuery.matches ? 'dark' : 'light');
    applyTheme(initialTheme);

    if (themeToggle) {
      themeToggle.addEventListener('click', function () {
        const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch (error) {
          /* Ignore storage restrictions */
        }
      });
    }

    /* Update automatically if system theme changes and user has not saved a preference */
    if (typeof systemThemeQuery.addEventListener === 'function') {
      systemThemeQuery.addEventListener('change', function (event) {
        if (!getSavedTheme()) {
          applyTheme(event.matches ? 'dark' : 'light');
        }
      });
    }
  }

  /* ========================================================================
     2. MOBILE NAVIGATION MENU
     ======================================================================== */
  const menuToggle = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  function setMenuState(isOpen) {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
  }

  function initMobileMenu() {
    if (!menuToggle || !primaryNav) return;

    menuToggle.addEventListener('click', function () {
      const isOpen = primaryNav.classList.contains('is-open');
      setMenuState(!isOpen);
    });

    /* Close menu automatically after clicking any navigation link */
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuState(false);
      });
    });

    /* Close menu on Escape key */
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    /* Close menu when clicking outside the header */
    document.addEventListener('click', function (event) {
      if (
        primaryNav.classList.contains('is-open') &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuState(false);
      }
    });

    /* Reset mobile menu state when resizing to desktop */
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && primaryNav.classList.contains('is-open')) {
        setMenuState(false);
      }
    });
  }

  /* ========================================================================
     3. SMOOTH ANCHOR SCROLLING & BACK-TO-TOP BUTTON
     ======================================================================== */
  function initSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        targetEl.scrollIntoView({
          behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
          block: 'start'
        });

        if (history.pushState) {
          history.pushState(null, '', targetId);
        }
      });
    });

    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', function () {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
        });
      });
    }
  }

  /* ========================================================================
     4. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
     ======================================================================== */
  function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');
    if (!revealElements.length) return;

    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      revealElements.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ========================================================================
     5. ACTIVE NAVIGATION SECTION HIGHLIGHTING
     ======================================================================== */
  function initActiveNavHighlight() {
    const trackedSectionIds = ['home', 'portfolio', 'services', 'about', 'contact'];
    const sections = trackedSectionIds
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) return;

    function setActiveLink(activeId) {
      navLinks.forEach(function (link) {
        const isMatch = link.getAttribute('href') === `#${activeId}`;
        link.classList.toggle('is-active', isMatch);
        if (isMatch) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ========================================================================
     6. STICKY HEADER ELEVATION ON SCROLL
     ======================================================================== */
  function initHeaderScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;

    function updateHeader() {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ========================================================================
     7. DYNAMIC COPYRIGHT YEAR
     ======================================================================== */
  function initCopyrightYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ========================================================================
     INITIALIZE ALL MODULES
     ======================================================================== */
  initTheme();
  initMobileMenu();
  initSmoothScroll();
  initScrollReveal();
  initActiveNavHighlight();
  initHeaderScroll();
  initCopyrightYear();
})();
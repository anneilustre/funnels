'use strict';

// Keep every navigation link available when JavaScript is disabled.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-navigation');
const mobileViewport = window.matchMedia('(max-width: 860px)');

if (menuButton && navigation) {
  const desktopBookingLink = document.querySelector('.header-cta');
  const mobileBookingLink = navigation.querySelector('.mobile-nav-cta');

  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
    navigation.hidden = mobileViewport.matches;
  };

  const syncNavigation = () => {
    // Return focus before hiding links when the viewport becomes narrow.
    if (mobileViewport.matches && (navigation.contains(document.activeElement) || document.activeElement === desktopBookingLink)) {
      menuButton.hidden = false;
      menuButton.focus();
    }
    if (!mobileViewport.matches && (document.activeElement === menuButton || document.activeElement === mobileBookingLink)) {
      navigation.hidden = false;
      const destination = document.activeElement === mobileBookingLink ? desktopBookingLink : navigation.querySelector('a');
      destination?.focus();
    }
    menuButton.hidden = !mobileViewport.matches;
    closeMenu();
  };

  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Open menu' : 'Close menu');
    navigation.hidden = expanded;
  });

  navigation.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !mobileViewport.matches) return;
    const destination = document.querySelector(link.getAttribute('href'));
    if (destination) {
      // Move keyboard focus along with the anchor before collapsing the menu.
      if (!destination.hasAttribute('tabindex')) destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
    closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileViewport.matches && !navigation.hidden) {
      closeMenu();
      menuButton.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (mobileViewport.matches && !navigation.hidden && !event.target.closest('.site-header')) {
      closeMenu();
    }
  });

  mobileViewport.addEventListener('change', syncNavigation);
  syncNavigation();
}

const year = document.querySelector('#copyright-year');
if (year) year.textContent = String(new Date().getFullYear());

// Recreate the reference's lightweight fade-up without its design-tool runtime.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealElements = [...document.querySelectorAll('[data-reveal]')];
let revealObserver;

const revealAll = () => {
  if (revealObserver) revealObserver.disconnect();
  revealElements.forEach((element) => element.classList.remove('reveal-pending'));
};

if ('IntersectionObserver' in window && !motionPreference.matches) {
  try {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('reveal-pending');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    revealElements.forEach((element) => {
      element.classList.add('reveal-pending');
      revealObserver.observe(element);
    });
  } catch {
    revealAll();
  }
}

motionPreference.addEventListener('change', (event) => {
  if (event.matches) revealAll();
});

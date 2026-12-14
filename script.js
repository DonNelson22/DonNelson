/* ==========================================================================
   SIGNAL / 06 — DON NELSON
   Vanilla JavaScript Interactions & Motion Controller
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. INTRO CURTAIN
     ------------------------------------------------------------------------ */
  function initIntroCurtain() {
    const curtain = document.getElementById('introCurtain');
    if (!curtain) return;

    if (prefersReducedMotion) {
      curtain.classList.add('is-done');
      document.body.classList.remove('is-intro-active');
      return;
    }

    const dismiss = () => {
      curtain.classList.add('is-done');
      document.body.classList.remove('is-intro-active');
    };

    window.setTimeout(dismiss, 950);
  }

  /* ------------------------------------------------------------------------
     2. SCROLL PROGRESS & ANIMATED NAVIGATION INDICATOR
     ------------------------------------------------------------------------ */
  function initNavigationAndProgress() {
    const progressBar = document.getElementById('scrollProgressBar');
    const navLinks = Array.from(document.querySelectorAll('.primary-nav__link'));
    const navIndicator = document.getElementById('navIndicator');
    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute('data-section');
        return id ? document.getElementById(id) : null;
      })
      .filter(Boolean);

    function positionIndicator(activeLink) {
      if (!navIndicator || !activeLink) {
        if (navIndicator) navIndicator.classList.remove('is-ready');
        return;
      }
      const parentRect = activeLink.parentElement.parentElement.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const offsetLeft = linkRect.left - parentRect.left;

      navIndicator.style.width = `${linkRect.width}px`;
      navIndicator.style.transform = `translateX(${offsetLeft}px)`;
      navIndicator.classList.add('is-ready');
    }

    function setActiveSection(sectionId) {
      let activeLink = null;
      navLinks.forEach((link) => {
        const matches = link.getAttribute('data-section') === sectionId;
        link.classList.toggle('is-active', matches);
        if (matches) activeLink = link;
      });
      positionIndicator(activeLink);
    }

    function updateOnScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }

      // Determine active section by scroll offset
      const triggerY = scrollTop + window.innerHeight * 0.32;
      let currentId = '';

      for (let i = 0; i < sections.length; i += 1) {
        const sec = sections[i];
        if (sec.offsetTop <= triggerY) {
          currentId = sec.id;
        }
      }

      // Highlight final section when scrolled to bottom
      if (docHeight > 0 && scrollTop >= docHeight - 24 && sections.length > 0) {
        currentId = sections[sections.length - 1].id;
      }

      setActiveSection(currentId);
    }

    let scrollTicking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!scrollTicking) {
          window.requestAnimationFrame(() => {
            updateOnScroll();
            scrollTicking = false;
          });
          scrollTicking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', () => {
      const current = document.querySelector('.primary-nav__link.is-active');
      positionIndicator(current);
    });

    // Smooth anchor navigation with header offset
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        const headerHeight = document.getElementById('siteHeader')?.offsetHeight || 68;
        const top =
          targetId === '#top'
            ? 0
            : targetEl.getBoundingClientRect().top + window.scrollY - headerHeight + 2;

        window.scrollTo({
          top,
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
      });
    });

    updateOnScroll();
  }

  /* ------------------------------------------------------------------------
     3. MOBILE NAVIGATION DRAWER
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const toggleBtn = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileDrawer');
    const closeBtn = document.getElementById('mobileClose');
    const backdrop = document.getElementById('mobileBackdrop');
    const links = document.querySelectorAll('.mobile-drawer__link');

    if (!toggleBtn || !drawer) return;

    function openDrawer() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('is-drawer-open');
      closeBtn?.focus();
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('is-drawer-open');
    }

    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('is-open');
      if (isOpen) closeDrawer();
      else openDrawer();
    });

    closeBtn?.addEventListener('click', closeDrawer);
    backdrop?.addEventListener('click', closeDrawer);

    links.forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
        toggleBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. SCROLL-BASED TEXT & BLOCK REVEALS
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const targets = document.querySelectorAll('.reveal-up');
    if (!targets.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. CUSTOM DESKTOP CURSOR
     ------------------------------------------------------------------------ */
  function initCustomCursor() {
    if (!hasFinePointer || prefersReducedMotion) return;

    const cursor = document.getElementById('customCursor');
    const cursorLabel = document.getElementById('cursorLabel');
    if (!cursor || !cursorLabel) return;

    document.body.classList.add('has-custom-cursor');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    function animate() {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

      if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    }

    document.addEventListener('mousemove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      cursor.classList.add('is-visible');
      if (!rafId) {
        rafId = window.requestAnimationFrame(animate);
      }
    });

    document.addEventListener('mouseleave', () => {
      cursor.classList.remove('is-visible');
    });

    const interactiveSelector = 'a, button, [data-cursor], input, textarea';
    document.addEventListener('mouseover', (event) => {
      const target = event.target.closest(interactiveSelector);
      if (!target) return;
      cursor.classList.add('is-hovering');
      const label = target.getAttribute('data-cursor');
      if (label) {
        cursorLabel.textContent = label;
        cursor.classList.add('has-label');
      }
    });

    document.addEventListener('mouseout', (event) => {
      const target = event.target.closest(interactiveSelector);
      if (!target) return;
      cursor.classList.remove('is-hovering', 'has-label');
      cursorLabel.textContent = '';
    });
  }

  /* ------------------------------------------------------------------------
     6. SUBTLE MOUSE-BASED IMAGE PARALLAX
     ------------------------------------------------------------------------ */
  function initImageParallax() {
    if (!hasFinePointer || prefersReducedMotion) return;

    const frames = document.querySelectorAll('[data-parallax="true"]');
    frames.forEach((frame) => {
      const img = frame.querySelector('img');
      if (!img) return;

      frame.addEventListener('mousemove', (event) => {
        const rect = frame.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        const moveX = (relX * -12).toFixed(2);
        const moveY = (relY * -12).toFixed(2);
        img.style.transform = `scale(1.035) translate3d(${moveX}px, ${moveY}px, 0)`;
      });

      frame.addEventListener('mouseleave', () => {
        img.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. INTERACTIVE TECHNICAL SKILL INDEX
     ------------------------------------------------------------------------ */
  function initCapabilitiesIndex() {
    const categories = Array.from(document.querySelectorAll('.cap-category'));
    const filterChips = Array.from(document.querySelectorAll('.filter-chip'));
    const expandAllBtn = document.getElementById('expandAllCats');
    const collapseAllBtn = document.getElementById('collapseAllCats');
    const skillNodes = Array.from(document.querySelectorAll('.skill-node'));

    const inspectorCat = document.getElementById('inspectorCategory');
    const inspectorCode = document.getElementById('inspectorCode');
    const inspectorTitle = document.getElementById('inspectorTitle');
    const inspectorDesc = document.getElementById('inspectorDesc');

    function setCategoryState(categoryEl, open) {
      categoryEl.classList.toggle('is-open', open);
      const trigger = categoryEl.querySelector('.cap-category__trigger');
      if (trigger) {
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    }

    categories.forEach((cat) => {
      const trigger = cat.querySelector('.cap-category__trigger');
      trigger?.addEventListener('click', () => {
        const currentlyOpen = cat.classList.contains('is-open');
        setCategoryState(cat, !currentlyOpen);
      });
    });

    expandAllBtn?.addEventListener('click', () => {
      categories.forEach((cat) => setCategoryState(cat, true));
    });

    collapseAllBtn?.addEventListener('click', () => {
      categories.forEach((cat) => setCategoryState(cat, false));
    });

    filterChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.getAttribute('data-filter');
        filterChips.forEach((c) => c.classList.toggle('is-active', c === chip));

        categories.forEach((cat) => {
          const catId = cat.getAttribute('data-category');
          const visible = filter === 'all' || catId === filter;
          cat.classList.toggle('is-hidden', !visible);
          if (filter !== 'all' && visible) {
            setCategoryState(cat, true);
          }
        });
      });
    });

    function inspectNode(node) {
      if (!node || !inspectorTitle) return;
      skillNodes.forEach((n) => n.classList.toggle('is-selected', n === node));

      inspectorCat.textContent = node.getAttribute('data-cat') || 'TECHNICAL INDEX';
      inspectorCode.textContent = node.getAttribute('data-code') || 'REF';
      inspectorTitle.textContent = node.getAttribute('data-title') || '';
      inspectorDesc.textContent = node.getAttribute('data-desc') || '';
    }

    skillNodes.forEach((node) => {
      node.addEventListener('mouseenter', () => inspectNode(node));
      node.addEventListener('focus', () => inspectNode(node));
      node.addEventListener('click', () => inspectNode(node));
    });
  }

  /* ------------------------------------------------------------------------
     8. PROJECT & RESEARCH JOURNAL INTERACTIONS
     ------------------------------------------------------------------------ */
  function initProjectTabs() {
    // SafeChat AI Architecture Preview Tabs
    const previewTabs = Array.from(document.querySelectorAll('.preview-tab'));
    const previewPanes = Array.from(document.querySelectorAll('.preview-pane'));

    previewTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-preview');
        previewTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        previewPanes.forEach((pane) => {
          pane.classList.toggle('is-active', pane.getAttribute('data-pane') === target);
        });
      });
    });

    // Research Journal Tabs
    const journalTabs = Array.from(document.querySelectorAll('.research-tab'));
    const journalEntries = Array.from(document.querySelectorAll('.journal-entry'));

    journalTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-journal');
        journalTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        journalEntries.forEach((entry) => {
          entry.classList.toggle('is-active', entry.getAttribute('data-journal-pane') === target);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. CLIPBOARD & CONTACT FORM (MAILTO FALLBACK)
     ------------------------------------------------------------------------ */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        const ok = document.execCommand('copy');
        document.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error('Copy command failed'));
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  function initContactInteractions() {
    const copyBtn = document.getElementById('copyEmailBtn');
    const copyTextEl = document.getElementById('copyEmailText');
    let copyTimer = null;

    copyBtn?.addEventListener('click', () => {
      const email = copyBtn.getAttribute('data-email') || 'donnelson0604@gmail.com';
      copyText(email)
        .then(() => {
          copyBtn.classList.add('is-copied');
          if (copyTextEl) copyTextEl.textContent = 'COPIED ✓';
          window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            if (copyTextEl) copyTextEl.textContent = 'COPY EMAIL';
          }, 2200);
        })
        .catch(() => {
          if (copyTextEl) copyTextEl.textContent = 'SELECT & COPY';
        });
    });

    const form = document.getElementById('contactForm');
    const feedback = document.getElementById('formFeedback');
    const copyDraftBtn = document.getElementById('copyFormDraftBtn');

    function getFormValues() {
      const name = document.getElementById('senderName')?.value.trim() || '';
      const email = document.getElementById('senderEmail')?.value.trim() || '';
      const subject = document.getElementById('messageSubject')?.value.trim() || '';
      const message = document.getElementById('messageBody')?.value.trim() || '';
      return { name, email, subject, message };
    }

    function setFeedback(msg, isError) {
      if (!feedback) return;
      feedback.textContent = msg;
      feedback.classList.toggle('is-error', Boolean(isError));
    }

    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      const { name, email, subject, message } = getFormValues();

      if (!name || !email || !subject || !message) {
        setFeedback('PLEASE COMPLETE ALL FIELDS BEFORE DISPATCHING.', true);
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        setFeedback('PLEASE ENTER A VALID EMAIL ADDRESS.', true);
        return;
      }

      const formattedBody = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailtoUrl = `mailto:donnelson0604@gmail.com?subject=${encodeURIComponent(
        `[SIGNAL / 06] ${subject}`
      )}&body=${encodeURIComponent(formattedBody)}`;

      setFeedback('OPENING YOUR DEFAULT EMAIL CLIENT...', false);
      window.location.href = mailtoUrl;
    });

    copyDraftBtn?.addEventListener('click', () => {
      const { name, email, subject, message } = getFormValues();
      const draft = [
        'To: donnelson0604@gmail.com',
        `Subject: [SIGNAL / 06] ${subject || 'Portfolio Inquiry'}`,
        `From: ${name || 'Visitor'} (${email || 'no-email-provided'})`,
        '',
        message || '(No message entered yet)',
      ].join('\n');

      copyText(draft)
        .then(() => {
          setFeedback('DRAFT COPIED TO CLIPBOARD — READY TO PASTE IN ANY MAIL APP.', false);
        })
        .catch(() => {
          setFeedback('UNABLE TO ACCESS CLIPBOARD. PLEASE USE EMAIL LINK DIRECTLY.', true);
        });
    });
  }

  /* ------------------------------------------------------------------------
     INITIALIZE ALL MODULES
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initIntroCurtain();
    initNavigationAndProgress();
    initMobileDrawer();
    initScrollReveals();
    initCustomCursor();
    initImageParallax();
    initCapabilitiesIndex();
    initProjectTabs();
    initContactInteractions();
  });
})();

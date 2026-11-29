/* ==========================================================================
   Classical Editorial Portfolio — Client Script
   Handles theme toggle, reading progress, scroll reveal, portrait upload,
   contribution graph rendering, email copy, and contact form feedback.
   ========================================================================== */

(function () {
  'use strict';

  var THEME_STORAGE_KEY = 'aryan-portfolio-theme';
  var PHOTO_STORAGE_KEY = 'aryan-portfolio-photo';
  var EMAIL_STORAGE_KEY = 'aryan-portfolio-email';
  var DEFAULT_EMAIL = 'aryan0srivastava24@gmail.com';

  /* ------------------------------------------------------------------------
     1. Reading Progress Bar (2px top indicator)
     ------------------------------------------------------------------------ */
  var progressBar = document.getElementById('reading-progress');

  function updateReadingProgress() {
    if (!progressBar) return;
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = pct.toFixed(2) + '%';
  }

  window.addEventListener('scroll', updateReadingProgress, { passive: true });
  window.addEventListener('resize', updateReadingProgress, { passive: true });
  updateReadingProgress();

  /* ------------------------------------------------------------------------
     2. Classic Mode Toggle (Light Parchment / Dark Ink)
     ------------------------------------------------------------------------ */
  var themeToggle = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (themeToggle) themeToggle.setAttribute('aria-pressed', 'true');
    } else {
      document.documentElement.removeAttribute('data-theme');
      if (themeToggle) themeToggle.setAttribute('aria-pressed', 'false');
    }
  }

  try {
    var storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme === 'dark') {
      applyTheme('dark');
    }
  } catch (e) {}

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var nextTheme = isDark ? 'light' : 'dark';
      applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch (e) {}
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var navToggle = document.getElementById('nav-mobile-toggle');
  var siteNav = document.getElementById('site-nav');

  function closeMobileNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMobileNav();
    });
  }

  /* ------------------------------------------------------------------------
     4. Active Section Highlighting & Subtle Scroll Reveal
     ------------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link[data-section]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

  function setActiveNav(sectionId) {
    navLinks.forEach(function (link) {
      if (link.getAttribute('data-section') === sectionId) {
        link.classList.add('is-active');
      } else {
        link.classList.remove('is-active');
      }
    });
  }

  function updateActiveNavFromScroll() {
    if (!sections.length) return;
    var scrollPos = window.scrollY || document.documentElement.scrollTop;
    var atBottom = window.innerHeight + scrollPos >= document.documentElement.scrollHeight - 10;

    if (atBottom) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    var threshold = scrollPos + window.innerHeight * 0.34;
    var currentId = sections[0].id;

    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= threshold) {
        currentId = sections[i].id;
      }
    }
    setActiveNav(currentId);
  }

  window.addEventListener('scroll', updateActiveNavFromScroll, { passive: true });
  window.addEventListener('resize', updateActiveNavFromScroll, { passive: true });
  updateActiveNavFromScroll();

  if ('IntersectionObserver' in window) {
    var revealEls = document.querySelectorAll('.reveal');
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ------------------------------------------------------------------------
     5. Portrait Frame: Fallback Monogram + Upload to localStorage
     ------------------------------------------------------------------------ */
  var portraitInner = document.querySelector('.portrait-inner');
  var portraitImg = document.getElementById('portrait-img');
  var photoUpload = document.getElementById('photo-upload');
  var photoResetBtn = document.getElementById('photo-reset-btn');
  var defaultPortraitSrc = './profile.jpg';

  function showFallback() {
    if (portraitInner) portraitInner.classList.add('is-fallback');
  }

  function hideFallback() {
    if (portraitInner) portraitInner.classList.remove('is-fallback');
  }

  if (portraitImg) {
    portraitImg.addEventListener('load', function () {
      if (portraitImg.naturalWidth > 0) {
        hideFallback();
      } else {
        showFallback();
      }
    });

    portraitImg.addEventListener('error', function () {
      showFallback();
    });

    // Check saved custom portrait in localStorage
    try {
      var savedPhoto = localStorage.getItem(PHOTO_STORAGE_KEY);
      if (savedPhoto) {
        portraitImg.src = savedPhoto;
        if (photoResetBtn) photoResetBtn.hidden = false;
      } else if (portraitImg.complete && portraitImg.naturalWidth === 0) {
        showFallback();
      }
    } catch (e) {}
  }

  function downscaleAndSaveImage(dataUrl) {
    var img = new Image();
    img.onload = function () {
      var maxDim = 900;
      var width = img.width;
      var height = img.height;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      var canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      var compressed = canvas.toDataURL('image/jpeg', 0.86);
      portraitImg.src = compressed;
      hideFallback();
      if (photoResetBtn) photoResetBtn.hidden = false;

      try {
        localStorage.setItem(PHOTO_STORAGE_KEY, compressed);
      } catch (err) {
        // Storage quota exceeded: keep image active in current session
      }
    };
    img.src = dataUrl;
  }

  if (photoUpload && portraitImg) {
    photoUpload.addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;

      var reader = new FileReader();
      reader.onload = function (loadEvent) {
        if (loadEvent.target && typeof loadEvent.target.result === 'string') {
          downscaleAndSaveImage(loadEvent.target.result);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  if (photoResetBtn && portraitImg) {
    photoResetBtn.addEventListener('click', function () {
      try {
        localStorage.removeItem(PHOTO_STORAGE_KEY);
      } catch (e) {}
      photoResetBtn.hidden = true;
      if (photoUpload) photoUpload.value = '';
      portraitImg.src = defaultPortraitSrc;
    });
  }

  /* ------------------------------------------------------------------------
     6. Real GitHub Contribution Calendar (aryan0srivastava24-star, 26 Weeks)
     ------------------------------------------------------------------------ */
  var graphGrid = document.getElementById('oss-graph-grid');

  if (graphGrid) {
    // Verified 26-week contribution calendar from GitHub (2026-06-07 .. 2026-11-29)
    var githubCalendarWeeks = [
      [['2026-06-07', 0, 0], ['2026-06-08', 0, 0], ['2026-06-09', 0, 0], ['2026-06-10', 0, 0], ['2026-06-11', 0, 0], ['2026-06-12', 0, 0], ['2026-06-13', 0, 0]],
      [['2026-06-14', 0, 0], ['2026-06-15', 0, 0], ['2026-06-16', 0, 0], ['2026-06-17', 0, 0], ['2026-06-18', 0, 0], ['2026-06-19', 0, 0], ['2026-06-20', 0, 0]],
      [['2026-06-21', 0, 0], ['2026-06-22', 0, 0], ['2026-06-23', 0, 0], ['2026-06-24', 0, 0], ['2026-06-25', 0, 0], ['2026-06-26', 0, 0], ['2026-06-27', 0, 0]],
      [['2026-06-28', 0, 0], ['2026-06-29', 0, 0], ['2026-06-30', 0, 0], ['2026-07-01', 0, 0], ['2026-07-02', 0, 0], ['2026-07-03', 0, 0], ['2026-07-04', 0, 0]],
      [['2026-07-05', 0, 0], ['2026-07-06', 0, 0], ['2026-07-07', 0, 0], ['2026-07-08', 0, 0], ['2026-07-09', 0, 0], ['2026-07-10', 0, 0], ['2026-07-11', 0, 0]],
      [['2026-07-12', 0, 0], ['2026-07-13', 0, 0], ['2026-07-14', 0, 0], ['2026-07-15', 0, 0], ['2026-07-16', 0, 0], ['2026-07-17', 0, 0], ['2026-07-18', 0, 0]],
      [['2026-07-19', 0, 0], ['2026-07-20', 0, 0], ['2026-07-21', 0, 0], ['2026-07-22', 0, 0], ['2026-07-23', 0, 0], ['2026-07-24', 0, 0], ['2026-07-25', 0, 0]],
      [['2026-07-26', 0, 0], ['2026-07-27', 0, 0], ['2026-07-28', 0, 0], ['2026-07-29', 0, 0], ['2026-07-30', 0, 0], ['2026-07-31', 0, 0], ['2026-08-01', 0, 0]],
      [['2026-08-02', 0, 0], ['2026-08-03', 0, 0], ['2026-08-04', 0, 0], ['2026-08-05', 0, 0], ['2026-08-06', 0, 0], ['2026-08-07', 0, 0], ['2026-08-08', 0, 0]],
      [['2026-08-09', 0, 0], ['2026-08-10', 0, 0], ['2026-08-11', 0, 0], ['2026-08-12', 0, 0], ['2026-08-13', 0, 0], ['2026-08-14', 0, 0], ['2026-08-15', 0, 0]],
      [['2026-08-16', 0, 0], ['2026-08-17', 0, 0], ['2026-08-18', 0, 0], ['2026-08-19', 0, 0], ['2026-08-20', 0, 0], ['2026-08-21', 1, 4], ['2026-08-22', 0, 0]],
      [['2026-08-23', 0, 0], ['2026-08-24', 0, 0], ['2026-08-25', 0, 0], ['2026-08-26', 0, 0], ['2026-08-27', 0, 0], ['2026-08-28', 0, 0], ['2026-08-29', 0, 0]],
      [['2026-08-30', 0, 0], ['2026-08-31', 0, 0], ['2026-09-01', 0, 0], ['2026-09-02', 0, 0], ['2026-09-03', 0, 0], ['2026-09-04', 0, 0], ['2026-09-05', 0, 0]],
      [['2026-09-06', 0, 0], ['2026-09-07', 0, 0], ['2026-09-08', 0, 0], ['2026-09-09', 0, 0], ['2026-09-10', 0, 0], ['2026-09-11', 0, 0], ['2026-09-12', 0, 0]],
      [['2026-09-13', 0, 0], ['2026-09-14', 0, 0], ['2026-09-15', 0, 0], ['2026-09-16', 0, 0], ['2026-09-17', 0, 0], ['2026-09-18', 0, 0], ['2026-09-19', 0, 0]],
      [['2026-09-20', 0, 0], ['2026-09-21', 0, 0], ['2026-09-22', 0, 0], ['2026-09-23', 0, 0], ['2026-09-24', 0, 0], ['2026-09-25', 0, 0], ['2026-09-26', 0, 0]],
      [['2026-09-27', 0, 0], ['2026-09-28', 1, 4], ['2026-09-29', 0, 0], ['2026-09-30', 0, 0], ['2026-10-01', 0, 0], ['2026-10-02', 0, 0], ['2026-10-03', 0, 0]],
      [['2026-10-04', 0, 0], ['2026-10-05', 0, 0], ['2026-10-06', 0, 0], ['2026-10-07', 0, 0], ['2026-10-08', 0, 0], ['2026-10-09', 0, 0], ['2026-10-10', 0, 0]],
      [['2026-10-11', 0, 0], ['2026-10-12', 0, 0], ['2026-10-13', 0, 0], ['2026-10-14', 0, 0], ['2026-10-15', 0, 0], ['2026-10-16', 0, 0], ['2026-10-17', 0, 0]],
      [['2026-10-18', 0, 0], ['2026-10-19', 0, 0], ['2026-10-20', 0, 0], ['2026-10-21', 0, 0], ['2026-10-22', 0, 0], ['2026-10-23', 0, 0], ['2026-10-24', 0, 0]],
      [['2026-10-25', 0, 0], ['2026-10-26', 0, 0], ['2026-10-27', 0, 0], ['2026-10-28', 0, 0], ['2026-10-29', 0, 0], ['2026-10-30', 0, 0], ['2026-10-31', 0, 0]],
      [['2026-11-01', 0, 0], ['2026-11-02', 0, 0], ['2026-11-03', 0, 0], ['2026-11-04', 0, 0], ['2026-11-05', 0, 0], ['2026-11-06', 0, 0], ['2026-11-07', 0, 0]],
      [['2026-11-08', 0, 0], ['2026-11-09', 0, 0], ['2026-11-10', 0, 0], ['2026-11-11', 0, 0], ['2026-11-12', 0, 0], ['2026-11-13', 0, 0], ['2026-11-14', 0, 0]],
      [['2026-11-15', 0, 0], ['2026-11-16', 0, 0], ['2026-11-17', 0, 0], ['2026-11-18', 11, 4], ['2026-11-19', 0, 0], ['2026-11-20', 0, 0], ['2026-11-21', 0, 0]],
      [['2026-11-22', 0, 0], ['2026-11-23', 0, 0], ['2026-11-24', 0, 0], ['2026-11-25', 0, 0], ['2026-11-26', 0, 0], ['2026-11-27', 0, 0], ['2026-11-28', 0, 0]],
      [['2026-11-29', 0, 0]]
    ];

    var frag = document.createDocumentFragment();

    githubCalendarWeeks.forEach(function (week) {
      var weekCol = document.createElement('div');
      weekCol.className = 'graph-week';

      week.forEach(function (entry) {
        var dateStr = entry[0];
        var count = entry[1];
        var level = entry[2];
        var cell = document.createElement('span');
        cell.className = 'graph-day level-' + level;
        cell.title = dateStr + ': ' + count + (count === 1 ? ' contribution' : ' contributions');
        weekCol.appendChild(cell);
      });

      frag.appendChild(weekCol);
    });

    graphGrid.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     7. Contact Email: Copy + Inline Editable Email (localStorage)
     ------------------------------------------------------------------------ */
  var copyEmailBtn = document.getElementById('copy-email-btn');
  var emailLink = document.getElementById('email-address');
  var confirmDirectEmail = document.getElementById('confirm-direct-email');
  var editEmailBtn = document.getElementById('edit-email-btn');
  var emailEditor = document.getElementById('email-editor');
  var emailEditInput = document.getElementById('email-edit-input');
  var saveEmailBtn = document.getElementById('save-email-btn');
  var cancelEmailBtn = document.getElementById('cancel-email-btn');
  var resetEmailBtn = document.getElementById('reset-email-btn');
  var emailEditError = document.getElementById('email-edit-error');

  function applyEmailAddress(email) {
    if (emailLink) {
      emailLink.textContent = email;
      emailLink.setAttribute('href', 'mailto:' + email);
    }
    if (confirmDirectEmail) {
      confirmDirectEmail.textContent = email;
      confirmDirectEmail.setAttribute('href', 'mailto:' + email);
    }
    if (resetEmailBtn) {
      resetEmailBtn.hidden = email === DEFAULT_EMAIL;
    }
  }

  try {
    var savedEmail = localStorage.getItem(EMAIL_STORAGE_KEY);
    if (savedEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(savedEmail)) {
      applyEmailAddress(savedEmail);
    }
  } catch (e) {}

  function closeEmailEditor() {
    if (emailEditor) emailEditor.hidden = true;
    if (editEmailBtn) editEmailBtn.setAttribute('aria-expanded', 'false');
    if (emailEditError) emailEditError.hidden = true;
  }

  if (editEmailBtn && emailEditor && emailEditInput && emailLink) {
    editEmailBtn.addEventListener('click', function () {
      var willOpen = emailEditor.hidden;
      emailEditor.hidden = !willOpen;
      editEmailBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        emailEditInput.value = emailLink.textContent.trim();
        if (emailEditError) emailEditError.hidden = true;
        emailEditInput.focus();
      }
    });
  }

  function saveEditedEmail() {
    if (!emailEditInput) return;
    var nextEmail = emailEditInput.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      if (emailEditError) {
        emailEditError.textContent = 'Enter a valid email address (for example: name@domain.com).';
        emailEditError.hidden = false;
      }
      return;
    }

    applyEmailAddress(nextEmail);
    try {
      if (nextEmail === DEFAULT_EMAIL) {
        localStorage.removeItem(EMAIL_STORAGE_KEY);
      } else {
        localStorage.setItem(EMAIL_STORAGE_KEY, nextEmail);
      }
    } catch (e) {}
    closeEmailEditor();
  }

  if (saveEmailBtn) {
    saveEmailBtn.addEventListener('click', saveEditedEmail);
  }

  if (emailEditInput) {
    emailEditInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        saveEditedEmail();
      } else if (e.key === 'Escape') {
        closeEmailEditor();
      }
    });
  }

  if (cancelEmailBtn) {
    cancelEmailBtn.addEventListener('click', closeEmailEditor);
  }

  if (resetEmailBtn) {
    resetEmailBtn.addEventListener('click', function () {
      try {
        localStorage.removeItem(EMAIL_STORAGE_KEY);
      } catch (e) {}
      applyEmailAddress(DEFAULT_EMAIL);
      closeEmailEditor();
    });
  }

  if (copyEmailBtn && emailLink) {
    copyEmailBtn.addEventListener('click', function () {
      var emailText = emailLink.textContent.trim();

      function showCopiedState() {
        copyEmailBtn.textContent = 'Copied';
        copyEmailBtn.classList.add('is-copied');
        window.setTimeout(function () {
          copyEmailBtn.textContent = 'Copy Email';
          copyEmailBtn.classList.remove('is-copied');
        }, 2000);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(emailText).then(showCopiedState).catch(function () {
          fallbackCopy(emailText, showCopiedState);
        });
      } else {
        fallbackCopy(emailText, showCopiedState);
      }
    });
  }

  function fallbackCopy(text, onSuccess) {
    var temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (e) {}
    document.body.removeChild(temp);
  }

  /* ------------------------------------------------------------------------
     8. Minimalist Editorial Contact Form
     ------------------------------------------------------------------------ */
  var contactForm = document.getElementById('contact-form');
  var formError = document.getElementById('form-error');
  var formConfirmation = document.getElementById('form-confirmation');
  var confirmSender = document.getElementById('confirm-sender');
  var resetFormBtn = document.getElementById('reset-form-btn');

  if (contactForm && formConfirmation) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var nameInput = document.getElementById('contact-name');
      var emailInput = document.getElementById('contact-email');
      var msgInput = document.getElementById('contact-message');

      var nameVal = nameInput ? nameInput.value.trim() : '';
      var emailVal = emailInput ? emailInput.value.trim() : '';
      var msgVal = msgInput ? msgInput.value.trim() : '';

      var emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      if (!nameVal || !emailValid || !msgVal) {
        if (formError) {
          formError.textContent = 'Please provide your name, a valid email address, and a brief message.';
          formError.hidden = false;
        }
        return;
      }

      if (formError) formError.hidden = true;
      if (confirmSender) confirmSender.textContent = nameVal;

      contactForm.hidden = true;
      formConfirmation.hidden = false;
    });
  }

  if (resetFormBtn && contactForm && formConfirmation) {
    resetFormBtn.addEventListener('click', function () {
      contactForm.reset();
      formConfirmation.hidden = true;
      contactForm.hidden = false;
    });
  }
})();

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || '');

  // Update shortcut hints for macOS vs Windows/Linux and keep footer year current
  var shortcutText = isMac ? '⌘ K' : 'Ctrl K';
  var cmdKbd = document.getElementById('cmd-kbd');
  var footerKbd = document.getElementById('footer-kbd');
  var yearEl = document.getElementById('year');

  if (cmdKbd) cmdKbd.textContent = shortcutText;
  if (footerKbd) footerKbd.textContent = shortcutText;
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // =========================================================================
  // Toast Helper
  // =========================================================================
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  // =========================================================================
  // Copy to Clipboard Helper
  // =========================================================================
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  // =========================================================================
  // Scroll Progress, Back-to-Top, Active Nav & Reveal Animations
  // =========================================================================
  var progressBar = document.getElementById('bar');
  var backToTopButton = document.getElementById('top');

  function updateScrollControls() {
    var page = document.documentElement;
    var scrollableHeight = page.scrollHeight - page.clientHeight;
    var scrollProgress = scrollableHeight > 0 ? (page.scrollTop / scrollableHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = scrollProgress + '%';
    }
    if (backToTopButton) {
      backToTopButton.classList.toggle('show', page.scrollTop > 520);
    }
  }

  window.addEventListener('scroll', updateScrollControls, { passive: true });
  updateScrollControls();

  if (backToTopButton) {
    backToTopButton.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Active navigation highlighting
  var navLinksMap = {};
  document.querySelectorAll('#primary-nav a').forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    navLinksMap[id] = link;
  });

  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          Object.keys(navLinksMap).forEach(function (id) {
            navLinksMap[id].classList.remove('active');
          });
          if (navLinksMap[entry.target.id]) {
            navLinksMap[entry.target.id].classList.add('active');
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    Object.keys(navLinksMap).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });

    // Reveal animations
    var revealEls = document.querySelectorAll('.reveal');
    if (prefersReducedMotion) {
      revealEls.forEach(function (el) {
        el.classList.add('in-view');
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      revealEls.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('in-view');
    });
  }

  // =========================================================================
  // Mobile Navigation Drawer
  // =========================================================================
  var menuToggle = document.getElementById('menu-toggle');
  var primaryNav = document.getElementById('primary-nav');

  if (menuToggle && primaryNav) {
    function closeMobileNav() {
      menuToggle.setAttribute('aria-expanded', 'false');
      primaryNav.classList.remove('open');
    }

    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      primaryNav.classList.toggle('open', !expanded);
    });

    primaryNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('click', function (e) {
      if (
        primaryNav.classList.contains('open') &&
        !primaryNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMobileNav();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && primaryNav.classList.contains('open')) {
        closeMobileNav();
      }
    });
  }

  // =========================================================================
  // Theme Switcher
  // =========================================================================
  var themeButton = document.getElementById('theme');

  function isDarkActive() {
    var selected = document.documentElement.getAttribute('data-theme');
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return selected === 'dark' || (!selected && systemDark);
  }

  function updateThemeButton() {
    if (!themeButton) return;
    var dark = isDarkActive();
    var iconSpan = themeButton.querySelector('.theme-icon');
    var labelSpan = themeButton.querySelector('.theme-label');

    if (iconSpan) {
      iconSpan.textContent = dark ? '☀' : '☾';
    }
    if (labelSpan) {
      labelSpan.textContent = dark ? 'Light' : 'Dark';
    }
    themeButton.setAttribute(
      'aria-label',
      dark ? 'Switch to light theme' : 'Switch to dark theme'
    );
  }

  function toggleTheme() {
    var next = isDarkActive() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
    updateThemeButton();
    showToast('Switched to ' + next + ' mode');
  }

  if (themeButton) {
    updateThemeButton();
    themeButton.addEventListener('click', toggleTheme);
  }

  // =========================================================================
  // Hero Role Cycler
  // =========================================================================
  var roleCycleEl = document.getElementById('role-cycle');
  if (roleCycleEl && !prefersReducedMotion) {
    var roles = (roleCycleEl.getAttribute('data-roles') || 'software engineer')
      .split(',')
      .map(function (r) { return r.trim(); });
    var roleIndex = 0;

    setInterval(function () {
      roleIndex = (roleIndex + 1) % roles.length;
      var target = roles[roleIndex];
      var charIndex = 0;
      roleCycleEl.textContent = '\u00a0';

      function typeChar() {
        charIndex += 1;
        roleCycleEl.textContent = target.slice(0, charIndex);
        if (charIndex < target.length) {
          setTimeout(typeChar, 55);
        }
      }
      typeChar();
    }, 3600);
  }

  // =========================================================================
  // Project Data & Case Study Modal + Interactive Mini-Demos
  // =========================================================================
  var PROJECTS = {
    pathbridge: {
      title: 'PathBridge AI',
      tag: 'Student opportunity platform · Hackathon project',
      stack: ['HTML', 'CSS', 'JavaScript', 'Node.js'],
      goal: 'Help students discover internships, hackathons, and learning opportunities tailored to their interests instead of sifting through scattered links.',
      learned: 'Built a web front end wired to a Node.js server—giving me hands-on experience with client-server communication, request handling, and structuring API responses.',
      demoTitle: 'Interactive API Matcher Simulation',
      demoDescription: 'Select an interest tag below to preview how the front end requests matched opportunities from the Node.js route:',
      renderDemo: function (container) {
        var controls = document.createElement('div');
        controls.className = 'demo-controls';

        var output = document.createElement('pre');
        output.className = 'demo-output';
        output.textContent = '// Pick an interest to simulate GET /api/opportunities?focus=...';

        var routes = {
          'Web Dev': {
            endpoint: 'GET /api/opportunities?focus=web-dev',
            status: '200 OK',
            matches: [
              { title: 'Frontend UI Hackathon', mode: 'Online', level: 'Beginner-friendly' },
              { title: 'Open Source Docs Sprint', mode: 'Remote', level: 'First-year friendly' }
            ]
          },
          'Backend': {
            endpoint: 'GET /api/opportunities?focus=backend',
            status: '200 OK',
            matches: [
              { title: 'Node.js API Workshop', mode: 'Pune / Hybrid', level: 'Intermediate' },
              { title: 'Student Dev Server Challenge', mode: 'Online', level: 'Beginner+' }
            ]
          },
          'Cybersecurity': {
            endpoint: 'GET /api/opportunities?focus=security',
            status: '200 OK',
            matches: [
              { title: 'Campus CTF Starter League', mode: 'Online', level: 'Beginner-friendly' }
            ]
          }
        };

        Object.keys(routes).forEach(function (label) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn small-btn';
          btn.textContent = label;
          btn.addEventListener('click', function () {
            output.textContent = JSON.stringify(routes[label], null, 2);
          });
          controls.appendChild(btn);
        });

        container.appendChild(controls);
        container.appendChild(output);
      }
    },
    beanbloom: {
      title: 'Bean & Bloom',
      tag: 'Multi-page coffee shop website',
      stack: ['HTML', 'CSS'],
      goal: 'Design and structure a cohesive multi-page brand site for a coffee shop—covering discovery, menu browsing, table reservations, contact, and account login.',
      learned: 'Practiced keeping shared navigation, typography, colour tokens, and spacing consistent across multiple linked HTML pages using pure CSS.',
      demoTitle: 'Interactive Page Flow Preview',
      demoDescription: 'Switch between the linked site pages to inspect the layout structure:',
      renderDemo: function (container) {
        var controls = document.createElement('div');
        controls.className = 'demo-controls';

        var output = document.createElement('div');
        output.className = 'demo-output';

        var pages = {
          'Menu Page': '☕ Signature Brews: Espresso (₹120) · Cold Brew (₹160) · Pour Over (₹180)\n🥐 Bakery: Butter Croissant · Almond Tart',
          'Table Booking': '📅 Reserve a Table: Select Date → Party Size (1–6) → Morning / Evening Slot → Instant Confirmation State',
          'Contact Page': '📍 Cafe Hours: 8:00 AM – 10:00 PM · Address & Inquiry Form Layout',
          'Login Page': '🔐 Member Portal: Email & Password fields styled with the same Bean & Bloom visual theme'
        };

        function setView(name) {
          output.textContent = '[' + name + ']\n' + pages[name];
        }

        Object.keys(pages).forEach(function (name, idx) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn small-btn';
          btn.textContent = name;
          btn.addEventListener('click', function () {
            setView(name);
          });
          controls.appendChild(btn);
          if (idx === 0) setView(name);
        });

        container.appendChild(controls);
        container.appendChild(output);
      }
    },
    firewall: {
      title: 'Human Firewall',
      tag: 'Cybersecurity awareness browser game',
      stack: ['HTML', 'CSS', 'JavaScript'],
      goal: 'Turn dry cybersecurity rules into active decision-making so players learn to recognize phishing links, social engineering, and risky habits.',
      learned: 'Built game state transitions, score/feedback logic, and scenario branching directly in JavaScript and DOM manipulation.',
      demoTitle: 'Playable Mini-Round: Spot the Threat',
      demoDescription: 'You receive an email: "URGENT: Your college portal expires in 2 hours. Verify at http://campus-login-check.net". What do you do?',
      renderDemo: function (container) {
        var controls = document.createElement('div');
        controls.className = 'demo-controls';

        var output = document.createElement('div');
        output.className = 'demo-output';
        output.textContent = 'Choose an action above to test your defense instinct.';

        var choices = [
          {
            label: 'Click link & sign in fast',
            result: '⚠ COMPROMISED: Urgency + a lookalike external domain (.net instead of official campus domain) are classic phishing red flags.'
          },
          {
            label: 'Inspect domain & open official portal manually',
            result: '🛡 BLOCKED THREAT (+100 pts): Always verify sender domains and navigate via official bookmarks rather than urgent email links.'
          },
          {
            label: 'Reply asking if it is real',
            result: '⚠ RISKY: Replying confirms your address is active and invites follow-up social engineering.'
          }
        ];

        choices.forEach(function (choice) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'btn small-btn';
          btn.textContent = choice.label;
          btn.addEventListener('click', function () {
            output.textContent = choice.result;
          });
          controls.appendChild(btn);
        });

        container.appendChild(controls);
        container.appendChild(output);
      }
    }
  };

  var projectModal = document.getElementById('project-modal');
  var modalTitle = document.getElementById('modal-title');
  var modalTag = document.getElementById('modal-tag');
  var modalBody = document.getElementById('modal-body');
  var modalClose = document.getElementById('modal-close');

  function openProjectModal(projectKey) {
    var data = PROJECTS[projectKey];
    if (!data || !projectModal) return;

    modalTag.textContent = data.tag;
    modalTitle.textContent = data.title;
    modalBody.innerHTML = '';

    var grid = document.createElement('div');
    grid.className = 'modal-grid';

    var goalPanel = document.createElement('div');
    goalPanel.className = 'modal-panel';
    goalPanel.innerHTML = '<h3>Goal &amp; Purpose</h3>';
    var goalP = document.createElement('p');
    goalP.textContent = data.goal;
    goalPanel.appendChild(goalP);

    var learnedPanel = document.createElement('div');
    learnedPanel.className = 'modal-panel';
    learnedPanel.innerHTML = '<h3>Engineering Takeaway</h3>';
    var learnedP = document.createElement('p');
    learnedP.textContent = data.learned;
    learnedPanel.appendChild(learnedP);

    grid.appendChild(goalPanel);
    grid.appendChild(learnedPanel);
    modalBody.appendChild(grid);

    var stackList = document.createElement('ul');
    stackList.className = 'chips';
    data.stack.forEach(function (tech) {
      var li = document.createElement('li');
      li.textContent = tech;
      stackList.appendChild(li);
    });
    modalBody.appendChild(stackList);

    var demoBox = document.createElement('div');
    demoBox.className = 'demo-box';
    var demoHeading = document.createElement('h3');
    demoHeading.textContent = data.demoTitle;
    var demoDesc = document.createElement('p');
    demoDesc.className = 'muted';
    demoDesc.textContent = data.demoDescription;
    demoBox.appendChild(demoHeading);
    demoBox.appendChild(demoDesc);
    data.renderDemo(demoBox);
    modalBody.appendChild(demoBox);

    if (typeof projectModal.showModal === 'function') {
      projectModal.showModal();
    } else {
      projectModal.setAttribute('open', '');
    }
  }

  function closeProjectModal() {
    if (!projectModal) return;
    if (typeof projectModal.close === 'function') {
      projectModal.close();
    } else {
      projectModal.removeAttribute('open');
    }
  }

  if (modalClose) {
    modalClose.addEventListener('click', closeProjectModal);
  }
  if (projectModal) {
    projectModal.addEventListener('click', function (e) {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  document.querySelectorAll('.card[data-project]').forEach(function (card) {
    card.addEventListener('click', function () {
      openProjectModal(card.getAttribute('data-project'));
    });
  });

  // =========================================================================
  // Project Technology Filter Tabs
  // =========================================================================
  var filterButtons = document.querySelectorAll('.filter-btn');
  var projectCards = document.querySelectorAll('#project-grid .card');

  function setProjectFilter(filter) {
    filterButtons.forEach(function (b) {
      var active = b.getAttribute('data-filter') === filter;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });

    projectCards.forEach(function (card) {
      var techs = (card.getAttribute('data-tech') || '').split(',');
      var matches = filter === 'all' || techs.indexOf(filter) !== -1;
      card.classList.toggle('is-hidden', !matches);
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (activeSkill) applySkillHighlight(null);
      setProjectFilter(btn.getAttribute('data-filter'));
    });
  });

  // =========================================================================
  // Interactive Skills Cross-Referencer
  // =========================================================================
  var SKILL_NOTES = {
    'HTML': 'Used across all 3 projects (PathBridge AI, Bean & Bloom, Human Firewall) for semantic structure and accessible landmarks.',
    'CSS': 'Used across all 3 projects for responsive Grid/Flexbox layouts, custom themes, and consistent component styling.',
    'JavaScript': 'Used in PathBridge AI and Human Firewall for DOM state, interactive gameplay, and client-server communication.',
    'Node.js': 'Powers the backend server in PathBridge AI—handling requests and serving student opportunity data.',
    'Servers & APIs': 'Currently exploring HTTP routing, REST endpoints, and full-stack data flow following PathBridge AI.',
    'Git': 'Used daily to track commits, branch features, and keep project history clean.',
    'GitHub': 'Used to host repositories and share builds publicly at github.com/AaquibShaikh22.'
  };

  var skillButtons = document.querySelectorAll('.chip-btn');
  var skillBanner = document.getElementById('skill-detail-banner');
  var clearSkillBtn = document.getElementById('clear-skill-filter');
  var activeSkill = null;

  function applySkillHighlight(skill) {
    activeSkill = (!skill || activeSkill === skill) ? null : skill;

    skillButtons.forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-skill') === activeSkill);
    });

    if (!activeSkill) {
      if (skillBanner) skillBanner.hidden = true;
      if (clearSkillBtn) clearSkillBtn.hidden = true;
      projectCards.forEach(function (card) {
        card.classList.remove('is-dimmed', 'is-highlighted');
      });
      return;
    }

    // Ensure all project cards are visible when highlighting by skill
    setProjectFilter('all');

    if (skillBanner) {
      skillBanner.innerHTML = '';
      var noteSpan = document.createElement('span');
      noteSpan.textContent = activeSkill + ': ' + (SKILL_NOTES[activeSkill] || '');
      var jumpLink = document.createElement('a');
      jumpLink.href = '#projects';
      jumpLink.className = 'btn small-btn';
      jumpLink.textContent = 'View matching projects ↓';
      skillBanner.appendChild(noteSpan);
      skillBanner.appendChild(jumpLink);
      skillBanner.hidden = false;
    }
    if (clearSkillBtn) clearSkillBtn.hidden = false;

    projectCards.forEach(function (card) {
      var techs = (card.getAttribute('data-tech') || '').split(',');
      var used = techs.indexOf(activeSkill) !== -1;

      if (activeSkill === 'Servers & APIs') {
        used = techs.indexOf('Node.js') !== -1;
      } else if (activeSkill === 'Git' || activeSkill === 'GitHub') {
        used = true;
      }

      card.classList.toggle('is-highlighted', used);
      card.classList.toggle('is-dimmed', !used);
    });
  }

  skillButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySkillHighlight(btn.getAttribute('data-skill'));
    });
  });

  if (clearSkillBtn) {
    clearSkillBtn.addEventListener('click', function () {
      applySkillHighlight(activeSkill);
    });
  }

  // =========================================================================
  // Interactive Portfolio Terminal
  // =========================================================================
  var termOutput = document.getElementById('terminal-output');
  var termForm = document.getElementById('terminal-form');
  var termInput = document.getElementById('terminal-input');
  var termClear = document.getElementById('term-clear');
  var cmdHistory = [];
  var historyIdx = -1;

  function appendTermLine(text, className) {
    if (!termOutput) return;
    var div = document.createElement('div');
    div.className = 'term-line' + (className ? ' ' + className : '');
    div.textContent = text;
    termOutput.appendChild(div);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  function runTerminalCommand(raw) {
    var cmd = raw.trim();
    if (!cmd) return;

    cmdHistory.unshift(cmd);
    historyIdx = -1;
    appendTermLine('aaquib@portfolio:~$ ' + cmd, 'term-cmd-echo');

    var lower = cmd.toLowerCase();
    var parts = lower.split(/\s+/);
    var base = parts[0];
    var PROJECT_ALIASES = {
      pathbridge: 'pathbridge',
      beanbloom: 'beanbloom',
      bean: 'beanbloom',
      firewall: 'firewall',
      human: 'firewall'
    };
    var target;

    switch (base) {
      case 'help':
        appendTermLine(
          'Available commands:\n' +
          '  whoami      - Short bio & current focus\n' +
          '  about       - Education & how I build\n' +
          '  projects    - List built projects (use "open <name>" to inspect)\n' +
          '  skills      - Front end, back end & workflow stack\n' +
          '  education   - University & degree details\n' +
          '  contact     - GitHub & LinkedIn links\n' +
          '  theme       - Toggle light / dark theme\n' +
          '  clear       - Clear terminal output',
          'term-accent'
        );
        break;
      case 'whoami':
        appendTermLine('Aaquib Shaikh — First-year BCA student in Pune, India. Learning full-stack web engineering by shipping real projects.', 'term-success');
        break;
      case 'about':
        appendTermLine('First-year BCA student at Allana College (SOCMACS), Dr. P. A. Inamdar University, Pune. Focused on semantic HTML, responsive CSS, vanilla JS, and learning Node.js APIs.');
        break;
      case 'projects':
        appendTermLine(
          '1. PathBridge AI   [HTML, CSS, JS, Node.js] — Student opportunity platform (Hackathon)\n' +
          '2. Bean & Bloom    [HTML, CSS]              — Multi-page coffee shop website\n' +
          '3. Human Firewall  [HTML, CSS, JS]          — Cybersecurity awareness game\n' +
          'Tip: type "open pathbridge", "open beanbloom", or "open firewall" to launch its case study.'
        );
        break;
      case 'open':
        target = PROJECT_ALIASES[parts[1]];
        if (target && PROJECTS[target]) {
          appendTermLine('Opening ' + PROJECTS[target].title + ' case study...', 'term-success');
          openProjectModal(target);
        } else {
          appendTermLine('Usage: open pathbridge | open beanbloom | open firewall');
        }
        break;
      case 'skills':
        appendTermLine(
          'Front end : HTML, CSS, JavaScript, DOM\n' +
          'Back end  : Node.js, Servers & APIs (currently learning)\n' +
          'Workflow  : Git, GitHub'
        );
        break;
      case 'education':
        appendTermLine('Bachelor of Computer Applications (Year 1) — Allana College (SOCMACS), Dr. P. A. Inamdar University, Pune.');
        break;
      case 'contact':
        appendTermLine(
          'GitHub   : https://github.com/AaquibShaikh22\n' +
          'LinkedIn : https://www.linkedin.com/in/AaquibShaikh22\n' +
          'Location : Pune, India',
          'term-accent'
        );
        break;
      case 'theme':
        toggleTheme();
        appendTermLine('Theme toggled.', 'term-success');
        break;
      case 'clear':
        if (termOutput) termOutput.innerHTML = '';
        break;
      default:
        appendTermLine('Command not found: "' + cmd + '". Type "help" for available commands.');
    }
  }

  if (termForm && termInput) {
    termForm.addEventListener('submit', function (e) {
      e.preventDefault();
      runTerminalCommand(termInput.value);
      termInput.value = '';
    });

    termInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
        e.preventDefault();
        historyIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
        termInput.value = cmdHistory[historyIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        historyIdx -= 1;
        termInput.value = historyIdx >= 0 ? cmdHistory[historyIdx] : '';
      }
    });
  }

  if (termClear) {
    termClear.addEventListener('click', function () {
      if (termOutput) termOutput.innerHTML = '';
      if (termInput) termInput.focus();
    });
  }

  document.querySelectorAll('.quick-cmd').forEach(function (btn) {
    btn.addEventListener('click', function () {
      runTerminalCommand(btn.getAttribute('data-cmd'));
    });
  });

  var jumpTerminalBtn = document.getElementById('open-terminal-jump');
  if (jumpTerminalBtn) {
    jumpTerminalBtn.addEventListener('click', function () {
      var termSection = document.getElementById('terminal');
      if (termSection) {
        termSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      setTimeout(function () {
        if (termInput) termInput.focus();
      }, 350);
    });
  }

  // =========================================================================
  // Command Palette (Ctrl+K / Cmd+K)
  // =========================================================================
  var cmdDialog = document.getElementById('cmd-modal');
  var cmdTrigger = document.getElementById('cmd-trigger');
  var cmdInput = document.getElementById('cmd-input');
  var cmdList = document.getElementById('cmd-list');
  var selectedCmdIndex = 0;

  var COMMANDS = [
    { label: 'Go to Home', hint: 'Section', action: function () { location.hash = '#home'; } },
    { label: 'Go to About Me', hint: 'Section', action: function () { location.hash = '#about'; } },
    { label: 'Go to Skills & Stack', hint: 'Section', action: function () { location.hash = '#skills'; } },
    { label: 'Go to Projects', hint: 'Section', action: function () { location.hash = '#projects'; } },
    { label: 'Open Developer Terminal', hint: 'CLI', action: function () { location.hash = '#terminal'; if (termInput) setTimeout(function () { termInput.focus(); }, 250); } },
    { label: 'Go to Contact', hint: 'Section', action: function () { location.hash = '#contact'; } },
    { label: 'Inspect Project: PathBridge AI', hint: 'Case Study', action: function () { openProjectModal('pathbridge'); } },
    { label: 'Inspect Project: Bean & Bloom', hint: 'Case Study', action: function () { openProjectModal('beanbloom'); } },
    { label: 'Play Mini-Demo: Human Firewall', hint: 'Interactive', action: function () { openProjectModal('firewall'); } },
    { label: 'Toggle Dark / Light Theme', hint: 'Appearance', action: toggleTheme },
    { label: 'Copy GitHub URL', hint: 'Clipboard', action: function () { copyText('https://github.com/AaquibShaikh22').then(function () { showToast('GitHub URL copied!'); }); } },
    { label: 'Copy LinkedIn URL', hint: 'Clipboard', action: function () { copyText('https://www.linkedin.com/in/AaquibShaikh22').then(function () { showToast('LinkedIn URL copied!'); }); } }
  ];

  function getFilteredCommands() {
    var q = (cmdInput ? cmdInput.value : '').trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(function (c) {
      return c.label.toLowerCase().indexOf(q) !== -1 || c.hint.toLowerCase().indexOf(q) !== -1;
    });
  }

  function renderCommandList() {
    if (!cmdList) return;
    var items = getFilteredCommands();
    cmdList.innerHTML = '';

    if (items.length === 0) {
      var empty = document.createElement('li');
      empty.className = 'cmd-item muted';
      empty.textContent = 'No matching commands.';
      cmdList.appendChild(empty);
      return;
    }

    if (selectedCmdIndex >= items.length) selectedCmdIndex = 0;

    items.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'cmd-item' + (index === selectedCmdIndex ? ' selected' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(index === selectedCmdIndex));

      var span = document.createElement('span');
      span.textContent = item.label;
      var small = document.createElement('small');
      small.textContent = item.hint;

      li.appendChild(span);
      li.appendChild(small);

      li.addEventListener('click', function () {
        closeCmdPalette();
        item.action();
      });

      cmdList.appendChild(li);
      if (index === selectedCmdIndex) {
        li.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function openCmdPalette() {
    if (!cmdDialog) return;
    selectedCmdIndex = 0;
    if (cmdInput) cmdInput.value = '';
    renderCommandList();
    if (typeof cmdDialog.showModal === 'function') {
      cmdDialog.showModal();
    } else {
      cmdDialog.setAttribute('open', '');
    }
    if (cmdInput) cmdInput.focus();
  }

  function closeCmdPalette() {
    if (!cmdDialog) return;
    if (typeof cmdDialog.close === 'function') {
      cmdDialog.close();
    } else {
      cmdDialog.removeAttribute('open');
    }
  }

  if (cmdTrigger) {
    cmdTrigger.addEventListener('click', openCmdPalette);
  }

  if (cmdDialog) {
    cmdDialog.addEventListener('click', function (e) {
      if (e.target === cmdDialog) closeCmdPalette();
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener('input', function () {
      selectedCmdIndex = 0;
      renderCommandList();
    });

    cmdInput.addEventListener('keydown', function (e) {
      var items = getFilteredCommands();
      if (e.key === 'ArrowDown' && items.length) {
        e.preventDefault();
        selectedCmdIndex = (selectedCmdIndex + 1) % items.length;
        renderCommandList();
      } else if (e.key === 'ArrowUp' && items.length) {
        e.preventDefault();
        selectedCmdIndex = (selectedCmdIndex - 1 + items.length) % items.length;
        renderCommandList();
      } else if (e.key === 'Enter' && items[selectedCmdIndex]) {
        e.preventDefault();
        var chosen = items[selectedCmdIndex];
        closeCmdPalette();
        chosen.action();
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdDialog && cmdDialog.open) {
        closeCmdPalette();
      } else {
        openCmdPalette();
      }
    }
  });

  // =========================================================================
  // Copy Buttons & Contact Quick Intro Builder
  // =========================================================================
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      copyText(val).then(function () {
        var original = btn.textContent;
        btn.textContent = 'Copied!';
        showToast('Copied link to clipboard');
        setTimeout(function () {
          btn.textContent = original;
        }, 1600);
      });
    });
  });

  var composerForm = document.getElementById('message-composer');
  var composerFeedback = document.getElementById('composer-feedback');
  var senderNameEl = document.getElementById('sender-name');
  var senderEmailEl = document.getElementById('sender-email');
  var senderTopicEl = document.getElementById('sender-topic');
  var senderNoteEl = document.getElementById('sender-note');

  function setFieldValidity(el, valid) {
    if (!el) return;
    if (valid) {
      el.removeAttribute('aria-invalid');
    } else {
      el.setAttribute('aria-invalid', 'true');
    }
  }

  [senderNameEl, senderEmailEl, senderNoteEl].forEach(function (field) {
    if (!field) return;
    field.addEventListener('input', function () {
      field.removeAttribute('aria-invalid');
      if (composerFeedback && composerFeedback.classList.contains('is-error')) {
        composerFeedback.textContent = '';
        composerFeedback.classList.remove('is-error');
      }
    });
  });

  if (composerForm) {
    composerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = senderNameEl ? senderNameEl.value.trim() : '';
      var email = senderEmailEl ? senderEmailEl.value.trim() : '';
      var topic = senderTopicEl ? senderTopicEl.value : 'General inquiry';
      var note = senderNoteEl ? senderNoteEl.value.trim() : '';
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      setFieldValidity(senderNameEl, Boolean(name));
      setFieldValidity(senderEmailEl, emailOk);
      setFieldValidity(senderNoteEl, note.length >= 10);

      if (!name || !emailOk || note.length < 10) {
        composerFeedback.className = 'composer-feedback is-error';
        if (!name) {
          composerFeedback.textContent = 'Please enter your name.';
          if (senderNameEl) senderNameEl.focus();
        } else if (!emailOk) {
          composerFeedback.textContent = 'Please enter a valid email address.';
          if (senderEmailEl) senderEmailEl.focus();
        } else {
          composerFeedback.textContent = 'Please write a message of at least 10 characters.';
          if (senderNoteEl) senderNoteEl.focus();
        }
        return;
      }

      var formatted =
        'Hi Aaquib! My name is ' + name + ' (' + email + ').\n' +
        'Inquiry: ' + topic + '\n\n' +
        note;

      copyText(formatted).then(function () {
        composerFeedback.className = 'composer-feedback is-success';
        composerFeedback.textContent = 'Message validated and copied! Paste it directly into LinkedIn or your outreach app.';
        showToast('Formatted message copied to clipboard');
      }).catch(function () {
        composerFeedback.className = 'composer-feedback is-error';
        composerFeedback.textContent = 'Could not access clipboard automatically—please copy manually.';
      });
    });
  }
})();

/* MAX ONE — Application Shell, Router, Icons & UI Utilities */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var ROUTES = [
    { id: 'dashboard', labelKey: 'navDashboard', icon: 'dashboard' },
    { id: 'projects', labelKey: 'navProjects', icon: 'projects' },
    { id: 'companies', labelKey: 'navCompanies', icon: 'companies' },
    { id: 'finance', labelKey: 'navFinance', icon: 'finance' },
    { id: 'team', labelKey: 'navTeam', icon: 'team' },
    { id: 'reports', labelKey: 'navReports', icon: 'reports' },
    { id: 'documents', labelKey: 'navDocuments', icon: 'documents' },
    { id: 'settings', labelKey: 'navSettings', icon: 'settings' }
  ];

  var MOBILE_PRIMARY_ROUTES = ['dashboard', 'projects', 'finance', 'team'];
  var MOBILE_MORE_ROUTES = ['companies', 'reports', 'documents', 'settings'];

  var ICONS = {
    dashboard:
      '<rect x="3" y="3" width="7" height="7" rx="1.5"></rect>' +
      '<rect x="14" y="3" width="7" height="7" rx="1.5"></rect>' +
      '<rect x="14" y="14" width="7" height="7" rx="1.5"></rect>' +
      '<rect x="3" y="14" width="7" height="7" rx="1.5"></rect>',
    projects:
      '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"></path>',
    companies:
      '<rect x="4" y="3" width="16" height="18" rx="1.5"></rect>' +
      '<path d="M9 21v-4h6v4"></path>' +
      '<path d="M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01"></path>',
    finance:
      '<rect x="2" y="6" width="20" height="12" rx="2"></rect>' +
      '<circle cx="12" cy="12" r="2.5"></circle>' +
      '<path d="M6 12h.01M18 12h.01"></path>',
    team:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>' +
      '<circle cx="9" cy="7" r="4"></circle>' +
      '<path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>' +
      '<path d="M16 3.13a4 4 0 0 1 0 7.75"></path>',
    reports:
      '<path d="M3 3v18h18"></path>' +
      '<path d="M8 17v-5"></path>' +
      '<path d="M13 17V9"></path>' +
      '<path d="M18 17v-8"></path>',
    documents:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
      '<polyline points="14 2 14 8 20 8"></polyline>' +
      '<line x1="8" y1="13" x2="16" y2="13"></line>' +
      '<line x1="8" y1="17" x2="13" y2="17"></line>',
    settings:
      '<circle cx="12" cy="12" r="3"></circle>' +
      '<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>',
    search:
      '<circle cx="11" cy="11" r="7"></circle>' +
      '<line x1="20" y1="20" x2="16.2" y2="16.2"></line>',
    bell:
      '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path>' +
      '<path d="M13.73 21a2 2 0 0 1-3.46 0"></path>',
    eye:
      '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"></path>' +
      '<circle cx="12" cy="12" r="3"></circle>',
    eyeOff:
      '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.8 21.8 0 0 1 5.06-5.94"></path>' +
      '<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-3.17 4.35"></path>' +
      '<line x1="1" y1="1" x2="23" y2="23"></line>',
    logout:
      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>' +
      '<polyline points="16 17 21 12 16 7"></polyline>' +
      '<line x1="21" y1="12" x2="9" y2="12"></line>',
    reset:
      '<polyline points="1 4 1 10 7 10"></polyline>' +
      '<path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>',
    panelLeft:
      '<rect x="3" y="3" width="18" height="18" rx="2"></rect>' +
      '<line x1="9" y1="3" x2="9" y2="21"></line>',
    chevronDown: '<polyline points="6 9 12 15 18 9"></polyline>',
    chevronRight: '<polyline points="9 18 15 12 9 6"></polyline>',
    more:
      '<circle cx="5" cy="12" r="1.5"></circle>' +
      '<circle cx="12" cy="12" r="1.5"></circle>' +
      '<circle cx="19" cy="12" r="1.5"></circle>',
    close:
      '<line x1="18" y1="6" x2="6" y2="18"></line>' +
      '<line x1="6" y1="6" x2="18" y2="18"></line>',
    alert:
      '<circle cx="12" cy="12" r="9"></circle>' +
      '<line x1="12" y1="8" x2="12" y2="12"></line>' +
      '<line x1="12" y1="16" x2="12.01" y2="16"></line>',
    check: '<polyline points="20 6 9 17 4 12"></polyline>',
    arrowRight:
      '<line x1="5" y1="12" x2="19" y2="12"></line>' +
      '<polyline points="12 5 19 12 12 19"></polyline>',
    download:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
      '<polyline points="7 10 12 15 17 10"></polyline>' +
      '<line x1="12" y1="15" x2="12" y2="3"></line>',
    plus:
      '<line x1="12" y1="5" x2="12" y2="19"></line>' +
      '<line x1="5" y1="12" x2="19" y2="12"></line>',
    upload:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
      '<polyline points="17 8 12 3 7 8"></polyline>' +
      '<line x1="12" y1="3" x2="12" y2="15"></line>',
    arrowLeft:
      '<line x1="19" y1="12" x2="5" y2="12"></line>' +
      '<polyline points="12 19 5 12 12 5"></polyline>',
    calendar:
      '<rect x="3" y="4" width="18" height="18" rx="2"></rect>' +
      '<line x1="16" y1="2" x2="16" y2="6"></line>' +
      '<line x1="8" y1="2" x2="8" y2="6"></line>' +
      '<line x1="3" y1="10" x2="21" y2="10"></line>',
    edit:
      '<path d="M12 20h9"></path>' +
      '<path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"></path>',
    trash:
      '<polyline points="3 6 5 6 21 6"></polyline>' +
      '<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>' +
      '<path d="M10 11v6M14 11v6"></path>' +
      '<path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>',
    grid:
      '<rect x="3" y="3" width="7" height="7" rx="1"></rect>' +
      '<rect x="14" y="3" width="7" height="7" rx="1"></rect>' +
      '<rect x="14" y="14" width="7" height="7" rx="1"></rect>' +
      '<rect x="3" y="14" width="7" height="7" rx="1"></rect>',
    list:
      '<line x1="8" y1="6" x2="21" y2="6"></line>' +
      '<line x1="8" y1="12" x2="21" y2="12"></line>' +
      '<line x1="8" y1="18" x2="21" y2="18"></line>' +
      '<line x1="3" y1="6" x2="3.01" y2="6"></line>' +
      '<line x1="3" y1="12" x2="3.01" y2="12"></line>' +
      '<line x1="3" y1="18" x2="3.01" y2="18"></line>',
    sun:
      '<circle cx="12" cy="12" r="4"></circle>' +
      '<line x1="12" y1="2" x2="12" y2="4"></line>' +
      '<line x1="12" y1="20" x2="12" y2="22"></line>' +
      '<line x1="4.93" y1="4.93" x2="6.34" y2="6.34"></line>' +
      '<line x1="17.66" y1="17.66" x2="19.07" y2="19.07"></line>' +
      '<line x1="2" y1="12" x2="4" y2="12"></line>' +
      '<line x1="20" y1="12" x2="22" y2="12"></line>' +
      '<line x1="6.34" y1="17.66" x2="4.93" y2="19.07"></line>' +
      '<line x1="19.07" y1="4.93" x2="17.66" y2="6.34"></line>',
    moon:
      '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>',
    userOff:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>' +
      '<circle cx="8.5" cy="7" r="4"></circle>' +
      '<line x1="18" y1="8" x2="23" y2="13"></line>' +
      '<line x1="23" y1="8" x2="18" y2="13"></line>',
    userCheck:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>' +
      '<circle cx="8.5" cy="7" r="4"></circle>' +
      '<polyline points="17 11 19 13 23 9"></polyline>',
    fileText:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>' +
      '<polyline points="14 2 14 8 20 8"></polyline>' +
      '<line x1="16" y1="13" x2="8" y2="13"></line>' +
      '<line x1="16" y1="17" x2="8" y2="17"></line>',
    shield:
      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>',
    lock:
      '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>' +
      '<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>',
    wifiOff:
      '<line x1="1" y1="1" x2="23" y2="23"></line>' +
      '<path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"></path>' +
      '<path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"></path>' +
      '<path d="M10.71 5.05A16 16 0 0 1 22.58 9"></path>' +
      '<path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"></path>' +
      '<path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>' +
      '<line x1="12" y1="20" x2="12.01" y2="20"></line>',
    smartphone:
      '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>' +
      '<line x1="12" y1="18" x2="12.01" y2="18"></line>',
    x: '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'
  };

  var state = {
    route: 'dashboard',
    routeParam: null,
    openDropdown: null, // 'notifications' | 'user' | 'search' | null
    searchQuery: '',
    logoAvailable: false,
    deferredInstallPrompt: null,
    isStandalone: false,
    isIOS: false,
    justSyncedCount: null,
    justSyncedTimer: null
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function icon(name, sizeClass) {
    var body = ICONS[name] || '';
    var cls = 'icon' + (sizeClass ? ' ' + sizeClass : '');
    return (
      '<span class="' +
      cls +
      '" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' +
      body +
      '</svg></span>'
    );
  }

  function probeOptionalLogo() {
    // Checks once whether assets/logo.png exists without flashing broken images.
    var probe = new Image();
    probe.onload = function () {
      state.logoAvailable = true;
      var imgs = document.querySelectorAll('.brand-logo-img');
      var texts = document.querySelectorAll('.brand-wordmark[data-auto-hide="true"]');
      for (var i = 0; i < imgs.length; i++) {
        imgs[i].src = 'assets/logo.png';
        imgs[i].classList.add('is-loaded');
      }
      for (var j = 0; j < texts.length; j++) {
        texts[j].style.display = 'none';
      }
    };
    probe.onerror = function () {
      state.logoAvailable = false;
    };
    probe.src = 'assets/logo.png';
  }

  function renderBrand(options) {
    var opts = options || {};
    var cls = 'brand-wordmark';
    if (opts.inverse) cls += ' brand-wordmark--inverse';
    if (opts.compact) cls += ' brand-wordmark--compact';
    var label = opts.compact ? 'M1' : 'MAX ONE';

    if (state.logoAvailable) {
      return (
        '<span class="brand-lockup">' +
        '<img class="brand-logo-img is-loaded" src="assets/logo.png" alt="MAX ONE" />' +
        '<span class="' +
        cls +
        '" data-auto-hide="true" style="display:none">' +
        esc(label) +
        '</span>' +
        '</span>'
      );
    }
    return (
      '<span class="brand-lockup">' +
      '<img class="brand-logo-img" alt="MAX ONE" />' +
      '<span class="' +
      cls +
      '" data-auto-hide="true">' +
      esc(label) +
      '</span>' +
      '</span>'
    );
  }

  function renderAvatar(user, size) {
    var sizeClass = size === 'sm' ? 'avatar-sm' : size === 'lg' ? 'avatar-lg' : 'avatar-md';
    var initials = esc(user && user.initials ? user.initials : 'MO');
    var name = esc(user && user.name ? user.name : 'MAX ONE');
    var url = user && user.avatarUrl ? esc(user.avatarUrl) : '';
    var imgTag = url
      ? '<img src="' +
        url +
        '" alt="' +
        name +
        '" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()" />'
      : '';
    return (
      '<span class="avatar ' +
      sizeClass +
      '">' +
      '<span class="avatar-initials" aria-hidden="true">' +
      initials +
      '</span>' +
      imgTag +
      '</span>'
    );
  }

  function renderLangSwitch(ariaLabel) {
    var lang = window.MaxOneI18n.getLang();
    return (
      '<div class="lang-switch" role="group" aria-label="' +
      esc(ariaLabel || 'Language') +
      '">' +
      '<button type="button" data-action="set-lang" data-lang="en" class="' +
      (lang === 'en' ? 'is-active' : '') +
      '" aria-pressed="' +
      (lang === 'en') +
      '">EN</button>' +
      '<button type="button" data-action="set-lang" data-lang="pl" class="' +
      (lang === 'pl' ? 'is-active' : '') +
      '" aria-pressed="' +
      (lang === 'pl') +
      '">PL</button>' +
      '</div>'
    );
  }

  function getTheme() {
    var data = window.MaxOneData.load();
    var saved = (data.preferences && data.preferences.theme) || window.MaxOneData.readStorage(window.MaxOneData.THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    if (next === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    window.MaxOneData.writeStorage(window.MaxOneData.THEME_KEY, next);
  }

  function setTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    window.MaxOneData.updatePreferences({ theme: next });
    applyTheme(next);
  }

  function toggleTheme() {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function renderThemeSwitch() {
    var t = window.MaxOneI18n.t;
    var theme = getTheme();
    return (
      '<div class="lang-switch" role="group" aria-label="' +
      esc(t('settingsThemeTitle')) +
      '">' +
      '<button type="button" data-action="set-theme" data-theme="light" class="' +
      (theme === 'light' ? 'is-active' : '') +
      '" aria-pressed="' +
      (theme === 'light') +
      '">' +
      esc(t('themeLight')) +
      '</button>' +
      '<button type="button" data-action="set-theme" data-theme="dark" class="' +
      (theme === 'dark' ? 'is-active' : '') +
      '" aria-pressed="' +
      (theme === 'dark') +
      '">' +
      esc(t('themeDark')) +
      '</button>' +
      '</div>'
    );
  }

  function renderExpiryLabel(doc) {
    var t = window.MaxOneI18n.t;
    var info = window.MaxOneData.getDocumentExpiryState(doc);
    if (info.state === 'none') {
      return '<span class="text-muted">' + esc(t('docNoExpiry')) + '</span>';
    }
    if (info.state === 'expired') {
      return (
        '<span class="expiry-label is-expired">' +
        esc(t('docExpired')) +
        ' · ' +
        esc(t('docExpiredDays', { count: Math.abs(info.daysLeft) })) +
        '</span>'
      );
    }
    if (info.state === 'expiring') {
      var sub = info.daysLeft === 0 ? t('docExpiresToday') : t('docDaysLeft', { count: info.daysLeft });
      return (
        '<span class="expiry-label is-expiring">' +
        esc(t('docExpiringSoon')) +
        ' · ' +
        esc(sub) +
        '</span>'
      );
    }
    return (
      '<span class="expiry-label is-valid">' +
      esc(window.MaxOneI18n.formatDate(doc.expiryDate)) +
      '</span>'
    );
  }

  function formatActivityMessage(entry) {
    var t = window.MaxOneI18n.t;
    var item = entry.itemName || (entry.itemNameKey ? t(entry.itemNameKey) : '') || entry.taskTitle || (entry.taskTitleKey ? t(entry.taskTitleKey) : '');
    if (entry.textKey === 'actExpenseAdded' || entry.textKey === 'actIncomeAdded') {
      return t(entry.textKey, {
        item: item,
        amount: window.MaxOneI18n.formatCurrency(entry.amount || 0)
      });
    }
    if (entry.textKey === 'actBulkCompleted' || entry.textKey === 'actBulkDeleted') {
      return t(entry.textKey, { count: entry.count || 0 });
    }
    if (item) return t(entry.textKey, { item: item });
    return t(entry.textKey);
  }

  function getStatusClass(status) {
    if (status === 'active' || status === 'paid' || status === 'completed') return 'status-active';
    if (status === 'review' || status === 'pending') return 'status-review';
    if (status === 'overdue') return 'status-overdue';
    return 'status-neutral';
  }

  function getProgressClass(status) {
    if (status === 'completed') return 'is-success';
    if (status === 'review') return 'is-warning';
    if (status === 'overdue') return 'is-danger';
    return '';
  }

  function getPriorityClass(priority) {
    if (priority === 'urgent') return 'priority-urgent';
    if (priority === 'high') return 'priority-high';
    if (priority === 'low') return 'priority-low';
    return 'priority-medium';
  }

  function toast(message) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = icon('check', 'icon-sm') + '<span>' + esc(message) + '</span>';
    root.appendChild(el);
    window.setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 200);
    }, 2600);
  }

  function closeModal() {
    var modalRoot = document.getElementById('modal-root');
    if (modalRoot) modalRoot.innerHTML = '';
  }

  function openModal(opts) {
    var t = window.MaxOneI18n.t;
    var modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
      '<div class="modal-dialog' +
      (opts.wide ? ' modal-dialog-wide' : '') +
      '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<div class="modal-header">' +
      '<h2 class="modal-title" id="modal-title">' +
      esc(opts.title) +
      '</h2>' +
      '<button type="button" class="icon-btn" data-action="close-modal" aria-label="' +
      esc(t('close')) +
      '">' +
      icon('close') +
      '</button>' +
      '</div>' +
      '<div class="modal-body">' +
      opts.bodyHtml +
      '</div>' +
      (opts.footerHtml ? '<div class="modal-footer">' + opts.footerHtml + '</div>' : '') +
      '</div>' +
      '</div>';
    if (typeof opts.onMount === 'function') opts.onMount(modalRoot);
  }

  function confirmModal(opts) {
    var t = window.MaxOneI18n.t;
    openModal({
      title: opts.title,
      bodyHtml: esc(opts.body),
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
        esc(opts.cancelLabel || t('cancel')) +
        '</button>' +
        '<button type="button" class="btn btn-primary" data-action="modal-confirm">' +
        esc(opts.confirmLabel || t('confirm')) +
        '</button>',
      onMount: function (modalRoot) {
        var confirmBtn = modalRoot.querySelector('[data-action="modal-confirm"]');
        if (confirmBtn) {
          confirmBtn.addEventListener('click', function () {
            closeModal();
            if (typeof opts.onConfirm === 'function') opts.onConfirm();
          });
        }
      }
    });
  }

  function openApprovalDecisionModal(approval, decision, user, onDone) {
    var t = window.MaxOneI18n.t;
    var label = window.MaxOneI18n.itemLabel(approval, 'titleKey', 'title');
    openModal({
      title: decision === 'approved' ? t('modalApproveTitle') : t('modalRejectTitle'),
      bodyHtml:
        '<form id="apr-decision-form" class="modal-form">' +
        '<div style="font-weight:600;color:var(--text-primary)">' +
        esc(label) +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="apr-comment-input">' +
        esc(t('modalApprovalCommentTitle')) +
        '</label>' +
        '<textarea id="apr-comment-input" class="textarea" placeholder="' +
        esc(t('modalApprovalCommentPlaceholder')) +
        '"></textarea>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
        esc(t('cancel')) +
        '</button>' +
        '<button type="submit" form="apr-decision-form" class="btn btn-primary">' +
        esc(decision === 'approved' ? t('approveBtn') : t('rejectBtn')) +
        '</button>',
      onMount: function () {
        var input = document.getElementById('apr-comment-input');
        if (input) input.focus();
        var form = document.getElementById('apr-decision-form');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var comment = input ? input.value : '';
          window.MaxOneData.resolveApproval(approval.id, decision, user.id, comment);
          closeModal();
          toast(decision === 'approved' ? t('approvedToast') : t('rejectedToast'));
          if (typeof onDone === 'function') onDone();
          render();
        });
      }
    });
  }

  function openMobileMoreSheet() {
    var t = window.MaxOneI18n.t;
    var user = window.MaxOneAuth.getCurrentUser();
    var modalRoot = document.getElementById('modal-root');
    if (!modalRoot || !user) return;

    var linksHtml = MOBILE_MORE_ROUTES.filter(function (routeId) {
      return window.MaxOneAuth.canAccessRoute(routeId, user);
    }).map(function (routeId) {
      var r = getRouteConfig(routeId);
      var active = state.route === routeId ? ' is-active' : '';
      return (
        '<button type="button" class="sheet-menu-item' +
        active +
        '" data-action="sheet-nav" data-route="' +
        r.id +
        '">' +
        icon(r.icon) +
        '<span>' +
        esc(t(r.labelKey)) +
        '</span>' +
        '</button>'
      );
    }).join('');

    modalRoot.innerHTML =
      '<div class="modal-backdrop is-sheet" data-action="close-modal-backdrop">' +
      '<div class="modal-sheet" role="dialog" aria-modal="true" aria-label="' +
      esc(t('navMore')) +
      '">' +
      '<div class="modal-header">' +
      '<div class="flex-center">' +
      renderAvatar(user, 'sm') +
      '<div>' +
      '<div class="dropdown-user-name">' +
      esc(user.name) +
      '</div>' +
      '<div class="dropdown-user-email">' +
      esc(window.MaxOneI18n.getRoleLabel(user.roleKey)) +
      ' · ' +
      esc(user.email) +
      '</div>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="icon-btn" data-action="close-modal" aria-label="' +
      esc(t('close')) +
      '">' +
      icon('close') +
      '</button>' +
      '</div>' +
      '<div class="sheet-menu-list">' +
      linksHtml +
      '<div class="dropdown-divider"></div>' +
      (window.MaxOneAuth.isPresident(user)
        ? '<button type="button" class="sheet-menu-item" data-action="sheet-reset-data">' +
          icon('reset') +
          '<span>' +
          esc(t('demoResetBtn')) +
          '</span>' +
          '</button>'
        : '') +
      '<button type="button" class="sheet-menu-item is-danger" data-action="sheet-logout">' +
      icon('logout') +
      '<span>' +
      esc(t('logoutBtn')) +
      '</span>' +
      '</button>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function openMobileSearchSheet() {
    var t = window.MaxOneI18n.t;
    var modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    modalRoot.innerHTML =
      '<div class="modal-backdrop is-sheet" data-action="close-modal-backdrop">' +
      '<div class="modal-sheet" role="dialog" aria-modal="true" aria-label="' +
      esc(t('searchOpen')) +
      '">' +
      '<div class="mobile-search-box">' +
      icon('search') +
      '<input id="mobile-search-input" class="input" type="search" value="' +
      esc(state.searchQuery) +
      '" placeholder="' +
      esc(t('searchPlaceholder')) +
      '" autocomplete="off" />' +
      '<button type="button" class="icon-btn" data-action="close-modal" aria-label="' +
      esc(t('close')) +
      '">' +
      icon('close') +
      '</button>' +
      '</div>' +
      '<div id="mobile-search-results">' +
      renderSearchResultsHtml(state.searchQuery) +
      '</div>' +
      '</div>' +
      '</div>';

    var input = document.getElementById('mobile-search-input');
    var resultsEl = document.getElementById('mobile-search-results');
    if (input) {
      input.focus();
      input.addEventListener('input', function () {
        state.searchQuery = input.value;
        if (resultsEl) resultsEl.innerHTML = renderSearchResultsHtml(input.value);
      });
    }
  }

  function prefersReducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function animateCountersAndBars(root) {
    if (!root) return;
    var reduced = prefersReducedMotion();

    // Progress bars
    var fills = root.querySelectorAll('.progress-fill[data-progress]');
    for (var i = 0; i < fills.length; i++) {
      var fill = fills[i];
      var pct = Math.max(0, Math.min(100, Number(fill.getAttribute('data-progress')) || 0));
      var scale = pct / 100;
      if (reduced) {
        fill.style.transform = 'scaleX(' + scale + ')';
      } else {
        (function (el, targetScale) {
          window.requestAnimationFrame(function () {
            el.style.transform = 'scaleX(' + targetScale + ')';
          });
        })(fill, scale);
      }
    }

    // Number count-up
    var counters = root.querySelectorAll('[data-count-to]');
    for (var j = 0; j < counters.length; j++) {
      var counter = counters[j];
      var target = Number(counter.getAttribute('data-count-to')) || 0;
      var type = counter.getAttribute('data-count-type') || 'number';

      if (reduced) {
        counter.textContent =
          type === 'currency'
            ? window.MaxOneI18n.formatCurrency(target)
            : window.MaxOneI18n.formatNumber(target);
        continue;
      }

      (function (el, endVal, fmtType) {
        var duration = 360;
        var startTime = null;
        function tick(now) {
          if (startTime === null) startTime = now;
          var progress = Math.min(1, (now - startTime) / duration);
          var eased = 1 - Math.pow(1 - progress, 3);
          var current = Math.round(endVal * eased);
          el.textContent =
            fmtType === 'currency'
              ? window.MaxOneI18n.formatCurrency(current)
              : window.MaxOneI18n.formatNumber(current);
          if (progress < 1) {
            window.requestAnimationFrame(tick);
          }
        }
        window.requestAnimationFrame(tick);
      })(counter, target, type);
    }
  }

  function getRouteConfig(id) {
    for (var i = 0; i < ROUTES.length; i++) {
      if (ROUTES[i].id === id) return ROUTES[i];
    }
    return ROUTES[0];
  }

  function parseHashRoute() {
    var clean = String(window.location.hash || '').replace(/^#\/?/, '').split('?')[0].trim();
    var parts = clean.split('/');
    var raw = (parts[0] || '').toLowerCase();
    var param = parts[1] || null;
    if (raw === 'login') return { route: 'login', param: null };
    for (var i = 0; i < ROUTES.length; i++) {
      if (ROUTES[i].id === raw) return { route: raw, param: param };
    }
    return { route: 'dashboard', param: null };
  }

  function navigate(routeId, param) {
    state.openDropdown = null;
    closeModal();
    var target = routeId === 'login' ? 'login' : getRouteConfig(routeId).id;
    var hashStr = param ? '#' + target + '/' + encodeURIComponent(param) : '#' + target;
    if (window.location.hash !== hashStr) {
      window.location.hash = hashStr;
    } else {
      handleRouteChange();
    }
  }

  function buildSearchGroups(query) {
    var q = String(query || '').trim().toLowerCase();
    var t = window.MaxOneI18n.t;
    var auth = window.MaxOneAuth;
    var user = auth.getCurrentUser();
    var groups = [];
    if (!user) return groups;

    var pages = ROUTES.filter(function (r) {
      return auth.canAccessRoute(r.id, user) && (!q || t(r.labelKey).toLowerCase().indexOf(q) !== -1);
    }).slice(0, 4);
    if (pages.length) {
      groups.push({
        label: t('searchGroupPages'),
        items: pages.map(function (r) {
          return {
            title: t(r.labelKey),
            sub: t('workspaceLabel'),
            route: r.id,
            icon: r.icon
          };
        })
      });
    }

    if (q) {
      if (auth.canAccessRoute('companies', user)) {
        var companies = auth.getVisibleCompanies(user).filter(function (c) {
          return (
            c.name.toLowerCase().indexOf(q) !== -1 ||
            c.city.toLowerCase().indexOf(q) !== -1 ||
            c.nip.toLowerCase().indexOf(q) !== -1
          );
        });
        if (companies.length) {
          groups.push({
            label: t('searchGroupCompanies'),
            items: companies.map(function (c) {
              return {
                title: c.name,
                sub: auth.can('viewFinance', user)
                  ? c.city + ' · ' + window.MaxOneI18n.formatCurrency(c.revenueYtd)
                  : c.city,
                route: 'companies',
                param: c.id,
                icon: 'companies'
              };
            })
          });
        }
      }

      if (auth.canAccessRoute('projects', user)) {
        var projects = auth.getVisibleProjects(user).filter(function (p) {
          var label = window.MaxOneI18n.itemLabel(p, 'nameKey', 'name');
          return (
            label.toLowerCase().indexOf(q) !== -1 ||
            p.code.toLowerCase().indexOf(q) !== -1
          );
        });
        if (projects.length) {
          groups.push({
            label: t('searchGroupProjects'),
            items: projects.map(function (p) {
              return {
                title: window.MaxOneI18n.itemLabel(p, 'nameKey', 'name'),
                sub: p.code + ' · ' + window.MaxOneI18n.getStatusLabel(p.status),
                route: 'projects',
                param: p.id,
                icon: 'projects'
              };
            })
          });
        }
      }

      if (auth.canAccessRoute('team', user)) {
        var users = auth.getVisibleUsers(user).filter(function (u) {
          return (
            u.name.toLowerCase().indexOf(q) !== -1 ||
            u.email.toLowerCase().indexOf(q) !== -1 ||
            window.MaxOneI18n.itemLabel(u, 'jobTitleKey', 'jobTitle').toLowerCase().indexOf(q) !== -1
          );
        });
        if (users.length) {
          groups.push({
            label: t('searchGroupTeam'),
            items: users.map(function (u) {
              return {
                title: u.name,
                sub: window.MaxOneI18n.itemLabel(u, 'jobTitleKey', 'jobTitle'),
                route: 'team',
                icon: 'team'
              };
            })
          });
        }
      }

      if (auth.canAccessRoute('documents', user)) {
        var docs = auth.getVisibleDocuments(user).filter(function (d) {
          return window.MaxOneI18n.itemLabel(d, 'titleKey', 'title').toLowerCase().indexOf(q) !== -1;
        });
        if (docs.length) {
          groups.push({
            label: t('searchGroupDocuments'),
            items: docs.map(function (d) {
              return {
                title: window.MaxOneI18n.itemLabel(d, 'titleKey', 'title'),
                sub: d.format + ' · ' + d.size,
                route: 'documents',
                icon: 'documents'
              };
            })
          });
        }
      }
    }

    return groups;
  }

  function renderSearchResultsHtml(query) {
    var t = window.MaxOneI18n.t;
    var groups = buildSearchGroups(query);
    if (!groups.length) {
      return (
        '<div class="dropdown-empty">' +
        '<div style="font-weight:500;color:var(--text-primary);margin-bottom:4px">' +
        esc(t('noResults')) +
        '</div>' +
        '<div>' +
        esc(t('emptySearchHint')) +
        '</div>' +
        '</div>'
      );
    }

    return groups
      .map(function (g) {
        var itemsHtml = g.items
          .map(function (item) {
            return (
              '<button type="button" class="dropdown-item" data-action="search-nav" data-route="' +
              item.route +
              '"' +
              (item.param ? ' data-param="' + esc(item.param) + '"' : '') +
              '>' +
              icon(item.icon, 'icon-sm') +
              '<span style="min-width:0;flex:1">' +
              '<div style="font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
              esc(item.title) +
              '</div>' +
              '<div style="font-size:12px;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
              esc(item.sub) +
              '</div>' +
              '</span>' +
              '</button>'
            );
          })
          .join('');
        return '<div class="dropdown-section-label">' + esc(g.label) + '</div>' + itemsHtml;
      })
      .join('');
  }

  function renderAccessDenied(user) {
    var t = window.MaxOneI18n.t;
    var roleLabel = window.MaxOneI18n.getRoleLabel(user.roleKey);
    return (
      '<section class="card access-denied-card">' +
      '<div class="access-denied-icon">' +
      icon('lock') +
      '</div>' +
      '<h2 class="page-title" style="margin-bottom:6px">' +
      esc(t('accessDeniedTitle')) +
      '</h2>' +
      '<p class="page-subtitle" style="max-width:46ch;margin:0 auto 20px">' +
      esc(t('accessDeniedDesc', { role: roleLabel })) +
      '</p>' +
      '<button type="button" class="btn btn-primary" data-action="nav" data-route="dashboard">' +
      icon('arrowLeft', 'icon-sm') +
      '<span>' +
      esc(t('backToDashboard')) +
      '</span>' +
      '</button>' +
      '</section>'
    );
  }

  function renderOfflineBanner() {
    var t = window.MaxOneI18n.t;
    var offline = window.MaxOneData.isEffectivelyOffline();
    var sync = window.MaxOneData.getSyncState();

    if (offline) {
      return (
        '<div class="offline-banner is-offline" role="status" aria-live="polite">' +
        '<div class="flex-center" style="gap:8px;min-width:0">' +
        icon('wifiOff', 'icon-sm') +
        '<span>' +
        esc(t('pwaBannerOffline')) +
        '</span>' +
        '</div>' +
        '<span class="expiry-label is-expiring">' +
        esc(sync.pendingCount > 0 ? t('pwaStatusPending', { count: sync.pendingCount }) : t('pwaStatusOffline')) +
        '</span>' +
        '</div>'
      );
    }

    if (sync.pendingCount > 0) {
      return (
        '<div class="offline-banner is-pending" role="status" aria-live="polite">' +
        '<div class="flex-center" style="gap:8px;min-width:0">' +
        icon('alert', 'icon-sm') +
        '<span>' +
        esc(t('pwaBannerPending', { count: sync.pendingCount })) +
        '</span>' +
        '</div>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-action="sync-now">' +
        esc(t('pwaStatusSynced')) +
        '</button>' +
        '</div>'
      );
    }

    if (state.justSyncedCount !== null) {
      return (
        '<div class="offline-banner is-synced" role="status" aria-live="polite">' +
        '<div class="flex-center" style="gap:8px;min-width:0">' +
        icon('check', 'icon-sm') +
        '<span>' +
        esc(t('pwaBannerSynced')) +
        '</span>' +
        '</div>' +
        '<span class="expiry-label is-valid">' +
        esc(t('pwaStatusSynced')) +
        '</span>' +
        '</div>'
      );
    }

    return '';
  }

  function renderNotificationsDropdown() {
    var t = window.MaxOneI18n.t;
    var data = window.MaxOneData.load();
    var user = window.MaxOneAuth.getCurrentUser();
    var visibleNotifs = data.notifications.filter(function (n) {
      return !n.route || window.MaxOneAuth.canAccessRoute(n.route, user);
    });
    var unread = visibleNotifs.filter(function (n) { return !n.read; }).length;

    var itemsHtml = visibleNotifs.length
      ? visibleNotifs
          .map(function (n) {
            return (
              '<button type="button" class="notif-item' +
              (n.read ? '' : ' is-unread') +
              '" data-action="open-notification" data-id="' +
              esc(n.id) +
              '" data-route="' +
              esc(n.route) +
              '">' +
              '<span class="notif-item-title">' +
              esc(t(n.titleKey)) +
              '</span>' +
              '<span class="notif-item-meta">' +
              esc(t(n.metaKey)) +
              ' · ' +
              esc(window.MaxOneI18n.formatRelativeDate(n.date)) +
              '</span>' +
              '</button>'
            );
          })
          .join('')
      : '<div class="dropdown-empty">' + esc(t('noNotifications')) + '</div>';

    return (
      '<div class="dropdown dropdown-wide" role="region" aria-label="' +
      esc(t('notificationsLabel')) +
      '">' +
      '<div class="dropdown-header">' +
      '<span class="dropdown-title">' +
      esc(t('notificationsLabel')) +
      '</span>' +
      (unread > 0
        ? '<button type="button" class="dropdown-link" data-action="mark-all-read">' +
          esc(t('markAllRead')) +
          '</button>'
        : '') +
      '</div>' +
      '<div>' +
      itemsHtml +
      '</div>' +
      '</div>'
    );
  }

  function renderUserDropdown(user) {
    var t = window.MaxOneI18n.t;
    return (
      '<div class="dropdown" role="menu">' +
      '<div class="dropdown-user-summary">' +
      '<div class="dropdown-user-name">' +
      esc(user.name) +
      '</div>' +
      '<div class="dropdown-user-email">' +
      esc(window.MaxOneI18n.getRoleLabel(user.roleKey)) +
      ' · ' +
      esc(user.email) +
      '</div>' +
      '</div>' +
      '<button type="button" class="dropdown-item" data-action="nav" data-route="settings">' +
      icon('settings', 'icon-sm') +
      '<span>' +
      esc(t('navSettings')) +
      '</span>' +
      '</button>' +
      (window.MaxOneAuth.isPresident(user)
        ? '<button type="button" class="dropdown-item" data-action="reset-data">' +
          icon('reset', 'icon-sm') +
          '<span>' +
          esc(t('demoResetBtn')) +
          '</span>' +
          '</button>'
        : '') +
      '<div class="dropdown-divider"></div>' +
      '<button type="button" class="dropdown-item dropdown-item-danger" data-action="logout">' +
      icon('logout', 'icon-sm') +
      '<span>' +
      esc(t('logoutBtn')) +
      '</span>' +
      '</button>' +
      '</div>'
    );
  }

  function renderShell() {
    var root = document.getElementById('app');
    var t = window.MaxOneI18n.t;
    var auth = window.MaxOneAuth;
    var user = auth.getCurrentUser();
    if (!user) return renderLogin();

    var data = window.MaxOneData.load();
    var collapsed = !!(data.preferences && data.preferences.sidebarCollapsed);
    var routeCfg = getRouteConfig(state.route);
    var visibleNotifs = data.notifications.filter(function (n) {
      return !n.route || auth.canAccessRoute(n.route, user);
    });
    var unread = visibleNotifs.filter(function (n) { return !n.read; }).length;
    var activeProjectCount = auth.getVisibleProjects(user).filter(function (p) {
      return p.status !== 'completed';
    }).length;

    var allowedRoutes = ROUTES.filter(function (r) {
      return auth.canAccessRoute(r.id, user);
    });

    var sidebarItems = allowedRoutes.map(function (r) {
      var active = state.route === r.id ? ' is-active' : '';
      var countHtml =
        r.id === 'projects'
          ? '<span class="nav-item-count">' + activeProjectCount + '</span>'
          : '';
      return (
        '<a href="#' +
        r.id +
        '" class="nav-item' +
        active +
        '" title="' +
        esc(t(r.labelKey)) +
        '" data-nav-link="' +
        r.id +
        '">' +
        icon(r.icon) +
        '<span class="nav-item-label">' +
        esc(t(r.labelKey)) +
        '</span>' +
        countHtml +
        '</a>'
      );
    }).join('');

    var mobileAllowedPrimary = MOBILE_PRIMARY_ROUTES.filter(function (routeId) {
      return auth.canAccessRoute(routeId, user);
    });
    var mobileMoreActive = MOBILE_MORE_ROUTES.indexOf(state.route) !== -1;
    var mobileNavItems = mobileAllowedPrimary.map(function (routeId) {
      var r = getRouteConfig(routeId);
      var active = state.route === r.id ? ' is-active' : '';
      return (
        '<button type="button" class="mobile-nav-btn' +
        active +
        '" data-action="nav" data-route="' +
        r.id +
        '">' +
        icon(r.icon) +
        '<span>' +
        esc(t(r.labelKey)) +
        '</span>' +
        '</button>'
      );
    }).join('');
    var mobileColCount = mobileAllowedPrimary.length + 1;

    // Enforce direct URL blocking for disallowed routes / companies / projects
    var accessDenied = !auth.canAccessRoute(state.route, user);
    if (!accessDenied && state.route === 'companies' && state.routeParam) {
      if (!auth.canAccessCompany(state.routeParam, user)) accessDenied = true;
    }
    if (!accessDenied && state.route === 'projects' && state.routeParam) {
      if (!auth.canAccessProject(state.routeParam, user)) accessDenied = true;
    }

    var viewFn = window.MaxOneViews[state.route] || window.MaxOneViews.dashboard;
    var viewHtml = accessDenied
      ? renderAccessDenied(user)
      : (typeof viewFn === 'function' ? viewFn(user, state.routeParam) : '');

    root.innerHTML =
      '<div class="shell' +
      (collapsed ? ' is-sidebar-collapsed' : '') +
      '" id="app-shell">' +
      '<aside class="sidebar" aria-label="' +
      esc(t('workspaceLabel')) +
      '">' +
      '<div class="sidebar-header">' +
      '<a href="#dashboard" class="sidebar-brand-link" data-nav-link="dashboard">' +
      '<span class="sidebar-brand-full">' +
      renderBrand() +
      '</span>' +
      '<span class="sidebar-brand-mini">' +
      renderBrand({ compact: true }) +
      '</span>' +
      '</a>' +
      '<button type="button" class="sidebar-collapse-btn sidebar-collapse-top" data-action="toggle-sidebar" title="' +
      esc(t('collapseSidebar')) +
      '" aria-label="' +
      esc(t('collapseSidebar')) +
      '">' +
      icon('panelLeft', 'icon-sm') +
      '</button>' +
      '</div>' +
      '<nav class="sidebar-nav">' +
      sidebarItems +
      '</nav>' +
      '<div class="sidebar-footer">' +
      '<div class="sidebar-expand-row">' +
      '<button type="button" class="sidebar-collapse-btn" data-action="toggle-sidebar" title="' +
      esc(t('expandSidebar')) +
      '" aria-label="' +
      esc(t('expandSidebar')) +
      '">' +
      icon('panelLeft', 'icon-sm') +
      '</button>' +
      '</div>' +
      (window.MaxOneAuth.isPresident(user)
        ? '<button type="button" class="nav-item" data-action="reset-data" title="' +
          esc(t('demoResetBtn')) +
          '">' +
          icon('reset') +
          '<span class="nav-item-label">' +
          esc(t('demoResetBtn')) +
          '</span>' +
          '</button>'
        : '') +
      '<button type="button" class="nav-item" data-action="logout" title="' +
      esc(t('logoutBtn')) +
      '">' +
      icon('logout') +
      '<span class="nav-item-label">' +
      esc(t('logoutBtn')) +
      '</span>' +
      '</button>' +
      '</div>' +
      '</aside>' +
      '<div class="shell-main">' +
      '<header class="topbar">' +
      '<div class="topbar-left">' +
      '<a href="#dashboard" class="topbar-mobile-brand">' +
      renderBrand() +
      '</a>' +
      '<div class="topbar-title-group">' +
      '<span class="topbar-section-parent">' +
      esc(t('appName')) +
      '</span>' +
      '<span class="meta-sep" aria-hidden="true">/</span>' +
      '<h1 class="topbar-page-title">' +
      esc(t(routeCfg.labelKey)) +
      '</h1>' +
      '</div>' +
      '<div class="global-search dropdown-anchor">' +
      '<span class="global-search-icon">' +
      icon('search', 'icon-sm') +
      '</span>' +
      '<input id="global-search-input" class="global-search-input" type="search" value="' +
      esc(state.searchQuery) +
      '" placeholder="' +
      esc(t('searchPlaceholder')) +
      '" autocomplete="off" aria-label="' +
      esc(t('searchPlaceholder')) +
      '" />' +
      (state.searchQuery
        ? '<button type="button" class="global-search-clear" data-action="clear-search" aria-label="' +
          esc(t('searchClear')) +
          '">' +
          icon('close', 'icon-sm') +
          '</button>'
        : '') +
      (state.openDropdown === 'search'
        ? '<div class="search-dropdown" id="search-dropdown">' +
          renderSearchResultsHtml(state.searchQuery) +
          '</div>'
        : '') +
      '</div>' +
      '</div>' +
      '<div class="topbar-right">' +
      '<button type="button" class="icon-btn topbar-mobile-search-btn" data-action="open-mobile-search" aria-label="' +
      esc(t('searchOpen')) +
      '">' +
      icon('search') +
      '</button>' +
      renderLangSwitch(t('settingsLangTitle')) +
      (!state.isStandalone && (state.deferredInstallPrompt || state.isIOS)
        ? '<button type="button" class="icon-btn topbar-install-btn" data-action="pwa-install" title="' +
          esc(t('pwaInstallBtn')) +
          '" aria-label="' +
          esc(t('pwaInstallBtn')) +
          '">' +
          icon('download') +
          '</button>'
        : '') +
      '<button type="button" class="icon-btn" data-action="toggle-theme" title="' +
      esc(getTheme() === 'dark' ? t('themeToggleToLight') : t('themeToggleToDark')) +
      '" aria-label="' +
      esc(getTheme() === 'dark' ? t('themeToggleToLight') : t('themeToggleToDark')) +
      '">' +
      icon(getTheme() === 'dark' ? 'sun' : 'moon') +
      '</button>' +
      '<div class="dropdown-anchor">' +
      '<button type="button" class="icon-btn' +
      (state.openDropdown === 'notifications' ? ' is-active' : '') +
      '" data-action="toggle-dropdown" data-dropdown="notifications" aria-label="' +
      esc(t('notificationsLabel')) +
      '" aria-expanded="' +
      (state.openDropdown === 'notifications') +
      '">' +
      icon('bell') +
      (unread > 0 ? '<span class="notif-count-badge">' + unread + '</span>' : '') +
      '</button>' +
      (state.openDropdown === 'notifications' ? renderNotificationsDropdown() : '') +
      '</div>' +
      '<div class="dropdown-anchor">' +
      '<button type="button" class="user-menu-trigger" data-action="toggle-dropdown" data-dropdown="user" aria-label="' +
      esc(t('userMenuLabel')) +
      '" aria-expanded="' +
      (state.openDropdown === 'user') +
      '">' +
      renderAvatar(user, 'sm') +
      '<span class="user-menu-meta">' +
      '<span class="user-menu-name">' +
      esc(user.name) +
      '</span>' +
      '<span class="user-menu-role">' +
      esc(window.MaxOneI18n.getRoleLabel(user.roleKey)) +
      '</span>' +
      '</span>' +
      icon('chevronDown', 'icon-sm') +
      '</button>' +
      (state.openDropdown === 'user' ? renderUserDropdown(user) : '') +
      '</div>' +
      '</div>' +
      '</header>' +
      renderOfflineBanner() +
      '<main class="workspace-content" id="workspace-content">' +
      '<div class="view-container" id="view-container">' +
      viewHtml +
      '</div>' +
      '</main>' +
      '</div>' +
      '<nav class="mobile-bottom-nav" aria-label="' +
      esc(t('workspaceLabel')) +
      '">' +
      '<div class="mobile-bottom-nav-inner" style="grid-template-columns:repeat(' +
      mobileColCount +
      ',minmax(0,1fr))">' +
      mobileNavItems +
      '<button type="button" class="mobile-nav-btn' +
      (mobileMoreActive ? ' is-active' : '') +
      '" data-action="open-more-sheet">' +
      icon('more') +
      '<span>' +
      esc(t('navMore')) +
      '</span>' +
      '</button>' +
      '</div>' +
      '</nav>' +
      '</div>';

    bindGlobalSearch();
    animateCountersAndBars(document.getElementById('view-container'));

    if (!accessDenied && typeof window.MaxOneViews[state.route + 'AfterRender'] === 'function') {
      window.MaxOneViews[state.route + 'AfterRender'](user, state.routeParam);
    }
  }

  function renderLogin() {
    var root = document.getElementById('app');
    if (typeof window.MaxOneViews.login === 'function') {
      root.innerHTML = window.MaxOneViews.login();
      if (typeof window.MaxOneViews.loginAfterRender === 'function') {
        window.MaxOneViews.loginAfterRender();
      }
    }
  }

  function bindGlobalSearch() {
    var input = document.getElementById('global-search-input');
    if (!input) return;

    input.addEventListener('focus', function () {
      if (state.openDropdown !== 'search') {
        state.openDropdown = 'search';
        updateSearchDropdown();
      }
    });

    input.addEventListener('input', function () {
      state.searchQuery = input.value;
      state.openDropdown = 'search';
      updateSearchDropdown();
      // Keep clear button in sync
      var existingClear = document.querySelector('.global-search-clear');
      if (state.searchQuery && !existingClear) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'global-search-clear';
        btn.setAttribute('data-action', 'clear-search');
        btn.setAttribute('aria-label', window.MaxOneI18n.t('searchClear'));
        btn.innerHTML = icon('close', 'icon-sm');
        input.parentNode.appendChild(btn);
      } else if (!state.searchQuery && existingClear) {
        existingClear.remove();
      }
    });
  }

  function updateSearchDropdown() {
    var anchor = document.querySelector('.global-search');
    if (!anchor) return;
    var existing = document.getElementById('search-dropdown');
    if (state.openDropdown !== 'search') {
      if (existing) existing.remove();
      return;
    }
    var html = renderSearchResultsHtml(state.searchQuery);
    if (existing) {
      existing.innerHTML = html;
    } else {
      var dd = document.createElement('div');
      dd.className = 'search-dropdown';
      dd.id = 'search-dropdown';
      dd.innerHTML = html;
      anchor.appendChild(dd);
    }
  }

  function handleRouteChange() {
    var isAuthed = window.MaxOneAuth.isAuthenticated();
    var parsed = parseHashRoute();

    if (!isAuthed) {
      state.route = 'login';
      state.routeParam = null;
      if (window.location.hash !== '#login') {
        window.location.hash = '#login';
        return;
      }
      renderLogin();
      return;
    }

    if (parsed.route === 'login') {
      window.location.hash = '#dashboard';
      return;
    }

    state.route = parsed.route;
    state.routeParam = parsed.param;
    state.openDropdown = null;
    closeModal();
    renderShell();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function promptResetDemoData() {
    var t = window.MaxOneI18n.t;
    confirmModal({
      title: t('demoResetTitle'),
      body: t('demoResetBody'),
      confirmLabel: t('demoResetBtn'),
      onConfirm: function () {
        window.MaxOneData.reset();
        toast(t('demoResetSuccess'));
        render();
      }
    });
  }

  function performLogout() {
    window.MaxOneAuth.logout();
    state.searchQuery = '';
    state.openDropdown = null;
    closeModal();
    toast(window.MaxOneI18n.t('loggedOutToast'));
    navigate('login');
  }

  function render() {
    if (window.MaxOneAuth.isAuthenticated()) {
      renderShell();
    } else {
      renderLogin();
    }
  }

  function bindGlobalEvents() {
    document.addEventListener('click', function (e) {
      var target = e.target;

      // Close dropdown when clicking outside
      if (state.openDropdown) {
        var insideDropdown = target.closest('.dropdown-anchor');
        if (!insideDropdown) {
          state.openDropdown = null;
          render();
          return;
        }
      }

      var actionEl = target.closest('[data-action]');
      if (!actionEl) return;
      var action = actionEl.getAttribute('data-action');

      if (action === 'set-lang') {
        var lang = actionEl.getAttribute('data-lang');
        if (lang !== window.MaxOneI18n.getLang()) {
          window.MaxOneI18n.setLang(lang);
          render();
        }
        return;
      }

      if (action === 'toggle-theme') {
        toggleTheme();
        render();
        return;
      }

      if (action === 'set-theme') {
        var nextTheme = actionEl.getAttribute('data-theme');
        if (nextTheme !== getTheme()) {
          setTheme(nextTheme);
          render();
        }
        return;
      }

      if (action === 'toggle-sidebar') {
        var data = window.MaxOneData.load();
        var next = !(data.preferences && data.preferences.sidebarCollapsed);
        window.MaxOneData.updatePreferences({ sidebarCollapsed: next });
        var shell = document.getElementById('app-shell');
        if (shell) {
          shell.classList.toggle('is-sidebar-collapsed', next);
        } else {
          render();
        }
        return;
      }

      if (action === 'toggle-dropdown') {
        var ddName = actionEl.getAttribute('data-dropdown');
        state.openDropdown = state.openDropdown === ddName ? null : ddName;
        renderShell();
        return;
      }

      if (action === 'clear-search') {
        state.searchQuery = '';
        var input = document.getElementById('global-search-input');
        if (input) {
          input.value = '';
          input.focus();
        }
        actionEl.remove();
        updateSearchDropdown();
        return;
      }

      if (action === 'search-nav') {
        var searchRoute = actionEl.getAttribute('data-route');
        var searchParam = actionEl.getAttribute('data-param');
        state.searchQuery = '';
        navigate(searchRoute, searchParam || null);
        return;
      }

      if (action === 'nav') {
        navigate(actionEl.getAttribute('data-route'), actionEl.getAttribute('data-param') || null);
        return;
      }

      if (action === 'sheet-nav') {
        closeModal();
        navigate(actionEl.getAttribute('data-route'));
        return;
      }

      if (action === 'open-more-sheet') {
        openMobileMoreSheet();
        return;
      }

      if (action === 'open-mobile-search') {
        openMobileSearchSheet();
        return;
      }

      if (action === 'sheet-reset-data' || action === 'reset-data') {
        state.openDropdown = null;
        closeModal();
        promptResetDemoData();
        return;
      }

      if (action === 'sheet-logout' || action === 'logout') {
        performLogout();
        return;
      }

      if (action === 'mark-all-read') {
        window.MaxOneData.markAllNotificationsRead();
        toast(window.MaxOneI18n.t('notifMarkedRead'));
        renderShell();
        return;
      }

      if (action === 'open-notification') {
        var ntfId = actionEl.getAttribute('data-id');
        var ntfRoute = actionEl.getAttribute('data-route');
        window.MaxOneData.markNotificationRead(ntfId);
        navigate(ntfRoute);
        return;
      }

      if (action === 'close-modal') {
        closeModal();
        return;
      }

      if (action === 'close-modal-backdrop') {
        if (target === actionEl) closeModal();
        return;
      }

      if (action === 'coming-soon') {
        toast(window.MaxOneI18n.t('comingSoonToast'));
        return;
      }

      if (action === 'pwa-install') {
        triggerPwaInstall();
        return;
      }

      if (action === 'pwa-ios-guide') {
        openIosInstallGuide();
        return;
      }

      if (action === 'sync-now') {
        var count = window.MaxOneData.flushPendingSync();
        showSyncedNotice(count);
        render();
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (document.getElementById('modal-root').innerHTML) {
          closeModal();
        } else if (state.openDropdown) {
          state.openDropdown = null;
          render();
        }
      }
    });

    window.addEventListener('hashchange', handleRouteChange);

    // PWA install events
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if (window.MaxOneAuth.isAuthenticated()) renderShell();
    });

    window.addEventListener('appinstalled', function () {
      state.deferredInstallPrompt = null;
      state.isStandalone = true;
      if (window.MaxOneAuth.isAuthenticated()) renderShell();
    });

    // Real online/offline transitions
    window.addEventListener('online', function () {
      var flushed = window.MaxOneData.flushPendingSync();
      if (flushed > 0) showSyncedNotice(flushed);
      if (window.MaxOneAuth.isAuthenticated()) renderShell();
    });

    window.addEventListener('offline', function () {
      if (window.MaxOneAuth.isAuthenticated()) renderShell();
    });
  }

  function showSyncedNotice(count) {
    state.justSyncedCount = Math.max(0, count || 0);
    if (state.justSyncedTimer) window.clearTimeout(state.justSyncedTimer);
    state.justSyncedTimer = window.setTimeout(function () {
      state.justSyncedCount = null;
      state.justSyncedTimer = null;
      if (window.MaxOneAuth.isAuthenticated()) renderShell();
    }, 3600);
  }

  function openIosInstallGuide() {
    var t = window.MaxOneI18n.t;
    openModal({
      title: t('pwaIosTitle'),
      bodyHtml:
        '<ol class="ios-guide-steps">' +
        '<li>' + esc(t('pwaIosStep1')) + '</li>' +
        '<li>' + esc(t('pwaIosStep2')) + '</li>' +
        '<li>' + esc(t('pwaIosStep3')) + '</li>' +
        '</ol>',
      footerHtml:
        '<button type="button" class="btn btn-primary" data-action="close-modal">' +
        esc(t('close')) +
        '</button>'
    });
  }

  function triggerPwaInstall() {
    if (state.deferredInstallPrompt) {
      var promptEvent = state.deferredInstallPrompt;
      promptEvent.prompt();
      if (promptEvent.userChoice && typeof promptEvent.userChoice.then === 'function') {
        promptEvent.userChoice.then(function (choice) {
          if (choice && choice.outcome === 'accepted') {
            state.deferredInstallPrompt = null;
            state.isStandalone = true;
          }
          render();
        });
      }
      return;
    }
    openIosInstallGuide();
  }

  function getPwaStatus() {
    return {
      isInstallable: !!state.deferredInstallPrompt,
      isStandalone: state.isStandalone,
      isIOS: state.isIOS
    };
  }

  function registerServiceWorkerIfHttp() {
    // Register SW only on http/https so opening index.html via file:// still works cleanly
    if (
      (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
      'serviceWorker' in navigator
    ) {
      navigator.serviceWorker.register('./sw.js').catch(function () {
        // Silently ignore SW registration errors in restricted previews
      });
    }
  }

  window.MaxOneUI = {
    ROUTES: ROUTES,
    esc: esc,
    icon: icon,
    renderBrand: renderBrand,
    renderAvatar: renderAvatar,
    renderLangSwitch: renderLangSwitch,
    renderThemeSwitch: renderThemeSwitch,
    getTheme: getTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    renderExpiryLabel: renderExpiryLabel,
    formatActivityMessage: formatActivityMessage,
    getStatusClass: getStatusClass,
    getProgressClass: getProgressClass,
    getPriorityClass: getPriorityClass,
    toast: toast,
    openModal: openModal,
    confirmModal: confirmModal,
    openApprovalDecisionModal: openApprovalDecisionModal,
    closeModal: closeModal,
    animateCountersAndBars: animateCountersAndBars,
    navigate: navigate,
    render: render,
    promptResetDemoData: promptResetDemoData,
    triggerPwaInstall: triggerPwaInstall,
    openIosInstallGuide: openIosInstallGuide,
    getPwaStatus: getPwaStatus,
    showSyncedNotice: showSyncedNotice
  };

  function boot() {
    window.MaxOneData.load();
    applyTheme(getTheme());
    state.isStandalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
    state.isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');
    probeOptionalLogo();
    bindGlobalEvents();
    handleRouteChange();
    registerServiceWorkerIfHttp();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);

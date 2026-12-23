/* MAX ONE — Login Screen View */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var selectedDemoEmail = '';
  var showPassword = false;

  window.MaxOneViews.login = function () {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var demoUsers = window.MaxOneData.getDemoUsers();
    var imageUrl = window.MaxOneData.LOGIN_IMAGE_URL;

    var demoCardsHtml = demoUsers
      .map(function (u) {
        var isSelected =
          selectedDemoEmail && selectedDemoEmail.toLowerCase() === u.email.toLowerCase();
        return (
          '<button type="button" class="demo-card' +
          (isSelected ? ' is-selected' : '') +
          '" data-demo-email="' +
          esc(u.email) +
          '" data-demo-password="' +
          esc(u.password) +
          '">' +
          UI.renderAvatar(u, 'md') +
          '<span class="demo-card-body">' +
          '<span class="demo-card-top">' +
          '<span class="demo-card-role">' +
          esc(window.MaxOneI18n.getRoleLabel(u.roleKey)) +
          ' · ' +
          esc(u.name) +
          '</span>' +
          '<span class="demo-card-action">' +
          esc(t('demoFillAction')) +
          '</span>' +
          '</span>' +
          '<span class="demo-card-creds tabular">' +
          esc(u.email) +
          ' / ' +
          esc(u.password) +
          '</span>' +
          '</span>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<div class="login-page">' +
      /* Desktop Left Split Panel */
      '<section class="login-media" id="login-media-panel" aria-label="' +
      esc(t('appName')) +
      '">' +
      '<div class="login-media-fallback" aria-hidden="true">MO</div>' +
      '<img class="login-media-img" id="login-hero-img" src="' +
      esc(imageUrl) +
      '" alt="" referrerpolicy="no-referrer" />' +
      '<div class="login-media-scrim" aria-hidden="true"></div>' +
      '<div class="login-media-top">' +
      UI.renderBrand({ inverse: true }) +
      '</div>' +
      '<div class="login-media-bottom">' +
      '<h1 class="login-media-headline">' +
      esc(t('loginHeadline')) +
      '</h1>' +
      '<p class="login-media-copy">' +
      esc(t('loginCopy')) +
      '</p>' +
      '<div class="login-media-meta">' +
      '<span>' +
      esc(t('loginMeta1')) +
      '</span>' +
      '<span aria-hidden="true">·</span>' +
      '<span>' +
      esc(t('loginMeta2')) +
      '</span>' +
      '<span aria-hidden="true">·</span>' +
      '<span>' +
      esc(t('loginMeta3')) +
      '</span>' +
      '</div>' +
      '</div>' +
      '</section>' +
      /* Mobile Compact Header Banner */
      '<div class="login-mobile-banner">' +
      '<div class="login-mobile-banner-fallback" aria-hidden="true">MO</div>' +
      '<img src="' +
      esc(imageUrl) +
      '" alt="" referrerpolicy="no-referrer" onerror="this.remove()" />' +
      '<div class="login-mobile-banner-scrim" aria-hidden="true"></div>' +
      '<div class="login-mobile-banner-brand">' +
      UI.renderBrand({ inverse: true }) +
      '</div>' +
      '</div>' +
      /* Right Form Panel */
      '<section class="login-panel">' +
      '<div class="login-panel-header">' +
      '<div class="login-mobile-brand">' +
      UI.renderBrand() +
      '</div>' +
      '<div style="margin-left:auto">' +
      UI.renderLangSwitch(t('settingsLangTitle')) +
      '</div>' +
      '</div>' +
      '<div class="login-form-shell">' +
      '<h2 class="login-title">' +
      esc(t('loginTitle')) +
      '</h2>' +
      '<p class="login-subtitle">' +
      esc(t('loginSubtitle')) +
      '</p>' +
      '<form class="login-form" id="login-form" novalidate>' +
      '<div id="login-error-slot"></div>' +
      '<div class="field">' +
      '<label class="field-label" for="login-email">' +
      esc(t('emailLabel')) +
      '</label>' +
      '<input id="login-email" name="email" type="email" class="input" autocomplete="email" placeholder="' +
      esc(t('emailPlaceholder')) +
      '" required />' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label" for="login-password">' +
      esc(t('passwordLabel')) +
      '</label>' +
      '<div class="input-wrap">' +
      '<input id="login-password" name="password" type="' +
      (showPassword ? 'text' : 'password') +
      '" class="input has-trailing-btn" autocomplete="current-password" placeholder="' +
      esc(t('passwordPlaceholder')) +
      '" required />' +
      '<button type="button" class="input-trailing-btn" id="toggle-password-btn" aria-label="' +
      esc(showPassword ? t('hidePassword') : t('showPassword')) +
      '">' +
      UI.icon(showPassword ? 'eyeOff' : 'eye', 'icon-sm') +
      '</button>' +
      '</div>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-lg btn-block" id="login-submit-btn">' +
      esc(t('signInBtn')) +
      '</button>' +
      '</form>' +
      '<div class="login-divider">' +
      esc(t('demoSectionLabel')) +
      '</div>' +
      '<div class="demo-accounts">' +
      demoCardsHtml +
      '</div>' +
      '<p class="login-footer-note">' +
      esc(t('loginFooterNote')) +
      '</p>' +
      '</div>' +
      '</section>' +
      '</div>'
    );
  };

  window.MaxOneViews.loginAfterRender = function () {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var form = document.getElementById('login-form');
    var emailInput = document.getElementById('login-email');
    var passwordInput = document.getElementById('login-password');
    var togglePwdBtn = document.getElementById('toggle-password-btn');
    var errorSlot = document.getElementById('login-error-slot');
    var submitBtn = document.getElementById('login-submit-btn');
    var heroImg = document.getElementById('login-hero-img');
    var mediaPanel = document.getElementById('login-media-panel');

    if (heroImg && mediaPanel) {
      heroImg.addEventListener('error', function () {
        heroImg.remove();
        mediaPanel.classList.add('is-fallback');
      });
    }

    function showError(messageKey) {
      if (!errorSlot) return;
      errorSlot.innerHTML =
        '<div class="form-error" role="alert">' +
        UI.icon('alert', 'icon-sm') +
        '<span>' +
        UI.esc(t(messageKey)) +
        '</span>' +
        '</div>';
      if (emailInput) emailInput.classList.add('has-error');
      if (passwordInput) passwordInput.classList.add('has-error');
    }

    function clearError() {
      if (errorSlot) errorSlot.innerHTML = '';
      if (emailInput) emailInput.classList.remove('has-error');
      if (passwordInput) passwordInput.classList.remove('has-error');
    }

    if (emailInput) emailInput.addEventListener('input', clearError);
    if (passwordInput) passwordInput.addEventListener('input', clearError);

    if (togglePwdBtn && passwordInput) {
      togglePwdBtn.addEventListener('click', function () {
        showPassword = !showPassword;
        passwordInput.type = showPassword ? 'text' : 'password';
        togglePwdBtn.setAttribute(
          'aria-label',
          showPassword ? t('hidePassword') : t('showPassword')
        );
        togglePwdBtn.innerHTML = UI.icon(showPassword ? 'eyeOff' : 'eye', 'icon-sm');
        passwordInput.focus();
      });
    }

    var demoCards = document.querySelectorAll('.demo-card[data-demo-email]');
    for (var i = 0; i < demoCards.length; i++) {
      demoCards[i].addEventListener('click', function () {
        var email = this.getAttribute('data-demo-email');
        var password = this.getAttribute('data-demo-password');
        selectedDemoEmail = email;
        if (emailInput) emailInput.value = email;
        if (passwordInput) passwordInput.value = password;
        clearError();
        for (var j = 0; j < demoCards.length; j++) {
          demoCards[j].classList.toggle('is-selected', demoCards[j] === this);
        }
        UI.toast(t('demoFilledToast'));
        if (submitBtn) submitBtn.focus();
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearError();
        var email = emailInput ? emailInput.value : '';
        var password = passwordInput ? passwordInput.value : '';
        var result = window.MaxOneAuth.login(email, password);
        if (!result.ok) {
          showError(result.errorKey);
          return;
        }
        selectedDemoEmail = '';
        showPassword = false;
        UI.navigate('dashboard');
      });
    }
  };
})(window);

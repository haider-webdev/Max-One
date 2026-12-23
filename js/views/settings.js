/* MAX ONE — Settings View (Theme, Language, Preferences, PWA Install, Offline Demo Sync, Permissions Table & Reset) */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  function renderPermissionsTable() {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var keys = window.MaxOneData.PERMISSION_KEYS;
    var perms = window.MaxOneData.getPermissions();

    var rowsHtml = keys
      .map(function (permKey) {
        var mgrChecked = perms.manager && perms.manager[permKey];
        var empChecked = perms.employee && perms.employee[permKey];
        return (
          '<tr>' +
          '<td class="cell-card-title">' +
          '<span class="cell-primary">' +
          esc(t('perm_' + permKey)) +
          '</span>' +
          '</td>' +
          '<td class="col-center" data-label="' +
          esc(t('rolePresident')) +
          '">' +
          '<span class="expiry-label is-valid">' +
          esc(t('permLockedLabel')) +
          '</span>' +
          '</td>' +
          '<td class="col-center" data-label="' +
          esc(t('roleManager')) +
          '">' +
          '<label class="perm-toggle">' +
          '<input type="checkbox" data-perm-role="manager" data-perm-key="' +
          esc(permKey) +
          '"' +
          (mgrChecked ? ' checked' : '') +
          ' />' +
          '<span class="sr-only">' +
          esc(t('roleManager') + ': ' + t('perm_' + permKey)) +
          '</span>' +
          '</label>' +
          '</td>' +
          '<td class="col-center" data-label="' +
          esc(t('roleEmployee')) +
          '">' +
          '<label class="perm-toggle">' +
          '<input type="checkbox" data-perm-role="employee" data-perm-key="' +
          esc(permKey) +
          '"' +
          (empChecked ? ' checked' : '') +
          ' />' +
          '<span class="sr-only">' +
          esc(t('roleEmployee') + ': ' + t('perm_' + permKey)) +
          '</span>' +
          '</label>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    return (
      '<section class="card mt-2">' +
      '<div class="card-header" style="flex-wrap:wrap;gap:12px">' +
      '<div>' +
      '<h3 class="card-title">' +
      esc(t('permSectionTitle')) +
      '</h3>' +
      '<p class="card-subtitle">' +
      esc(t('permSectionSub')) +
      '</p>' +
      '</div>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="btn-reset-perms">' +
      UI.icon('reset', 'icon-sm') +
      '<span>' +
      esc(t('permResetBtn')) +
      '</span>' +
      '</button>' +
      '</div>' +
      '<div class="table-wrap">' +
      '<table class="data-table responsive-table perm-table">' +
      '<thead>' +
      '<tr>' +
      '<th>' +
      esc(t('permColCapability')) +
      '</th>' +
      '<th class="col-center">' +
      esc(t('rolePresident')) +
      '</th>' +
      '<th class="col-center">' +
      esc(t('roleManager')) +
      '</th>' +
      '<th class="col-center">' +
      esc(t('roleEmployee')) +
      '</th>' +
      '</tr>' +
      '</thead>' +
      '<tbody>' +
      rowsHtml +
      '</tbody>' +
      '</table>' +
      '</div>' +
      '</section>'
    );
  }

  window.MaxOneViews.settings = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var prefs = data.preferences || {};
    var isPresident = window.MaxOneAuth.isPresident(user);
    var pwa = UI.getPwaStatus();
    var sync = window.MaxOneData.getSyncState();
    var offline = window.MaxOneData.isEffectivelyOffline();

    var syncBadge = offline
      ? '<span class="expiry-label is-expiring">' +
        esc(sync.pendingCount > 0 ? t('pwaStatusPending', { count: sync.pendingCount }) : t('pwaStatusOffline')) +
        '</span>'
      : sync.pendingCount > 0
        ? '<span class="expiry-label is-expiring">' + esc(t('pwaStatusPending', { count: sync.pendingCount })) + '</span>'
        : '<span class="expiry-label is-valid">' + esc(t('pwaStatusOnline')) + '</span>';

    return (
      '<div class="page-header">' +
      '<div>' +
      '<h2 class="page-title">' +
      esc(t('navSettings')) +
      '</h2>' +
      '<p class="page-subtitle">' +
      esc(t('settingsSubtitle')) +
      '</p>' +
      '</div>' +
      '</div>' +

      '<div class="grid-main-aside">' +
      '<div class="stack-2">' +
      '<section class="card">' +
      '<div class="card-header">' +
      '<h3 class="card-title">' +
      esc(t('settingsPrefsCardTitle')) +
      '</h3>' +
      '</div>' +
      '<div class="setting-row">' +
      '<div>' +
      '<div class="setting-label">' +
      esc(t('settingsThemeTitle')) +
      '</div>' +
      '<div class="setting-desc">' +
      esc(t('settingsThemeDesc')) +
      '</div>' +
      '</div>' +
      UI.renderThemeSwitch() +
      '</div>' +
      '<div class="setting-row">' +
      '<div>' +
      '<div class="setting-label">' +
      esc(t('settingsLangTitle')) +
      '</div>' +
      '<div class="setting-desc">' +
      esc(t('settingsLangDesc')) +
      '</div>' +
      '</div>' +
      UI.renderLangSwitch(t('settingsLangTitle')) +
      '</div>' +
      '<div class="setting-row">' +
      '<div>' +
      '<div class="setting-label">' +
      esc(t('settingsSidebarTitle')) +
      '</div>' +
      '<div class="setting-desc">' +
      esc(t('settingsSidebarDesc')) +
      '</div>' +
      '</div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-pref-toggle="sidebarCollapsed">' +
      esc(prefs.sidebarCollapsed ? t('toggleOn') : t('toggleOff')) +
      '</button>' +
      '</div>' +
      '<div class="setting-row">' +
      '<div>' +
      '<div class="setting-label">' +
      esc(t('settingsNotifTitle')) +
      '</div>' +
      '<div class="setting-desc">' +
      esc(t('settingsNotifDesc')) +
      '</div>' +
      '</div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-pref-toggle="emailNotifications">' +
      esc(prefs.emailNotifications ? t('toggleOn') : t('toggleOff')) +
      '</button>' +
      '</div>' +
      '<div class="setting-row">' +
      '<div>' +
      '<div class="setting-label">' +
      esc(t('settingsSummaryTitle')) +
      '</div>' +
      '<div class="setting-desc">' +
      esc(t('settingsSummaryDesc')) +
      '</div>' +
      '</div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-pref-toggle="weeklySummary">' +
      esc(prefs.weeklySummary ? t('toggleOn') : t('toggleOff')) +
      '</button>' +
      '</div>' +
      '</section>' +

      '<section class="card">' +
      '<div class="card-header" style="flex-wrap:wrap;gap:8px">' +
      '<h3 class="card-title">' +
      esc(t('pwaCardTitle')) +
      '</h3>' +
      syncBadge +
      '</div>' +
      '<div class="setting-row">' +
      '<div>' +
      '<div class="setting-label">' +
      esc(pwa.isStandalone ? t('pwaInstalledNote') : t('pwaInstallBtn')) +
      '</div>' +
      '<div class="setting-desc">' +
      esc(t('pwaInstallDesc')) +
      '</div>' +
      '</div>' +
      '<div class="flex-center" style="flex-wrap:wrap;gap:6px">' +
      (!pwa.isStandalone
        ? (pwa.isInstallable
            ? '<button type="button" class="btn btn-primary btn-sm" data-action="pwa-install">' +
              UI.icon('download', 'icon-sm') +
              '<span>' +
              esc(t('pwaInstallBtn')) +
              '</span>' +
              '</button>'
            : '') +
          '<button type="button" class="btn btn-secondary btn-sm" data-action="pwa-ios-guide">' +
          UI.icon('smartphone', 'icon-sm') +
          '<span>' +
          esc(t('pwaIosBtn')) +
          '</span>' +
          '</button>'
        : '') +
      '</div>' +
      '</div>' +
      '<div class="setting-row">' +
      '<div>' +
      '<div class="setting-label">' +
      esc(t('pwaSimOfflineLabel')) +
      '</div>' +
      '<div class="setting-desc">' +
      esc(t('pwaSimOfflineDesc')) +
      '</div>' +
      '</div>' +
      '<button type="button" class="btn ' +
      (sync.simulatedOffline ? 'btn-primary' : 'btn-secondary') +
      ' btn-sm" id="btn-toggle-sim-offline">' +
      esc(sync.simulatedOffline ? t('toggleOn') : t('toggleOff')) +
      '</button>' +
      '</div>' +
      '<div class="setting-desc" style="padding-top:8px">' +
      esc(t('pwaOfflineDesc')) +
      '</div>' +
      '</section>' +

      (isPresident
        ? '<section class="card">' +
          '<div class="card-header">' +
          '<h3 class="card-title">' +
          esc(t('settingsDataTitle')) +
          '</h3>' +
          '</div>' +
          '<div class="setting-row">' +
          '<div>' +
          '<div class="setting-label">' +
          esc(t('settingsStorageInfo')) +
          '</div>' +
          '<div class="setting-desc">' +
          esc(t('settingsDataDesc')) +
          '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-secondary" data-action="reset-data">' +
          UI.icon('reset', 'icon-sm') +
          '<span>' +
          esc(t('demoResetBtn')) +
          '</span>' +
          '</button>' +
          '</div>' +
          '</section>'
        : '') +
      '</div>' +

      '<section class="card">' +
      '<div class="card-header">' +
      '<h3 class="card-title">' +
      esc(t('settingsAccountCardTitle')) +
      '</h3>' +
      '</div>' +
      '<div class="flex-center" style="gap:var(--space-2);margin-bottom:var(--space-2)">' +
      UI.renderAvatar(user, 'lg') +
      '<div style="min-width:0">' +
      '<div style="font-size:16px;font-weight:600">' +
      esc(user.name) +
      '</div>' +
      '<div class="text-muted" style="font-size:13px">' +
      esc(window.MaxOneI18n.getRoleLabel(user.roleKey)) +
      ' · ' +
      esc(window.MaxOneI18n.itemLabel(user, 'jobTitleKey', 'jobTitle')) +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="hairline-list">' +
      '<div class="hairline-row">' +
      '<span class="text-muted">' +
      esc(t('email')) +
      '</span>' +
      '<span>' +
      esc(user.email) +
      '</span>' +
      '</div>' +
      '<div class="hairline-row">' +
      '<span class="text-muted">' +
      esc(t('phone')) +
      '</span>' +
      '<span class="tabular">' +
      esc(user.phone) +
      '</span>' +
      '</div>' +
      '</div>' +
      '<div class="mt-3">' +
      '<button type="button" class="btn btn-secondary btn-block btn-danger-ghost" data-action="logout">' +
      UI.icon('logout', 'icon-sm') +
      '<span>' +
      esc(t('logoutBtn')) +
      '</span>' +
      '</button>' +
      '</div>' +
      '</section>' +
      '</div>' +

      (isPresident ? renderPermissionsTable() : '')
    );
  };

  window.MaxOneViews.settingsAfterRender = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;

    var btns = document.querySelectorAll('[data-pref-toggle]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var key = this.getAttribute('data-pref-toggle');
        var data = window.MaxOneData.load();
        var next = !(data.preferences && data.preferences[key]);
        var patch = {};
        patch[key] = next;
        window.MaxOneData.updatePreferences(patch);
        UI.toast(t('prefSavedToast'));
        UI.render();
      });
    }

    var simBtn = document.getElementById('btn-toggle-sim-offline');
    if (simBtn) {
      simBtn.addEventListener('click', function () {
        var st = window.MaxOneData.getSyncState();
        var nextOffline = !st.simulatedOffline;
        window.MaxOneData.setSimulatedOffline(nextOffline);
        if (!nextOffline) {
          var flushed = window.MaxOneData.flushPendingSync();
          if (flushed > 0) UI.showSyncedNotice(flushed);
        }
        UI.render();
      });
    }

    if (window.MaxOneAuth.isPresident(user)) {
      var boxes = document.querySelectorAll('[data-perm-role][data-perm-key]');
      for (var p = 0; p < boxes.length; p++) {
        boxes[p].addEventListener('change', function () {
          var role = this.getAttribute('data-perm-role');
          var key = this.getAttribute('data-perm-key');
          window.MaxOneData.setPermission(role, key, this.checked);
          UI.toast(t('permSavedToast'));
          UI.render();
        });
      }

      var resetBtn = document.getElementById('btn-reset-perms');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          window.MaxOneData.resetPermissions();
          UI.toast(t('permResetToast'));
          UI.render();
        });
      }
    }
  };
})(window);

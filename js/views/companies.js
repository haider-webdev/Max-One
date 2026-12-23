/* MAX ONE — Part 4 Companies View (Add, Edit, Strictly Isolated Company Workspace) */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var detailState = {
    companyId: null,
    tab: 'overview' // overview | projects | staff | finance | docs
  };

  function openCompanyFormModal(user, existingCompany) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var isEdit = !!existingCompany;

    var curName = isEdit ? existingCompany.name : '';
    var curCode = isEdit ? existingCompany.code : '';
    var curSector = isEdit ? (existingCompany.sector || (existingCompany.sectorKey ? t(existingCompany.sectorKey) : '')) : '';
    var curCity = isEdit ? existingCompany.city : '';
    var curNip = isEdit ? existingCompany.nip : '';
    var curEmail = isEdit ? (existingCompany.email || '') : '';
    var curPhone = isEdit ? (existingCompany.phone || '') : '';
    var curEmployees = isEdit ? existingCompany.employeesCount : 0;
    var curRev = isEdit ? existingCompany.revenueYtd : 0;
    var curExp = isEdit ? existingCompany.expensesYtd : 0;

    UI.openModal({
      title: isEdit ? t('editCompanyTitle') : t('newCompanyTitle'),
      wide: true,
      bodyHtml:
        '<form id="cmp-form" class="modal-form">' +
        '<div id="cmp-form-error"></div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-name">' + esc(t('companyNameLabel')) + '</label>' +
        '<input id="cmp-name" class="input" type="text" value="' + esc(curName) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-code">' + esc(t('companyCodeLabel')) + '</label>' +
        '<input id="cmp-code" class="input" type="text" maxlength="3" value="' + esc(curCode) + '" placeholder="MX" />' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-sector">' + esc(t('companySectorLabel')) + '</label>' +
        '<input id="cmp-sector" class="input" type="text" value="' + esc(curSector) + '" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-city">' + esc(t('city')) + '</label>' +
        '<input id="cmp-city" class="input" type="text" value="' + esc(curCity) + '" />' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-nip">' + esc(t('nip')) + '</label>' +
        '<input id="cmp-nip" class="input tabular" type="text" value="' + esc(curNip) + '" placeholder="000-000-00-00" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-emp">' + esc(t('employees')) + '</label>' +
        '<input id="cmp-emp" class="input tabular" type="number" min="0" value="' + esc(curEmployees) + '" />' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-email">' + esc(t('email')) + '</label>' +
        '<input id="cmp-email" class="input" type="email" value="' + esc(curEmail) + '" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-phone">' + esc(t('phone')) + '</label>' +
        '<input id="cmp-phone" class="input tabular" type="text" value="' + esc(curPhone) + '" />' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-rev">' + esc(t('revenueYtd')) + ' (PLN)</label>' +
        '<input id="cmp-rev" class="input tabular" type="number" min="0" step="1000" value="' + esc(curRev) + '" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="cmp-exp">' + esc(t('expensesYtd')) + ' (PLN)</label>' +
        '<input id="cmp-exp" class="input tabular" type="number" min="0" step="1000" value="' + esc(curExp) + '" />' +
        '</div>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="cmp-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function () {
        var form = document.getElementById('cmp-form');
        var nameEl = document.getElementById('cmp-name');
        if (nameEl) nameEl.focus();

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var name = (nameEl.value || '').trim();
          if (!name) {
            document.getElementById('cmp-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          var payload = {
            name: name,
            code: document.getElementById('cmp-code').value,
            sector: document.getElementById('cmp-sector').value,
            city: document.getElementById('cmp-city').value,
            nip: document.getElementById('cmp-nip').value,
            email: document.getElementById('cmp-email').value,
            phone: document.getElementById('cmp-phone').value,
            employeesCount: document.getElementById('cmp-emp').value,
            revenueYtd: document.getElementById('cmp-rev').value,
            expensesYtd: document.getElementById('cmp-exp').value
          };
          if (isEdit) {
            window.MaxOneData.updateCompany(existingCompany.id, payload, user.id);
            UI.toast(t('companySavedToast'));
          } else {
            window.MaxOneData.addCompany(payload, user.id);
            UI.toast(t('companyCreatedToast'));
          }
          UI.closeModal();
          UI.render();
        });
      }
    });
  }

  function renderCompaniesList(user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var auth = window.MaxOneAuth;
    var isPresident = auth.isPresident(user);
    var canFinance = auth.can('viewFinance', user);
    var companies = auth.getVisibleCompanies(user);

    var cardsHtml = companies
      .map(function (c) {
        var ov = window.MaxOneData.getCompanyOverview(c.id);
        var net = c.revenueYtd - c.expensesYtd;
        var margin = c.revenueYtd > 0 ? Math.round((net / c.revenueYtd) * 100) : 0;
        var sectorLabel = window.MaxOneI18n.itemLabel(c, 'sectorKey', 'sector');

        return (
          '<article class="card card-interactive">' +
          '<div class="card-header">' +
          '<div class="flex-center" style="min-width:0">' +
          '<span class="company-monogram">' + esc(c.code) + '</span>' +
          '<div style="min-width:0">' +
          '<h3 class="card-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
          esc(c.name) +
          '</h3>' +
          '<p class="card-subtitle">' + esc(sectorLabel) + '</p>' +
          '</div>' +
          '</div>' +
          (isPresident
            ? '<div class="row-actions">' +
              '<button type="button" class="icon-btn" data-edit-company="' + esc(c.id) + '" aria-label="' + esc(t('edit')) + '" title="' + esc(t('edit')) + '">' +
              UI.icon('edit', 'icon-sm') +
              '</button>' +
              '</div>'
            : '') +
          '</div>' +
          '<div class="meta-line" style="margin-bottom:var(--space-2)">' +
          '<span>' + esc(c.city || '—') + '</span>' +
          '<span class="meta-sep" aria-hidden="true">·</span>' +
          '<span class="tabular">' + esc(t('nip')) + ': ' + esc(c.nip || '—') + '</span>' +
          '</div>' +
          '<div class="hairline-list">' +
          (canFinance
            ? '<div class="hairline-row">' +
              '<span class="text-muted">' + esc(t('revenueYtd')) + '</span>' +
              '<strong class="tabular">' + esc(window.MaxOneI18n.formatCurrency(c.revenueYtd)) + '</strong>' +
              '</div>' +
              '<div class="hairline-row">' +
              '<span class="text-muted">' + esc(t('expensesYtd')) + '</span>' +
              '<span class="tabular">' + esc(window.MaxOneI18n.formatCurrency(c.expensesYtd)) + '</span>' +
              '</div>' +
              '<div class="hairline-row">' +
              '<span class="text-muted">' + esc(t('netProfit')) + '</span>' +
              '<strong class="tabular ' + (net >= 0 ? 'status-active' : 'status-overdue') + '">' +
              esc(window.MaxOneI18n.formatCurrency(net)) +
              ' (' + margin + '%)</strong>' +
              '</div>'
            : '') +
          '<div class="hairline-row">' +
          '<span class="text-muted">' + esc(t('navProjects')) + ' / ' + esc(t('navTeam')) + ' / ' + esc(t('navDocuments')) + '</span>' +
          '<span class="tabular">' +
          (ov ? ov.projects.length : 0) + ' · ' +
          (ov ? ov.activeStaffCount : 0) + ' · ' +
          (ov ? ov.documents.length : 0) +
          '</span>' +
          '</div>' +
          '</div>' +
          '<div class="mt-2">' +
          '<button type="button" class="btn btn-secondary btn-sm btn-block" data-action="nav" data-route="companies" data-param="' + esc(c.id) + '">' +
          '<span>' + esc(t('openCompanyBtn')) + '</span>' +
          UI.icon('arrowRight', 'icon-sm') +
          '</button>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    return (
      '<div class="page-header">' +
      '<div>' +
      '<h2 class="page-title">' + esc(t('navCompanies')) + '</h2>' +
      '<p class="page-subtitle">' + esc(t('companiesSubtitle')) + '</p>' +
      '</div>' +
      (isPresident
        ? '<div class="page-actions">' +
          '<button type="button" class="btn btn-primary" id="btn-add-company">' +
          UI.icon('plus', 'icon-sm') +
          '<span>' + esc(t('addCompanyBtn')) + '</span>' +
          '</button>' +
          '</div>'
        : '') +
      '</div>' +
      '<div class="grid-3">' + cardsHtml + '</div>'
    );
  }

  function renderCompanyDetail(companyId, user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var auth = window.MaxOneAuth;
    var isPresident = auth.isPresident(user);
    var canFinance = auth.can('viewFinance', user);
    var ov = window.MaxOneData.getCompanyOverview(companyId);
    if (!ov) return renderCompaniesList(user);

    var c = ov.company;
    if (detailState.companyId !== c.id) {
      detailState.companyId = c.id;
      detailState.tab = 'overview';
    }
    if (!canFinance && detailState.tab === 'finance') {
      detailState.tab = 'overview';
    }

    var net = c.revenueYtd - c.expensesYtd;
    var margin = c.revenueYtd > 0 ? Math.round((net / c.revenueYtd) * 100) : 0;
    var sectorLabel = window.MaxOneI18n.itemLabel(c, 'sectorKey', 'sector');

    var tabs = [
      { id: 'overview', label: t('companyTabOverview') },
      { id: 'projects', label: t('companyTabProjects'), count: ov.projects.length },
      { id: 'staff', label: t('companyTabStaff'), count: ov.staff.length }
    ];
    if (canFinance) {
      tabs.push({ id: 'finance', label: t('companyTabFinance'), count: ov.transactions.length });
    }
    tabs.push({ id: 'docs', label: t('companyTabDocs'), count: ov.documents.length });

    var tabsHtml = tabs
      .map(function (tb) {
        return (
          '<button type="button" class="tab-btn' +
          (detailState.tab === tb.id ? ' is-active' : '') +
          '" data-cmp-tab="' + tb.id + '">' +
          '<span>' + esc(tb.label) + '</span>' +
          (tb.count !== undefined ? '<span class="tab-count">' + tb.count + '</span>' : '') +
          '</button>'
        );
      })
      .join('');

    var tabBody = '';

    if (detailState.tab === 'overview') {
      tabBody =
        '<div class="grid-kpi">' +
        (canFinance
          ? '<div class="card kpi-card">' +
            '<span class="kpi-label">' + esc(t('revenueYtd')) + '</span>' +
            '<span class="kpi-value" data-count-to="' + c.revenueYtd + '" data-count-type="currency">' + esc(window.MaxOneI18n.formatCurrency(c.revenueYtd)) + '</span>' +
            '</div>' +
            '<div class="card kpi-card">' +
            '<span class="kpi-label">' + esc(t('expensesYtd')) + '</span>' +
            '<span class="kpi-value" data-count-to="' + c.expensesYtd + '" data-count-type="currency">' + esc(window.MaxOneI18n.formatCurrency(c.expensesYtd)) + '</span>' +
            '</div>' +
            '<div class="card kpi-card">' +
            '<span class="kpi-label">' + esc(t('netProfit')) + '</span>' +
            '<span class="kpi-value" data-count-to="' + net + '" data-count-type="currency">' + esc(window.MaxOneI18n.formatCurrency(net)) + '</span>' +
            '<span class="kpi-meta">' + esc(t('kpiMetaMargin', { pct: margin })) + '</span>' +
            '</div>'
          : '') +
        '<div class="card kpi-card">' +
        '<span class="kpi-label">' + esc(t('companyHeadcountLabel')) + '</span>' +
        '<span class="kpi-value">' + c.employeesCount + '</span>' +
        '<span class="kpi-meta">' + esc(t('companyActiveStaffLabel', { active: ov.activeStaffCount })) + '</span>' +
        '</div>' +
        '</div>' +
        '<div class="' + (canFinance ? 'grid-2' : 'stack-2') + '">' +
        '<section class="card">' +
        '<div class="card-header"><h3 class="card-title">' + esc(t('companyTabProjects')) + ' (' + ov.projects.length + ')</h3></div>' +
        (ov.projects.length
          ? '<div class="hairline-list">' +
            ov.projects
              .map(function (p) {
                return (
                  '<div class="hairline-row">' +
                  '<div class="hairline-main">' +
                  '<div class="hairline-title">' + esc(window.MaxOneI18n.itemLabel(p, 'nameKey', 'name')) + '</div>' +
                  '<div class="hairline-sub tabular">' + esc(p.code) + ' · ' + esc(t('tasksCount', { done: p.doneTasks, total: p.totalTasks })) + '</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-action="nav" data-route="projects" data-param="' + esc(p.id) + '">' + esc(t('viewAll')) + '</button>' +
                  '</div>'
                );
              })
              .join('') +
            '</div>'
          : '<div class="dropdown-empty">' + esc(t('companyNoProjects')) + '</div>') +
        '</section>' +
        (canFinance
          ? '<section class="card">' +
            '<div class="card-header"><h3 class="card-title">' + esc(t('companyLedgerLabel')) + '</h3></div>' +
            (ov.transactions.length
              ? '<div class="hairline-list">' +
                ov.transactions
                  .slice(0, 5)
                  .map(function (tx) {
                    var sign = tx.type === 'income' ? '+' : '−';
                    return (
                      '<div class="hairline-row">' +
                      '<div class="hairline-main">' +
                      '<div class="hairline-title">' + esc(window.MaxOneI18n.itemLabel(tx, 'labelKey', 'label')) + '</div>' +
                      '<div class="hairline-sub">' + esc(tx.ref) + ' · ' + esc(window.MaxOneI18n.formatDate(tx.date)) + '</div>' +
                      '</div>' +
                      '<strong class="tabular ' + (tx.type === 'income' ? 'status-active' : '') + '">' + sign + esc(window.MaxOneI18n.formatCurrency(tx.amount)) + '</strong>' +
                      '</div>'
                    );
                  })
                  .join('') +
                '</div>'
              : '<div class="dropdown-empty">' + esc(t('companyNoFinance')) + '</div>') +
            '</section>'
          : '') +
        '</div>';
    } else if (detailState.tab === 'projects') {
      tabBody = ov.projects.length
        ? '<div class="projects-grid">' +
          ov.projects
            .map(function (p) {
              var mgr = window.MaxOneData.getUserById(p.leadId);
              var pTitle = window.MaxOneI18n.itemLabel(p, 'nameKey', 'name');
              return (
                '<button type="button" class="project-card" data-action="nav" data-route="projects" data-param="' + esc(p.id) + '">' +
                '<div class="project-cover">' +
                '<span class="project-cover-fallback" aria-hidden="true">' + esc(p.code) + '</span>' +
                '<img src="' + esc(p.coverUrl) + '" alt="' + esc(pTitle) + '" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()" />' +
                '</div>' +
                '<div class="project-card-body">' +
                '<h3 class="project-card-title">' + esc(pTitle) + '</h3>' +
                '<div class="project-card-manager">' + UI.renderAvatar(mgr, 'sm') + '<span class="manager-name">' + esc(mgr ? mgr.name : '—') + '</span></div>' +
                '<div class="project-card-progress">' +
                '<div class="flex-between" style="font-size:12px">' +
                '<span class="status-text ' + UI.getStatusClass(p.status) + '">' + esc(window.MaxOneI18n.getStatusLabel(p.status)) + '</span>' +
                '<span class="tabular" style="font-weight:600">' + p.progress + '%</span>' +
                '</div>' +
                '<div class="progress-track"><div class="progress-fill ' + UI.getProgressClass(p.status) + '" data-progress="' + p.progress + '"></div></div>' +
                '</div>' +
                '</div>' +
                '</button>'
              );
            })
            .join('') +
          '</div>'
        : '<div class="card dropdown-empty">' + esc(t('companyNoProjects')) + '</div>';
    } else if (detailState.tab === 'staff') {
      tabBody = ov.staff.length
        ? '<div class="grid-3">' +
          ov.staff
            .map(function (u) {
              var tasks = window.MaxOneData.getTasksForUser(u.id);
              var open = tasks.filter(function (tk) { return !tk.done; }).length;
              return (
                '<article class="card member-card' + (u.status === 'inactive' ? ' is-inactive' : '') + '">' +
                '<div class="flex-center" style="gap:var(--space-1-5);margin-bottom:var(--space-1-5)">' +
                UI.renderAvatar(u, 'md') +
                '<div style="min-width:0">' +
                '<div class="hairline-title">' + esc(u.name) + '</div>' +
                '<div class="hairline-sub">' + esc(window.MaxOneI18n.itemLabel(u, 'jobTitleKey', 'jobTitle')) + '</div>' +
                '</div>' +
                '</div>' +
                '<div class="hairline-list">' +
                '<div class="hairline-row"><span class="text-muted">' + esc(t('role')) + '</span><span>' + esc(window.MaxOneI18n.getRoleLabel(u.roleKey)) + '</span></div>' +
                '<div class="hairline-row"><span class="text-muted">' + esc(t('email')) + '</span><span style="overflow:hidden;text-overflow:ellipsis">' + esc(u.email) + '</span></div>' +
                '<div class="hairline-row"><span class="text-muted">' + esc(t('tabTasks')) + '</span><span class="tabular">' + esc(t('memberTasksCount', { open: open, done: tasks.length - open })) + '</span></div>' +
                '</div>' +
                '</article>'
              );
            })
            .join('') +
          '</div>'
        : '<div class="card dropdown-empty">' + esc(t('companyNoStaff')) + '</div>';
    } else if (detailState.tab === 'finance') {
      tabBody = ov.transactions.length
        ? '<section class="card" style="padding:0;overflow:hidden"><div class="table-wrap"><table class="data-table responsive-table">' +
          '<thead><tr><th>' + esc(t('reference')) + '</th><th>' + esc(t('category')) + '</th><th>' + esc(t('status')) + '</th><th class="col-num">' + esc(t('date')) + '</th><th class="col-num">' + esc(t('amount')) + '</th></tr></thead>' +
          '<tbody>' +
          ov.transactions
            .map(function (tx) {
              var sign = tx.type === 'income' ? '+' : '−';
              return (
                '<tr>' +
                '<td class="cell-card-title"><div class="cell-primary">' + esc(window.MaxOneI18n.itemLabel(tx, 'labelKey', 'label')) + '</div><div class="cell-secondary tabular">' + esc(tx.ref) + '</div></td>' +
                '<td data-label="' + esc(t('category')) + '">' + esc(tx.categoryKey ? t(tx.categoryKey) : '—') + '</td>' +
                '<td data-label="' + esc(t('status')) + '"><span class="status-text ' + UI.getStatusClass(tx.status) + '">' + esc(window.MaxOneI18n.getStatusLabel(tx.status)) + '</span></td>' +
                '<td class="col-num" data-label="' + esc(t('date')) + '">' + esc(window.MaxOneI18n.formatDate(tx.date)) + '</td>' +
                '<td class="col-num" data-label="' + esc(t('amount')) + '" style="font-weight:600;color:' + (tx.type === 'income' ? 'var(--status-success)' : 'var(--text-primary)') + '">' + sign + esc(window.MaxOneI18n.formatCurrency(tx.amount)) + '</td>' +
                '</tr>'
              );
            })
            .join('') +
          '</tbody></table></div></section>'
        : '<div class="card dropdown-empty">' + esc(t('companyNoFinance')) + '</div>';
    } else if (detailState.tab === 'docs') {
      tabBody = ov.documents.length
        ? '<section class="card" style="padding:0;overflow:hidden"><div class="table-wrap"><table class="data-table responsive-table">' +
          '<thead><tr><th>' + esc(t('navDocuments')) + '</th><th>' + esc(t('category')) + '</th><th>' + esc(t('docExpiryDate')) + '</th><th class="col-num">' + esc(t('size')) + '</th></tr></thead>' +
          '<tbody>' +
          ov.documents
            .map(function (d) {
              return (
                '<tr>' +
                '<td class="cell-card-title"><div class="cell-primary">' + esc(window.MaxOneI18n.itemLabel(d, 'titleKey', 'title')) + '</div><div class="cell-secondary">' + esc(d.format) + '</div></td>' +
                '<td data-label="' + esc(t('category')) + '">' + esc(t(d.categoryKey)) + '</td>' +
                '<td data-label="' + esc(t('docExpiryDate')) + '">' + UI.renderExpiryLabel(d) + '</td>' +
                '<td class="col-num" data-label="' + esc(t('size')) + '">' + esc(d.size) + '</td>' +
                '</tr>'
              );
            })
            .join('') +
          '</tbody></table></div></section>'
        : '<div class="card dropdown-empty">' + esc(t('companyNoDocs')) + '</div>';
    }

    return (
      '<div class="mb-2">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-action="nav" data-route="companies">' +
      UI.icon('arrowLeft', 'icon-sm') +
      '<span>' + esc(t('backToCompanies')) + '</span>' +
      '</button>' +
      '</div>' +
      '<div class="page-header">' +
      '<div class="flex-center" style="gap:var(--space-2)">' +
      '<span class="company-monogram" style="width:52px;height:52px;font-size:16px">' + esc(c.code) + '</span>' +
      '<div>' +
      '<h2 class="page-title">' + esc(c.name) + '</h2>' +
      '<p class="page-subtitle">' + esc(sectorLabel) + ' · ' + esc(c.city || '—') + ' · ' + esc(t('nip')) + ': ' + esc(c.nip || '—') + '</p>' +
      '</div>' +
      '</div>' +
      (isPresident
        ? '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary" id="btn-edit-cur-company">' +
          UI.icon('edit', 'icon-sm') +
          '<span>' + esc(t('edit')) + '</span>' +
          '</button>' +
          '</div>'
        : '') +
      '</div>' +
      '<div class="company-isolation-banner">' +
      '<span>' + esc(t('companyIsolationNote', { name: c.name })) + '</span>' +
      (c.email ? '<span class="text-muted">' + esc(c.email) + (c.phone ? ' · ' + esc(c.phone) : '') + '</span>' : '') +
      '</div>' +
      '<div class="tabs-bar" role="tablist">' + tabsHtml + '</div>' +
      tabBody
    );
  }

  window.MaxOneViews.companies = function (user, param) {
    if (param && window.MaxOneData.getCompanyById(param)) {
      return renderCompanyDetail(param, user);
    }
    detailState.companyId = null;
    return renderCompaniesList(user);
  };

  window.MaxOneViews.companiesAfterRender = function (user, param) {
    var addBtn = document.getElementById('btn-add-company');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        openCompanyFormModal(user, null);
      });
    }

    var editBtns = document.querySelectorAll('[data-edit-company]');
    for (var i = 0; i < editBtns.length; i++) {
      editBtns[i].addEventListener('click', function (ev) {
        ev.stopPropagation();
        var cid = this.getAttribute('data-edit-company');
        var cmp = window.MaxOneData.getCompanyById(cid);
        if (cmp) openCompanyFormModal(user, cmp);
      });
    }

    var editCurBtn = document.getElementById('btn-edit-cur-company');
    if (editCurBtn && param) {
      editCurBtn.addEventListener('click', function () {
        var cmp = window.MaxOneData.getCompanyById(param);
        if (cmp) openCompanyFormModal(user, cmp);
      });
    }

    var tabBtns = document.querySelectorAll('[data-cmp-tab]');
    for (var j = 0; j < tabBtns.length; j++) {
      tabBtns[j].addEventListener('click', function () {
        detailState.tab = this.getAttribute('data-cmp-tab');
        window.MaxOneUI.render();
      });
    }
  };
})(window);

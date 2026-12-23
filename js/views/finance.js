/* MAX ONE — Part 4 Finance View (Add/Edit/Delete Income & Expenses, Categories, Monthly Chart, Filters) */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var finState = {
    companyId: 'all',
    type: 'all',
    categoryKey: 'all',
    search: ''
  };
  var lastFilteredTx = [];

  function renderMonthlyCashflowSvg(series) {
    var t = window.MaxOneI18n.t;
    var esc = window.MaxOneUI.esc;

    var width = 760;
    var height = 230;
    var padLeft = 52;
    var padRight = 16;
    var padTop = 16;
    var padBottom = 34;
    var innerW = width - padLeft - padRight;
    var innerH = height - padTop - padBottom;

    var maxVal = 100000;
    for (var i = 0; i < series.length; i++) {
      if (series[i].income > maxVal) maxVal = series[i].income;
      if (series[i].expenses > maxVal) maxVal = series[i].expenses;
    }
    var step = maxVal > 2000000 ? 1000000 : maxVal > 1000000 ? 500000 : 250000;
    var yMax = Math.ceil((maxVal * 1.08) / step) * step;
    if (yMax <= 0) yMax = 1000000;

    var ticks = 4;
    var gridHtml = '';
    for (var g = 0; g <= ticks; g++) {
      var val = (yMax / ticks) * g;
      var y = padTop + innerH - (val / yMax) * innerH;
      gridHtml +=
        '<line class="chart-gridline" x1="' + padLeft + '" y1="' + y.toFixed(1) + '" x2="' + (width - padRight) + '" y2="' + y.toFixed(1) + '" />' +
        '<text class="chart-axis-text" x="' + (padLeft - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' +
        esc(window.MaxOneI18n.formatCompactPLN(val)) +
        '</text>';
    }

    var groupW = innerW / series.length;
    var barW = Math.min(28, Math.max(12, Math.floor(groupW * 0.28)));
    var gap = 6;
    var barsHtml = '';

    for (var s = 0; s < series.length; s++) {
      var item = series[s];
      var cx = padLeft + groupW * s + groupW / 2;
      var incH = Math.max(2, (item.income / yMax) * innerH);
      var expH = Math.max(2, (item.expenses / yMax) * innerH);
      var monthLabel = window.MaxOneI18n.formatMonthShort(item.monthKey);

      barsHtml +=
        '<g class="chart-group" data-fin-month="' + esc(monthLabel) + '" data-fin-income="' + item.income + '" data-fin-expenses="' + item.expenses + '" tabindex="0">' +
        '<rect x="' + (padLeft + groupW * s).toFixed(1) + '" y="' + padTop + '" width="' + groupW.toFixed(1) + '" height="' + innerH + '" fill="transparent" />' +
        '<rect class="chart-bar" x="' + (cx - barW - gap / 2).toFixed(1) + '" y="' + (padTop + innerH - incH).toFixed(1) + '" width="' + barW + '" height="' + incH.toFixed(1) + '" rx="4" fill="#1D4ED8" />' +
        '<rect class="chart-bar" x="' + (cx + gap / 2).toFixed(1) + '" y="' + (padTop + innerH - expH).toFixed(1) + '" width="' + barW + '" height="' + expH.toFixed(1) + '" rx="4" fill="var(--chart-expense)" />' +
        '<text class="chart-axis-text" x="' + cx.toFixed(1) + '" y="' + (height - 10) + '" text-anchor="middle">' + esc(monthLabel) + '</text>' +
        '</g>';
    }

    return (
      '<div class="svg-chart-wrap" id="fin-chart-wrap">' +
      '<svg class="svg-chart" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + esc(t('financeChartTitle')) + '">' +
      gridHtml +
      barsHtml +
      '</svg>' +
      '<div class="chart-tooltip" id="fin-chart-tooltip" role="tooltip"></div>' +
      '</div>'
    );
  }

  function openTransactionModal(user, existingTx) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var isEdit = !!existingTx;

    var auth = window.MaxOneAuth;
    var visibleCompanies = auth.getVisibleCompanies(user);
    var scopedCompany = auth.getScopedCompanyId(finState.companyId, user);
    var curType = isEdit ? existingTx.type : 'expense';
    var curLabel = isEdit ? window.MaxOneI18n.itemLabel(existingTx, 'labelKey', 'label') : '';
    var curRef = isEdit ? existingTx.ref : '';
    var curAmount = isEdit ? existingTx.amount : '';
    var curDate = isEdit ? existingTx.date : window.MaxOneData.todayIso();
    var curStatus = isEdit ? existingTx.status : 'pending';
    var curCmp = isEdit
      ? existingTx.companyId
      : scopedCompany !== 'all'
      ? scopedCompany
      : (visibleCompanies[0] && visibleCompanies[0].id) || data.companies[0].id;
    var curPrj = isEdit ? (existingTx.projectId || '') : '';
    var curCat = isEdit ? (existingTx.categoryKey || 'finCatServices') : 'finCatServices';

    var cmpOptions = visibleCompanies
      .map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (c.id === curCmp ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      })
      .join('');

    var catOptions = window.MaxOneData.FINANCE_CATEGORIES
      .map(function (cat) {
        return '<option value="' + esc(cat.key) + '"' + (cat.key === curCat ? ' selected' : '') + '>' + esc(t(cat.key)) + '</option>';
      })
      .join('');

    function buildProjectOptions(companyId, selectedId) {
      var list = data.projects.filter(function (p) { return p.companyId === companyId; });
      return (
        '<option value="">' + esc(t('financeNoProject')) + '</option>' +
        list
          .map(function (p) {
            return (
              '<option value="' + esc(p.id) + '"' + (p.id === selectedId ? ' selected' : '') + '>' +
              esc(window.MaxOneI18n.itemLabel(p, 'nameKey', 'name')) +
              '</option>'
            );
          })
          .join('')
      );
    }

    UI.openModal({
      title: isEdit ? t('financeEditTxTitle') : t('financeNewTxTitle'),
      wide: true,
      bodyHtml:
        '<form id="fin-tx-form" class="modal-form">' +
        '<div id="fin-form-error"></div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="tx-type">' + esc(t('txColType')) + '</label>' +
        '<select id="tx-type" class="select-input">' +
        '<option value="income"' + (curType === 'income' ? ' selected' : '') + '>' + esc(t('txTypeIncome')) + '</option>' +
        '<option value="expense"' + (curType === 'expense' ? ' selected' : '') + '>' + esc(t('txTypeExpense')) + '</option>' +
        '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tx-status">' + esc(t('status')) + '</label>' +
        '<select id="tx-status" class="select-input">' +
        '<option value="paid"' + (curStatus === 'paid' ? ' selected' : '') + '>' + esc(t('statusPaid')) + '</option>' +
        '<option value="pending"' + (curStatus === 'pending' ? ' selected' : '') + '>' + esc(t('statusPending')) + '</option>' +
        '<option value="overdue"' + (curStatus === 'overdue' ? ' selected' : '') + '>' + esc(t('statusOverdue')) + '</option>' +
        '</select>' +
        '</div>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tx-label">' + esc(t('txLabelField')) + '</label>' +
        '<input id="tx-label" class="input" type="text" value="' + esc(curLabel) + '" placeholder="' + esc(t('txLabelPlaceholder')) + '" required />' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="tx-amount">' + esc(t('amount')) + ' (PLN)</label>' +
        '<input id="tx-amount" class="input tabular" type="number" min="1" step="100" value="' + esc(curAmount) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tx-date">' + esc(t('date')) + '</label>' +
        '<input id="tx-date" class="input tabular" type="date" value="' + esc(curDate) + '" />' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="tx-company">' + esc(t('company')) + '</label>' +
        '<select id="tx-company" class="select-input">' + cmpOptions + '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tx-project">' + esc(t('financeOptionalProject')) + '</label>' +
        '<select id="tx-project" class="select-input">' + buildProjectOptions(curCmp, curPrj) + '</select>' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="tx-category">' + esc(t('category')) + '</label>' +
        '<select id="tx-category" class="select-input">' + catOptions + '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tx-ref">' + esc(t('txRefField')) + '</label>' +
        '<input id="tx-ref" class="input tabular" type="text" value="' + esc(curRef) + '" placeholder="FV/2026/..." />' +
        '</div>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="fin-tx-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function () {
        var cmpSel = document.getElementById('tx-company');
        var prjSel = document.getElementById('tx-project');
        if (cmpSel && prjSel) {
          cmpSel.addEventListener('change', function () {
            prjSel.innerHTML = buildProjectOptions(cmpSel.value, '');
          });
        }
        var labelEl = document.getElementById('tx-label');
        if (labelEl) labelEl.focus();

        document.getElementById('fin-tx-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var label = (labelEl.value || '').trim();
          var amount = Number(document.getElementById('tx-amount').value);
          if (!label) {
            document.getElementById('fin-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          if (!amount || amount <= 0) {
            document.getElementById('fin-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationAmount')) + '</div>';
            return;
          }
          var payload = {
            type: document.getElementById('tx-type').value,
            status: document.getElementById('tx-status').value,
            label: label,
            amount: amount,
            date: document.getElementById('tx-date').value || window.MaxOneData.todayIso(),
            companyId: cmpSel.value,
            projectId: prjSel.value || null,
            categoryKey: document.getElementById('tx-category').value,
            ref: document.getElementById('tx-ref').value
          };
          if (isEdit) {
            window.MaxOneData.updateTransaction(existingTx.id, payload, user.id);
          } else {
            window.MaxOneData.addTransaction(payload, user.id);
          }
          UI.closeModal();
          UI.toast(t('txSavedToast'));
          UI.render();
        });
      }
    });
  }

  window.MaxOneViews.finance = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var auth = window.MaxOneAuth;
    var isPresident = auth.isPresident(user);
    var canManage = auth.can('manageFinance', user);
    var canExport = auth.can('exportData', user);
    var visibleCompanies = auth.getVisibleCompanies(user);
    var scopedCompany = auth.getScopedCompanyId(finState.companyId, user);
    var visibleTx = auth.getVisibleTransactions(user, scopedCompany);

    var q = finState.search.trim().toLowerCase();
    var filtered = visibleTx.filter(function (tx) {
      if (finState.type !== 'all' && tx.type !== finState.type) return false;
      if (finState.categoryKey !== 'all' && tx.categoryKey !== finState.categoryKey) return false;
      if (q) {
        var lbl = window.MaxOneI18n.itemLabel(tx, 'labelKey', 'label').toLowerCase();
        var ref = String(tx.ref || '').toLowerCase();
        if (lbl.indexOf(q) === -1 && ref.indexOf(q) === -1) return false;
      }
      return true;
    });
    lastFilteredTx = filtered;

    var totalIncome = 0;
    var totalExpense = 0;
    var pendingCount = 0;
    for (var i = 0; i < filtered.length; i++) {
      if (filtered[i].type === 'income') totalIncome += filtered[i].amount;
      else totalExpense += filtered[i].amount;
      if (filtered[i].status === 'pending' || filtered[i].status === 'overdue') pendingCount++;
    }

    var cmpOptions =
      '<option value="all"' + (scopedCompany === 'all' ? ' selected' : '') + '>' + esc(t('allCompanies')) + '</option>' +
      visibleCompanies
        .map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (scopedCompany === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
        })
        .join('');

    var catOptions =
      '<option value="all"' + (finState.categoryKey === 'all' ? ' selected' : '') + '>' + esc(t('financeAllCategories')) + '</option>' +
      window.MaxOneData.FINANCE_CATEGORIES
        .map(function (cat) {
          return '<option value="' + esc(cat.key) + '"' + (finState.categoryKey === cat.key ? ' selected' : '') + '>' + esc(t(cat.key)) + '</option>';
        })
        .join('');

    var rowsHtml = filtered.length
      ? filtered
          .map(function (tx) {
            var company = window.MaxOneData.getCompanyById(tx.companyId);
            var project = tx.projectId ? window.MaxOneData.getProjectById(tx.projectId) : null;
            var prefix = tx.type === 'income' ? '+' : '−';
            return (
              '<tr>' +
              '<td class="cell-card-title">' +
              '<div class="cell-primary">' + esc(window.MaxOneI18n.itemLabel(tx, 'labelKey', 'label')) + '</div>' +
              '<div class="cell-secondary tabular">' +
              esc(tx.ref) +
              (company ? ' · ' + esc(company.name) : '') +
              (project ? ' · ' + esc(window.MaxOneI18n.itemLabel(project, 'nameKey', 'name')) : '') +
              '</div>' +
              '</td>' +
              '<td data-label="' + esc(t('txColType')) + '">' + esc(tx.type === 'income' ? t('txTypeIncome') : t('txTypeExpense')) + '</td>' +
              '<td data-label="' + esc(t('category')) + '">' + esc(tx.categoryKey ? t(tx.categoryKey) : '—') + '</td>' +
              '<td data-label="' + esc(t('status')) + '">' +
              '<span class="status-text ' + UI.getStatusClass(tx.status) + '">' + esc(window.MaxOneI18n.getStatusLabel(tx.status)) + '</span>' +
              '</td>' +
              '<td class="col-num" data-label="' + esc(t('date')) + '">' +
              '<div>' + esc(window.MaxOneI18n.formatDate(tx.date)) + '</div>' +
              '</td>' +
              '<td class="col-num" data-label="' + esc(t('amount')) + '" style="font-weight:600;color:' + (tx.type === 'income' ? 'var(--status-success)' : 'var(--text-primary)') + '">' +
              prefix + esc(window.MaxOneI18n.formatCurrency(tx.amount)) +
              '</td>' +
              (canManage
                ? '<td class="col-num" data-label="' + esc(t('actions')) + '">' +
                  '<div class="row-actions">' +
                  '<button type="button" class="icon-btn" data-edit-tx="' + esc(tx.id) + '" aria-label="' + esc(t('edit')) + '" title="' + esc(t('edit')) + '">' + UI.icon('edit', 'icon-sm') + '</button>' +
                  '<button type="button" class="icon-btn btn-danger-ghost" data-delete-tx="' + esc(tx.id) + '" aria-label="' + esc(t('delete')) + '" title="' + esc(t('delete')) + '">' + UI.icon('trash', 'icon-sm') + '</button>' +
                  '</div>' +
                  '</td>'
                : '') +
              '</tr>'
            );
          })
          .join('')
      : '<tr><td colspan="' + (canManage ? '7' : '6') + '"><div class="dropdown-empty">' + esc(t('financeEmpty')) + '</div></td></tr>';

    var series = window.MaxOneData.getMonthlySeries(scopedCompany);

    return (
      '<div class="page-header">' +
      '<div>' +
      '<h2 class="page-title">' + esc(t('navFinance')) + '</h2>' +
      '<p class="page-subtitle">' + esc(t('financeSubtitle')) + '</p>' +
      '</div>' +
      '<div class="page-actions">' +
      (canExport
        ? '<button type="button" class="btn btn-secondary" id="btn-export-finance-csv">' +
          UI.icon('download', 'icon-sm') +
          '<span>' + esc(t('exportFinanceCsv')) + '</span>' +
          '</button>'
        : '') +
      (canManage
        ? '<button type="button" class="btn btn-primary" id="btn-add-tx">' +
          UI.icon('plus', 'icon-sm') +
          '<span>' + esc(t('financeAddTxBtn')) + '</span>' +
          '</button>'
        : '') +
      '</div>' +
      '</div>' +
      '<div class="grid-3 mb-2">' +
      '<div class="card kpi-card">' +
      '<span class="kpi-label">' + esc(t('financeIncome')) + '</span>' +
      '<span class="kpi-value" data-count-to="' + totalIncome + '" data-count-type="currency">' + esc(window.MaxOneI18n.formatCurrency(totalIncome)) + '</span>' +
      '</div>' +
      '<div class="card kpi-card">' +
      '<span class="kpi-label">' + esc(t('financeExpense')) + '</span>' +
      '<span class="kpi-value" data-count-to="' + totalExpense + '" data-count-type="currency">' + esc(window.MaxOneI18n.formatCurrency(totalExpense)) + '</span>' +
      '</div>' +
      '<div class="card kpi-card">' +
      '<span class="kpi-label">' + esc(t('netProfit')) + '</span>' +
      '<span class="kpi-value" data-count-to="' + (totalIncome - totalExpense) + '" data-count-type="currency">' + esc(window.MaxOneI18n.formatCurrency(totalIncome - totalExpense)) + '</span>' +
      '<span class="kpi-meta">' + esc(t('financePendingSummary', { count: pendingCount })) + '</span>' +
      '</div>' +
      '</div>' +
      '<section class="card mb-2">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">' + esc(t('financeChartTitle')) + '</h3>' +
      '<p class="card-subtitle">' + esc(t('financeChartSub')) + '</p>' +
      '</div>' +
      '<div class="chart-legend">' +
      '<span class="legend-item"><span class="legend-swatch" style="background-color:#1D4ED8"></span>' + esc(t('chartLegendIncome')) + '</span>' +
      '<span class="legend-item"><span class="legend-swatch" style="background-color:var(--chart-expense)"></span>' + esc(t('chartLegendExpenses')) + '</span>' +
      '</div>' +
      '</div>' +
      renderMonthlyCashflowSvg(series) +
      '</section>' +
      '<div class="projects-toolbar">' +
      '<div class="projects-filters">' +
      '<div class="projects-search-wrap">' +
      '<span class="global-search-icon">' + UI.icon('search', 'icon-sm') + '</span>' +
      '<input id="fin-search-input" class="projects-search-input" type="search" value="' + esc(finState.search) + '" placeholder="' + esc(t('financeSearchPlaceholder')) + '" />' +
      '</div>' +
      (isPresident ? '<select id="fin-company-filter" class="select-input">' + cmpOptions + '</select>' : '') +
      '<select id="fin-type-filter" class="select-input">' +
      '<option value="all"' + (finState.type === 'all' ? ' selected' : '') + '>' + esc(t('financeAllTypes')) + '</option>' +
      '<option value="income"' + (finState.type === 'income' ? ' selected' : '') + '>' + esc(t('txTypeIncome')) + '</option>' +
      '<option value="expense"' + (finState.type === 'expense' ? ' selected' : '') + '>' + esc(t('txTypeExpense')) + '</option>' +
      '</select>' +
      '<select id="fin-cat-filter" class="select-input">' + catOptions + '</select>' +
      '</div>' +
      '</div>' +
      '<section class="card" style="padding:0;overflow:hidden">' +
      '<div class="table-wrap">' +
      '<table class="data-table responsive-table">' +
      '<thead>' +
      '<tr>' +
      '<th>' + esc(t('reference')) + '</th>' +
      '<th>' + esc(t('txColType')) + '</th>' +
      '<th>' + esc(t('category')) + '</th>' +
      '<th>' + esc(t('status')) + '</th>' +
      '<th class="col-num">' + esc(t('date')) + '</th>' +
      '<th class="col-num">' + esc(t('amount')) + '</th>' +
      (canManage ? '<th class="col-num">' + esc(t('actions')) + '</th>' : '') +
      '</tr>' +
      '</thead>' +
      '<tbody>' + rowsHtml + '</tbody>' +
      '</table>' +
      '</div>' +
      '</section>'
    );
  };

  window.MaxOneViews.financeAfterRender = function (user) {
    var UI = window.MaxOneUI;
    var t = window.MaxOneI18n.t;

    var exportBtn = document.getElementById('btn-export-finance-csv');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        if (!lastFilteredTx.length) {
          UI.toast(t('exportEmptyToast'));
          return;
        }
        window.MaxOneExport.exportFinanceCsv(lastFilteredTx);
        UI.toast(t('exportSuccessCsv'));
      });
    }

    var addBtn = document.getElementById('btn-add-tx');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        openTransactionModal(user, null);
      });
    }

    var searchEl = document.getElementById('fin-search-input');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        var pos = searchEl.selectionStart;
        finState.search = searchEl.value;
        UI.render();
        var nextEl = document.getElementById('fin-search-input');
        if (nextEl) {
          nextEl.focus();
          try { nextEl.setSelectionRange(pos, pos); } catch (e) {}
        }
      });
    }

    var cmpEl = document.getElementById('fin-company-filter');
    if (cmpEl) {
      cmpEl.addEventListener('change', function () {
        finState.companyId = cmpEl.value;
        UI.render();
      });
    }

    var typeEl = document.getElementById('fin-type-filter');
    if (typeEl) {
      typeEl.addEventListener('change', function () {
        finState.type = typeEl.value;
        UI.render();
      });
    }

    var catEl = document.getElementById('fin-cat-filter');
    if (catEl) {
      catEl.addEventListener('change', function () {
        finState.categoryKey = catEl.value;
        UI.render();
      });
    }

    var editBtns = document.querySelectorAll('[data-edit-tx]');
    for (var i = 0; i < editBtns.length; i++) {
      editBtns[i].addEventListener('click', function () {
        var tx = window.MaxOneData.getTransactionById(this.getAttribute('data-edit-tx'));
        if (tx) openTransactionModal(user, tx);
      });
    }

    var delBtns = document.querySelectorAll('[data-delete-tx]');
    for (var j = 0; j < delBtns.length; j++) {
      delBtns[j].addEventListener('click', function () {
        var tx = window.MaxOneData.getTransactionById(this.getAttribute('data-delete-tx'));
        if (!tx) return;
        UI.confirmModal({
          title: t('financeDeleteTxTitle'),
          body: t('financeDeleteTxBody', { name: window.MaxOneI18n.itemLabel(tx, 'labelKey', 'label') }),
          confirmLabel: t('delete'),
          onConfirm: function () {
            window.MaxOneData.deleteTransaction(tx.id, user.id);
            UI.toast(t('txDeletedToast'));
            UI.render();
          }
        });
      });
    }

    // Hover tooltip on monthly chart
    var chartWrap = document.getElementById('fin-chart-wrap');
    var tooltip = document.getElementById('fin-chart-tooltip');
    if (chartWrap && tooltip) {
      var groups = chartWrap.querySelectorAll('.chart-group');
      function showTip(grp) {
        var month = grp.getAttribute('data-fin-month');
        var inc = Number(grp.getAttribute('data-fin-income')) || 0;
        var exp = Number(grp.getAttribute('data-fin-expenses')) || 0;
        tooltip.innerHTML =
          '<div style="font-weight:600;margin-bottom:2px">' + UI.esc(month) + '</div>' +
          '<div>' + UI.esc(t('chartLegendIncome')) + ': ' + UI.esc(window.MaxOneI18n.formatCurrency(inc)) + '</div>' +
          '<div>' + UI.esc(t('chartLegendExpenses')) + ': ' + UI.esc(window.MaxOneI18n.formatCurrency(exp)) + '</div>';
        var wrapRect = chartWrap.getBoundingClientRect();
        var grpRect = grp.getBoundingClientRect();
        var left = Math.max(84, Math.min(wrapRect.width - 84, grpRect.left - wrapRect.left + grpRect.width / 2));
        tooltip.style.left = left + 'px';
        tooltip.style.top = '10px';
        tooltip.classList.add('is-visible');
      }
      function hideTip() { tooltip.classList.remove('is-visible'); }
      for (var k = 0; k < groups.length; k++) {
        (function (grp) {
          grp.addEventListener('mouseenter', function () { showTip(grp); });
          grp.addEventListener('mouseleave', hideTip);
          grp.addEventListener('focus', function () { showTip(grp); });
          grp.addEventListener('blur', hideTip);
        })(groups[k]);
      }
    }
  };
})(window);

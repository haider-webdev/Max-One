/* MAX ONE — Part 5 Reports View (Auto-Generated Daily/Weekly Snapshots, PDF & CSV Export, Role Scoping) */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var viewState = {
    type: 'daily', // 'daily' | 'weekly'
    companyId: 'all',
    commentDraft: ''
  };

  function getReportById(id) {
    var data = window.MaxOneData.load();
    var list = Array.isArray(data.reports) ? data.reports : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function openEditCommentModal(report) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var currentComment = report.commentKey ? t(report.commentKey) : report.comment || '';

    UI.openModal({
      title: t('reportEditCommentTitle'),
      bodyHtml:
        '<form id="rep-comment-form" class="modal-form">' +
        '<div class="field">' +
        '<label class="field-label" for="rep-edit-comment-input">' +
        esc(t('reportCommentLabel')) +
        '</label>' +
        '<textarea id="rep-edit-comment-input" class="textarea" rows="4" placeholder="' +
        esc(t('reportCommentPlaceholder')) +
        '">' +
        esc(currentComment) +
        '</textarea>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
        esc(t('cancel')) +
        '</button>' +
        '<button type="submit" form="rep-comment-form" class="btn btn-primary">' +
        esc(t('save')) +
        '</button>',
      onMount: function () {
        var input = document.getElementById('rep-edit-comment-input');
        if (input) input.focus();
        var form = document.getElementById('rep-comment-form');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          window.MaxOneData.updateReportComment(report.id, input ? input.value : '');
          UI.closeModal();
          UI.toast(t('reportCommentUpdatedToast'));
          UI.render();
        });
      }
    });
  }

  function computeScopedSnapshot(user, companyId) {
    var auth = window.MaxOneAuth;
    var today = window.MaxOneData.todayIso();
    var base = window.MaxOneData.buildAutoReport(viewState.type, companyId).snapshot;
    var projects = auth.getVisibleProjects(user, companyId);
    var tasks = auth.getVisibleTasks(user, companyId);
    var approvals = auth.getVisibleApprovals(user, companyId).filter(function (a) {
      return a.status === 'pending';
    });
    var docs = auth.getVisibleDocuments(user, companyId).filter(function (d) {
      var st = window.MaxOneData.getDocumentExpiryState(d).state;
      return st === 'expiring' || st === 'expired';
    });

    var done = 0;
    var overdue = 0;
    for (var i = 0; i < tasks.length; i++) {
      var isDone = tasks[i].done || tasks[i].status === 'done';
      if (isDone) done++;
      else if (tasks[i].dueDate && tasks[i].dueDate < today) overdue++;
    }

    return {
      income: base.income,
      expenses: base.expenses,
      netResult: base.netResult,
      activeProjects: projects.filter(function (p) { return p.status !== 'completed'; }).length,
      doneTasks: done,
      openTasks: tasks.length - done,
      overdueTasks: overdue,
      pendingApprovals: approvals.length,
      expiringDocs: docs.length
    };
  }

  function renderSnapshotGrid(snap, canFinance) {
    var t = window.MaxOneI18n.t;
    var esc = window.MaxOneUI.esc;
    var fmt = window.MaxOneI18n.formatCurrency;
    var cards = [];
    if (canFinance) {
      cards.push(
        { label: t('kpiIncome'), value: fmt(snap.income), cls: '' },
        { label: t('kpiExpenses'), value: fmt(snap.expenses), cls: '' },
        {
          label: t('kpiNet'),
          value: fmt(snap.netResult),
          cls: snap.netResult < 0 ? 'style="color:var(--status-danger)"' : ''
        }
      );
    }
    cards.push(
      { label: t('kpiProjects'), value: String(snap.activeProjects), cls: '' },
      { label: t('colDone'), value: String(snap.doneTasks), cls: '' },
      { label: t('reportOpenTasks'), value: String(snap.openTasks), cls: '' },
      {
        label: t('reportOverdueTasks'),
        value: String(snap.overdueTasks),
        cls: snap.overdueTasks > 0 ? 'style="color:var(--status-danger)"' : ''
      },
      { label: t('reportPendingApprovals'), value: String(snap.pendingApprovals), cls: '' },
      {
        label: t('reportExpiringDocs'),
        value: String(snap.expiringDocs),
        cls: snap.expiringDocs > 0 ? 'style="color:var(--status-warning)"' : ''
      }
    );

    return (
      '<div class="report-snapshot-grid">' +
      cards
        .map(function (c) {
          return (
            '<div class="breakdown-stat">' +
            '<div class="breakdown-stat-value" ' +
            c.cls +
            '>' +
            esc(c.value) +
            '</div>' +
            '<div class="breakdown-stat-label">' +
            esc(c.label) +
            '</div>' +
            '</div>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  window.MaxOneViews.reports = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var auth = window.MaxOneAuth;
    var esc = UI.esc;
    var fmt = window.MaxOneI18n.formatCurrency;
    var isPresident = auth.isPresident(user);
    var isEmployee = auth.isEmployee(user);
    var canFinance = auth.can('viewFinance', user);
    var canExport = auth.can('exportData', user);
    var canSubmit = auth.can('submitReports', user);

    if (isEmployee) viewState.type = 'daily';

    var scopedCompanyId = auth.getScopedCompanyId(viewState.companyId, user);
    if (scopedCompanyId !== 'all' && !window.MaxOneData.getCompanyById(scopedCompanyId)) {
      scopedCompanyId = 'all';
    }
    viewState.companyId = scopedCompanyId;

    var snapshot = computeScopedSnapshot(user, scopedCompanyId);
    var today = window.MaxOneData.todayIso();

    var visibleCompanies = auth.getVisibleCompanies(user);
    var companyOptions = isPresident
      ? '<option value="all"' +
        (scopedCompanyId === 'all' ? ' selected' : '') +
        '>' +
        esc(t('allCompanies')) +
        '</option>' +
        visibleCompanies
          .map(function (c) {
            return (
              '<option value="' +
              esc(c.id) +
              '"' +
              (scopedCompanyId === c.id ? ' selected' : '') +
              '>' +
              esc(c.name) +
              '</option>'
            );
          })
          .join('')
      : visibleCompanies
          .map(function (c) {
            return '<option value="' + esc(c.id) + '" selected>' + esc(c.name) + '</option>';
          })
          .join('');

    var historyList = auth.getVisibleReports(user);
    var historyHtml = historyList.length
      ? '<div class="stack-2">' +
        historyList
          .map(function (rep) {
            var cmp = rep.companyId === 'all' ? null : window.MaxOneData.getCompanyById(rep.companyId);
            var scopeLabel = cmp ? cmp.name : t('allCompanies');
            var author = window.MaxOneData.getUserById(rep.authorId);
            var typeLabel = rep.type === 'daily' ? t('reportTypeDaily') : t('reportTypeWeekly');
            var commentText = rep.commentKey ? t(rep.commentKey) : rep.comment || '';
            var snap = rep.snapshot || {};
            var canManageRep = isPresident || rep.authorId === user.id || auth.isManager(user);

            return (
              '<article class="report-history-card">' +
              '<div class="flex-between" style="flex-wrap:wrap;gap:8px">' +
              '<div>' +
              '<div class="flex-center" style="flex-wrap:wrap;gap:8px">' +
              '<span class="status-label ' +
              (rep.type === 'daily' ? 'status-review' : 'status-active') +
              '">' +
              esc(typeLabel) +
              '</span>' +
              '<strong style="font-size:14px;color:var(--text-primary)">' +
              esc(scopeLabel) +
              '</strong>' +
              '<span class="text-muted" style="font-size:12px">' +
              esc(window.MaxOneI18n.formatDate(rep.date)) +
              (author ? ' · ' + esc(author.name) : '') +
              '</span>' +
              '</div>' +
              '</div>' +
              (canManageRep
                ? '<div class="row-actions">' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-edit-report="' +
                  esc(rep.id) +
                  '" aria-label="' +
                  esc(t('reportEditCommentTitle')) +
                  '">' +
                  UI.icon('edit', 'icon-sm') +
                  '</button>' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-delete-report="' +
                  esc(rep.id) +
                  '" aria-label="' +
                  esc(t('delete')) +
                  '">' +
                  UI.icon('trash', 'icon-sm') +
                  '</button>' +
                  '</div>'
                : '') +
              '</div>' +
              '<div class="report-history-metrics tabular">' +
              (canFinance
                ? '<span><strong>' +
                  esc(t('kpiIncome')) +
                  ':</strong> ' +
                  esc(fmt(snap.income || 0)) +
                  '</span>' +
                  '<span><strong>' +
                  esc(t('kpiExpenses')) +
                  ':</strong> ' +
                  esc(fmt(snap.expenses || 0)) +
                  '</span>' +
                  '<span><strong>' +
                  esc(t('kpiNet')) +
                  ':</strong> ' +
                  esc(fmt(snap.netResult || 0)) +
                  '</span>'
                : '') +
              '<span><strong>' +
              esc(t('kpiProjects')) +
              ':</strong> ' +
              esc(String(snap.activeProjects || 0)) +
              '</span>' +
              '<span><strong>' +
              esc(t('colDone')) +
              ':</strong> ' +
              esc(String(snap.doneTasks || 0)) +
              '</span>' +
              '<span><strong>' +
              esc(t('reportOpenTasks')) +
              ':</strong> ' +
              esc(String(snap.openTasks || 0)) +
              '</span>' +
              '<span><strong>' +
              esc(t('reportOverdueTasks')) +
              ':</strong> ' +
              esc(String(snap.overdueTasks || 0)) +
              '</span>' +
              '<span><strong>' +
              esc(t('reportExpiringDocs')) +
              ':</strong> ' +
              esc(String(snap.expiringDocs || 0)) +
              '</span>' +
              '</div>' +
              (commentText
                ? '<div class="approval-comment">' + esc(commentText) + '</div>'
                : '') +
              '</article>'
            );
          })
          .join('') +
        '</div>'
      : '<p class="text-muted" style="margin:0;font-size:13px">' +
        esc(t('reportNoHistory')) +
        '</p>';

    // Summary bar charts (scoped by role)
    var revenueBars = '';
    if (canFinance) {
      var maxRevenue = 1;
      for (var i = 0; i < visibleCompanies.length; i++) {
        if (visibleCompanies[i].revenueYtd > maxRevenue) {
          maxRevenue = visibleCompanies[i].revenueYtd;
        }
      }
      revenueBars = visibleCompanies
        .map(function (c) {
          var pct = Math.round((c.revenueYtd / maxRevenue) * 100);
          return (
            '<div class="bar-row">' +
            '<div class="bar-row-head">' +
            '<span class="bar-row-label">' +
            esc(c.name) +
            '</span>' +
            '<span class="bar-row-value">' +
            esc(fmt(c.revenueYtd)) +
            '</span>' +
            '</div>' +
            '<div class="progress-track" style="height:10px">' +
            '<div class="progress-fill" data-progress="' +
            pct +
            '"></div>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');
    }

    var scopedProjects = auth.getVisibleProjects(user, scopedCompanyId);
    var budgetBars = scopedProjects
      .map(function (p) {
        var ratio = p.budget > 0 ? Math.round((p.spent / p.budget) * 100) : p.progress;
        var fillClass = canFinance
          ? (ratio > 100 ? 'is-danger' : ratio > 80 ? 'is-warning' : '')
          : UI.getProgressClass(p.status);
        var pctVal = canFinance ? ratio : p.progress;
        return (
          '<div class="bar-row">' +
          '<div class="bar-row-head">' +
          '<span class="bar-row-label">' +
          esc(window.MaxOneI18n.itemLabel(p, 'nameKey', 'name')) +
          '</span>' +
          '<span class="bar-row-value">' +
          pctVal +
          '%' +
          (canFinance ? ' · ' + esc(fmt(p.spent)) : '') +
          '</span>' +
          '</div>' +
          '<div class="progress-track" style="height:10px">' +
          '<div class="progress-fill ' +
          fillClass +
          '" data-progress="' +
          Math.min(100, pctVal) +
          '"></div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    var exportToolbar = canExport
      ? '<div class="export-bar">' +
        '<button type="button" class="btn btn-primary btn-sm" id="btn-export-pdf">' +
        UI.icon('download', 'icon-sm') +
        '<span>' +
        esc(t('exportPdfBtn')) +
        '</span>' +
        '</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-export-csv="reports">' +
        esc(t('exportReportsCsv')) +
        '</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-export-csv="projects">' +
        esc(t('exportProjectsCsv')) +
        '</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-export-csv="tasks">' +
        esc(t('exportTasksCsv')) +
        '</button>' +
        (canFinance
          ? '<button type="button" class="btn btn-secondary btn-sm" data-export-csv="finance">' +
            esc(t('exportFinanceCsv')) +
            '</button>'
          : '') +
        (auth.can('viewTeam', user)
          ? '<button type="button" class="btn btn-secondary btn-sm" data-export-csv="employees">' +
            esc(t('exportEmployeesCsv')) +
            '</button>'
          : '') +
        '</div>'
      : '';

    return (
      '<div class="page-header">' +
      '<div>' +
      '<h2 class="page-title">' +
      esc(t('navReports')) +
      '</h2>' +
      '<p class="page-subtitle">' +
      esc(t('reportsSubtitle')) +
      '</p>' +
      '</div>' +
      exportToolbar +
      '</div>' +

      (isEmployee
        ? '<div class="company-isolation-banner"><span>' + esc(t('employeeScopeNote')) + '</span></div>'
        : '') +

      '<section class="card mb-2">' +
      '<div class="card-header" style="flex-wrap:wrap;gap:12px">' +
      '<div>' +
      '<h3 class="card-title">' +
      esc(t('reportBuilderTitle')) +
      '</h3>' +
      '<p class="card-subtitle">' +
      esc(t(canFinance ? 'reportBuilderSub' : 'reportBuilderSubNoFinance')) +
      '</p>' +
      '</div>' +
      '<div class="flex-center" style="flex-wrap:wrap;gap:8px">' +
      '<div class="segmented" role="tablist">' +
      '<button type="button" data-rep-type="daily" class="' +
      (viewState.type === 'daily' ? 'is-active' : '') +
      '">' +
      esc(t('reportTypeDaily')) +
      '</button>' +
      (!isEmployee
        ? '<button type="button" data-rep-type="weekly" class="' +
          (viewState.type === 'weekly' ? 'is-active' : '') +
          '">' +
          esc(t('reportTypeWeekly')) +
          '</button>'
        : '') +
      '</div>' +
      (isPresident
        ? '<select id="rep-company-filter" class="select-input" aria-label="' +
          esc(t('company')) +
          '">' +
          companyOptions +
          '</select>'
        : '') +
      '</div>' +
      '</div>' +
      renderSnapshotGrid(snapshot, canFinance) +
      (canSubmit
        ? '<form id="rep-save-form" class="modal-form">' +
          '<div class="field">' +
          '<label class="field-label" for="rep-comment-input">' +
          esc(t('reportCommentLabel')) +
          '</label>' +
          '<textarea id="rep-comment-input" class="textarea" rows="3" placeholder="' +
          esc(t('reportCommentPlaceholder')) +
          '">' +
          esc(viewState.commentDraft) +
          '</textarea>' +
          '</div>' +
          '<div class="flex-between" style="flex-wrap:wrap;gap:8px">' +
          '<span class="text-muted" style="font-size:12px">' +
          esc(window.MaxOneI18n.formatDate(today)) +
          '</span>' +
          '<button type="submit" class="btn btn-primary">' +
          UI.icon('fileText', 'icon-sm') +
          '<span>' +
          esc(t('reportSaveBtn')) +
          '</span>' +
          '</button>' +
          '</div>' +
          '</form>'
        : '') +
      '</section>' +

      '<section class="card mb-2">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">' +
      esc(t('reportHistoryTitle')) +
      '</h3>' +
      '<p class="card-subtitle">' +
      esc(t('reportHistorySub')) +
      '</p>' +
      '</div>' +
      '<span class="text-muted tabular" style="font-size:13px">' +
      historyList.length +
      '</span>' +
      '</div>' +
      historyHtml +
      '</section>' +

      '<div class="' + (canFinance ? 'grid-2' : '') + '">' +
      (canFinance
        ? '<section class="card">' +
          '<div class="card-header">' +
          '<div>' +
          '<h3 class="card-title">' +
          esc(t('reportRevenueTitle')) +
          '</h3>' +
          '<p class="card-subtitle">' +
          esc(t('reportRevenueSub')) +
          '</p>' +
          '</div>' +
          '</div>' +
          '<div class="bar-chart">' +
          revenueBars +
          '</div>' +
          '</section>'
        : '') +
      '<section class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">' +
      esc(canFinance ? t('reportBudgetTitle') : t('dashProjectsSectionTitle')) +
      '</h3>' +
      '<p class="card-subtitle">' +
      esc(canFinance ? t('reportBudgetSub') : t('chartStatusSub')) +
      '</p>' +
      '</div>' +
      '</div>' +
      '<div class="bar-chart">' +
      (budgetBars || '<p class="text-muted" style="margin:0;font-size:13px">' + esc(t('companyNoProjects')) + '</p>') +
      '</div>' +
      '</section>' +
      '</div>'
    );
  };

  window.MaxOneViews.reportsAfterRender = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var auth = window.MaxOneAuth;
    var exp = window.MaxOneExport;

    var typeBtns = document.querySelectorAll('[data-rep-type]');
    for (var i = 0; i < typeBtns.length; i++) {
      typeBtns[i].addEventListener('click', function () {
        viewState.type = this.getAttribute('data-rep-type') === 'daily' ? 'daily' : 'weekly';
        UI.render();
      });
    }

    var cmpSel = document.getElementById('rep-company-filter');
    if (cmpSel) {
      cmpSel.addEventListener('change', function () {
        viewState.companyId = this.value || 'all';
        UI.render();
      });
    }

    var commentInput = document.getElementById('rep-comment-input');
    if (commentInput) {
      commentInput.addEventListener('input', function () {
        viewState.commentDraft = this.value;
      });
    }

    var saveForm = document.getElementById('rep-save-form');
    if (saveForm) {
      saveForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var scopedCompany = auth.getScopedCompanyId(viewState.companyId, user);
        var snap = computeScopedSnapshot(user, scopedCompany);
        window.MaxOneData.saveReport(
          {
            type: viewState.type,
            companyId: scopedCompany,
            comment: commentInput ? commentInput.value : viewState.commentDraft,
            snapshot: snap
          },
          user ? user.id : 'usr-president'
        );
        viewState.commentDraft = '';
        UI.toast(t('reportSavedToast'));
        UI.render();
      });
    }

    var pdfBtn = document.getElementById('btn-export-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', function () {
        var scopedCompany = auth.getScopedCompanyId(viewState.companyId, user);
        exp.exportReportPdf({
          user: user,
          type: viewState.type,
          companyId: scopedCompany,
          comment: commentInput ? commentInput.value : viewState.commentDraft
        });
        UI.toast(t('exportSuccessPdf'));
      });
    }

    var csvBtns = document.querySelectorAll('[data-export-csv]');
    for (var c = 0; c < csvBtns.length; c++) {
      csvBtns[c].addEventListener('click', function () {
        var kind = this.getAttribute('data-export-csv');
        var scopedCompany = auth.getScopedCompanyId(viewState.companyId, user);
        if (kind === 'reports') {
          var reps = auth.getVisibleReports(user);
          if (!reps.length) return UI.toast(t('exportEmptyToast'));
          exp.exportReportsCsv(reps);
        } else if (kind === 'projects') {
          var prjs = auth.getVisibleProjects(user, scopedCompany);
          if (!prjs.length) return UI.toast(t('exportEmptyToast'));
          exp.exportProjectsCsv(prjs);
        } else if (kind === 'tasks') {
          var tks = auth.getVisibleTasks(user, scopedCompany);
          if (!tks.length) return UI.toast(t('exportEmptyToast'));
          exp.exportTasksCsv(tks);
        } else if (kind === 'finance') {
          var txs = auth.getVisibleTransactions(user, scopedCompany);
          if (!txs.length) return UI.toast(t('exportEmptyToast'));
          exp.exportFinanceCsv(txs);
        } else if (kind === 'employees') {
          var usrs = auth.getVisibleUsers(user, scopedCompany);
          if (!usrs.length) return UI.toast(t('exportEmptyToast'));
          exp.exportEmployeesCsv(usrs);
        }
        UI.toast(t('exportSuccessCsv'));
      });
    }

    var editBtns = document.querySelectorAll('[data-edit-report]');
    for (var j = 0; j < editBtns.length; j++) {
      editBtns[j].addEventListener('click', function () {
        var rep = getReportById(this.getAttribute('data-edit-report'));
        if (rep) openEditCommentModal(rep);
      });
    }

    var delBtns = document.querySelectorAll('[data-delete-report]');
    for (var k = 0; k < delBtns.length; k++) {
      delBtns[k].addEventListener('click', function () {
        var rid = this.getAttribute('data-delete-report');
        UI.confirmModal({
          title: t('reportDeleteTitle'),
          body: t('reportDeleteBody'),
          confirmLabel: t('delete'),
          onConfirm: function () {
            window.MaxOneData.deleteReport(rid);
            UI.toast(t('reportDeletedToast'));
            UI.render();
          }
        });
      });
    }
  };
})(window);

/* MAX ONE — Dashboard View (Part 2 Full Interactive Executive Workspace) */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var showCompletedTasks = false;
  var selectedTaskIds = {};

  function getSelectedCompanyId(user) {
    var auth = window.MaxOneAuth;
    var data = window.MaxOneData.load();
    var saved = (data.preferences && data.preferences.dashboardCompanyId) || 'all';
    if (!auth.isPresident(user)) {
      return auth.getScopedCompanyId(saved, user);
    }
    if (saved === 'all') return 'all';
    return window.MaxOneData.getCompanyById(saved) ? saved : 'all';
  }

  function renderCashflowSvg(series) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;

    var width = 620;
    var height = 248;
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
    // Round up cleanly to nice gridline step
    var step = maxVal > 2000000 ? 1000000 : maxVal > 1000000 ? 500000 : 250000;
    var yMax = Math.ceil((maxVal * 1.08) / step) * step;
    if (yMax <= 0) yMax = 1000000;

    var ticks = 4;
    var gridHtml = '';
    for (var g = 0; g <= ticks; g++) {
      var val = (yMax / ticks) * g;
      var y = padTop + innerH - (val / yMax) * innerH;
      gridHtml +=
        '<line class="chart-gridline" x1="' +
        padLeft +
        '" y1="' +
        y.toFixed(1) +
        '" x2="' +
        (width - padRight) +
        '" y2="' +
        y.toFixed(1) +
        '" />' +
        '<text class="chart-axis-text" x="' +
        (padLeft - 8) +
        '" y="' +
        (y + 4).toFixed(1) +
        '" text-anchor="end">' +
        esc(window.MaxOneI18n.formatCompactPLN(val)) +
        '</text>';
    }

    var groupW = innerW / series.length;
    var barW = Math.min(26, Math.max(12, Math.floor(groupW * 0.28)));
    var gap = 6;
    var barsHtml = '';

    for (var s = 0; s < series.length; s++) {
      var item = series[s];
      var cx = padLeft + groupW * s + groupW / 2;
      var incH = Math.max(2, (item.income / yMax) * innerH);
      var expH = Math.max(2, (item.expenses / yMax) * innerH);
      var incY = padTop + innerH - incH;
      var expY = padTop + innerH - expH;
      var monthLabel = window.MaxOneI18n.formatMonthShort(item.monthKey);

      barsHtml +=
        '<g class="chart-group" data-chart-month="' +
        esc(monthLabel) +
        '" data-chart-income="' +
        item.income +
        '" data-chart-expenses="' +
        item.expenses +
        '" tabindex="0">' +
        '<rect x="' +
        (padLeft + groupW * s).toFixed(1) +
        '" y="' +
        padTop +
        '" width="' +
        groupW.toFixed(1) +
        '" height="' +
        innerH +
        '" fill="transparent" />' +
        '<rect class="chart-bar" x="' +
        (cx - barW - gap / 2).toFixed(1) +
        '" y="' +
        incY.toFixed(1) +
        '" width="' +
        barW +
        '" height="' +
        incH.toFixed(1) +
        '" rx="4" fill="#1D4ED8" />' +
        '<rect class="chart-bar" x="' +
        (cx + gap / 2).toFixed(1) +
        '" y="' +
        expY.toFixed(1) +
        '" width="' +
        barW +
        '" height="' +
        expH.toFixed(1) +
        '" rx="4" fill="var(--chart-expense)" />' +
        '<text class="chart-axis-text" x="' +
        cx.toFixed(1) +
        '" y="' +
        (height - 10) +
        '" text-anchor="middle">' +
        esc(monthLabel) +
        '</text>' +
        '</g>';
    }

    return (
      '<div class="svg-chart-wrap" id="cashflow-chart-wrap">' +
      '<svg class="svg-chart" viewBox="0 0 ' +
      width +
      ' ' +
      height +
      '" role="img" aria-label="' +
      esc(t('chartCashflowTitle')) +
      '">' +
      gridHtml +
      barsHtml +
      '</svg>' +
      '<div class="chart-tooltip" id="cashflow-tooltip" role="tooltip"></div>' +
      '</div>'
    );
  }

  function renderStatusDonutSvg(projects) {
    var t = window.MaxOneI18n.t;
    var esc = window.MaxOneUI.esc;

    var counts = { active: 0, review: 0, overdue: 0, completed: 0 };
    for (var i = 0; i < projects.length; i++) {
      var st = projects[i].status;
      if (Object.prototype.hasOwnProperty.call(counts, st)) counts[st]++;
    }

    var segments = [
      { key: 'active', label: t('statusActive'), count: counts.active, color: '#1D4ED8' },
      { key: 'review', label: t('statusReview'), count: counts.review, color: '#D97706' },
      { key: 'overdue', label: t('statusOverdue'), count: counts.overdue, color: '#DC2626' },
      { key: 'completed', label: t('statusCompleted'), count: counts.completed, color: '#16A34A' }
    ];

    var total = projects.length;
    var r = 64;
    var strokeW = 20;
    var c = 2 * Math.PI * r;
    var offset = 0;
    var arcsHtml = '';

    if (total === 0) {
      arcsHtml =
        '<circle cx="84" cy="84" r="' +
        r +
        '" fill="none" stroke="var(--border-subtle)" stroke-width="' +
        strokeW +
        '" />';
    } else {
      for (var s = 0; s < segments.length; s++) {
        var seg = segments[s];
        if (seg.count === 0) continue;
        var dash = (seg.count / total) * c;
        arcsHtml +=
          '<circle cx="84" cy="84" r="' +
          r +
          '" fill="none" stroke="' +
          seg.color +
          '" stroke-width="' +
          strokeW +
          '" stroke-dasharray="' +
          dash.toFixed(2) +
          ' ' +
          (c - dash).toFixed(2) +
          '" stroke-dashoffset="' +
          (-offset).toFixed(2) +
          '" transform="rotate(-90 84 84)" />';
        offset += dash;
      }
    }

    var legendHtml = segments
      .map(function (seg) {
        var pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
        return (
          '<div class="donut-legend-row">' +
          '<span class="legend-item">' +
          '<span class="legend-swatch" style="background-color:' +
          seg.color +
          '"></span>' +
          '<span>' +
          esc(seg.label) +
          '</span>' +
          '</span>' +
          '<span class="tabular" style="font-weight:600;color:var(--text-primary)">' +
          seg.count +
          ' <span class="text-muted" style="font-weight:400">(' +
          pct +
          '%)</span></span>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<div class="donut-layout">' +
      '<div class="donut-wrap">' +
      '<svg viewBox="0 0 168 168" class="svg-chart" role="img" aria-label="' +
      esc(t('chartStatusTitle')) +
      '">' +
      '<circle cx="84" cy="84" r="' +
      r +
      '" fill="none" stroke="var(--bg-subtle)" stroke-width="' +
      strokeW +
      '" />' +
      arcsHtml +
      '</svg>' +
      '<div class="donut-center">' +
      '<span class="donut-center-value">' +
      total +
      '</span>' +
      '<span class="donut-center-label">' +
      esc(t('chartTotalProjectsLabel')) +
      '</span>' +
      '</div>' +
      '</div>' +
      '<div class="donut-legend">' +
      legendHtml +
      '</div>' +
      '</div>'
    );
  }

  function formatActivityMessage(entry) {
    return window.MaxOneUI.formatActivityMessage(entry);
  }

  function openNewProjectModal(user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var auth = window.MaxOneAuth;
    var visibleCompanies = auth.getVisibleCompanies(user);
    var visibleUsers = auth.getVisibleUsers(user);
    var selectedCompany = getSelectedCompanyId(user);
    var defaultCmp =
      selectedCompany === 'all'
        ? (visibleCompanies[0] && visibleCompanies[0].id) || data.companies[0].id
        : selectedCompany;
    var selectedCover = window.MaxOneData.PROJECT_COVERS[0];

    var cmpOptions = visibleCompanies
      .map(function (c) {
        return (
          '<option value="' +
          esc(c.id) +
          '"' +
          (c.id === defaultCmp ? ' selected' : '') +
          '>' +
          esc(c.name) +
          '</option>'
        );
      })
      .join('');

    var mgrOptions = visibleUsers
      .map(function (u) {
        return (
          '<option value="' +
          esc(u.id) +
          '"' +
          (u.id === user.id ? ' selected' : '') +
          '>' +
          esc(u.name) +
          '</option>'
        );
      })
      .join('');

    var coverButtons = window.MaxOneData.PROJECT_COVERS.map(function (url, idx) {
      return (
        '<button type="button" class="cover-option' +
        (idx === 0 ? ' is-selected' : '') +
        '" data-cover-url="' +
        esc(url) +
        '" aria-label="' +
        esc(t('modalProjectCover')) +
        ' ' +
        (idx + 1) +
        '">' +
        '<img src="' +
        esc(url) +
        '" alt="" referrerpolicy="no-referrer" onerror="this.remove()" />' +
        '</button>'
      );
    }).join('');

    UI.openModal({
      title: t('modalNewProjectTitle'),
      wide: true,
      bodyHtml:
        '<form id="qa-project-form" class="modal-form">' +
        '<div id="qa-form-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-prj-name">' +
        esc(t('modalProjectName')) +
        '</label>' +
        '<input id="qa-prj-name" class="input" type="text" placeholder="' +
        esc(t('modalProjectNamePlaceholder')) +
        '" required />' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="qa-prj-company">' +
        esc(t('company')) +
        '</label>' +
        '<select id="qa-prj-company" class="select-input">' +
        cmpOptions +
        '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-prj-manager">' +
        esc(t('owner')) +
        '</label>' +
        '<select id="qa-prj-manager" class="select-input">' +
        mgrOptions +
        '</select>' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="qa-prj-budget">' +
        esc(t('budget')) +
        ' (PLN)</label>' +
        '<input id="qa-prj-budget" class="input tabular" type="number" min="0" step="1000" value="350000" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-prj-due">' +
        esc(t('dueDate')) +
        '</label>' +
        '<input id="qa-prj-due" class="input tabular" type="date" value="' +
        esc(window.MaxOneData.isoOffsetDays(30)) +
        '" />' +
        '</div>' +
        '</div>' +
        '<div class="field">' +
        '<span class="field-label">' +
        esc(t('modalProjectCover')) +
        '</span>' +
        '<div class="cover-picker">' +
        coverButtons +
        '</div>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
        esc(t('cancel')) +
        '</button>' +
        '<button type="submit" form="qa-project-form" class="btn btn-primary">' +
        esc(t('save')) +
        '</button>',
      onMount: function (modalRoot) {
        var coverBtns = modalRoot.querySelectorAll('.cover-option');
        for (var i = 0; i < coverBtns.length; i++) {
          coverBtns[i].addEventListener('click', function () {
            selectedCover = this.getAttribute('data-cover-url');
            for (var j = 0; j < coverBtns.length; j++) {
              coverBtns[j].classList.toggle('is-selected', coverBtns[j] === this);
            }
          });
        }

        var form = document.getElementById('qa-project-form');
        var nameInput = document.getElementById('qa-prj-name');
        if (nameInput) nameInput.focus();

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var name = (nameInput.value || '').trim();
          if (!name) {
            document.getElementById('qa-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          window.MaxOneData.addProject(
            {
              name: name,
              companyId: document.getElementById('qa-prj-company').value,
              leadId: document.getElementById('qa-prj-manager').value,
              budget: document.getElementById('qa-prj-budget').value,
              dueDate: document.getElementById('qa-prj-due').value,
              coverUrl: selectedCover
            },
            user.id
          );
          UI.closeModal();
          UI.toast(t('projectCreatedToast'));
          UI.render();
        });
      }
    });
  }

  function openNewTaskModal(user, presetProjectId) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var auth = window.MaxOneAuth;
    var selectedCompany = getSelectedCompanyId(user);
    var availableProjects = auth.getVisibleProjects(user, selectedCompany);
    if (!availableProjects.length) availableProjects = auth.getVisibleProjects(user, 'all');
    if (!availableProjects.length) availableProjects = data.projects;

    var prjOptions = availableProjects
      .map(function (p) {
        var selected = presetProjectId && presetProjectId === p.id ? ' selected' : '';
        return (
          '<option value="' +
          esc(p.id) +
          '"' +
          selected +
          '>' +
          esc(window.MaxOneI18n.itemLabel(p, 'nameKey', 'name')) +
          '</option>'
        );
      })
      .join('');

    var userOptions = auth.getVisibleUsers(user, selectedCompany)
      .map(function (u) {
        return (
          '<option value="' +
          esc(u.id) +
          '"' +
          (u.id === user.id ? ' selected' : '') +
          '>' +
          esc(u.name) +
          '</option>'
        );
      })
      .join('');

    UI.openModal({
      title: t('modalNewTaskTitle'),
      bodyHtml:
        '<form id="qa-task-form" class="modal-form">' +
        '<div id="qa-form-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-tsk-title">' +
        esc(t('modalTaskTitle')) +
        '</label>' +
        '<input id="qa-tsk-title" class="input" type="text" placeholder="' +
        esc(t('modalTaskTitlePlaceholder')) +
        '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-tsk-project">' +
        esc(t('modalSelectProject')) +
        '</label>' +
        '<select id="qa-tsk-project" class="select-input">' +
        prjOptions +
        '</select>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="qa-tsk-assignee">' +
        esc(t('assignee')) +
        '</label>' +
        '<select id="qa-tsk-assignee" class="select-input">' +
        userOptions +
        '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-tsk-due">' +
        esc(t('dueDate')) +
        '</label>' +
        '<input id="qa-tsk-due" class="input tabular" type="date" value="' +
        esc(window.MaxOneData.isoOffsetDays(5)) +
        '" />' +
        '</div>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
        esc(t('cancel')) +
        '</button>' +
        '<button type="submit" form="qa-task-form" class="btn btn-primary">' +
        esc(t('save')) +
        '</button>',
      onMount: function () {
        var form = document.getElementById('qa-task-form');
        var titleInput = document.getElementById('qa-tsk-title');
        if (titleInput) titleInput.focus();

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var title = (titleInput.value || '').trim();
          if (!title) {
            document.getElementById('qa-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          window.MaxOneData.addTask(
            {
              title: title,
              projectId: document.getElementById('qa-tsk-project').value,
              assigneeId: document.getElementById('qa-tsk-assignee').value,
              dueDate: document.getElementById('qa-tsk-due').value
            },
            user.id
          );
          UI.closeModal();
          UI.toast(t('taskCreatedToast'));
          UI.render();
        });
      }
    });
  }

  function openAddExpenseModal(user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var visibleCompanies = window.MaxOneAuth.getVisibleCompanies(user);
    var selectedCompany = getSelectedCompanyId(user);
    var defaultCmp =
      selectedCompany === 'all'
        ? (visibleCompanies[0] && visibleCompanies[0].id) || data.companies[0].id
        : selectedCompany;

    var cmpOptions = visibleCompanies
      .map(function (c) {
        return (
          '<option value="' +
          esc(c.id) +
          '"' +
          (c.id === defaultCmp ? ' selected' : '') +
          '>' +
          esc(c.name) +
          '</option>'
        );
      })
      .join('');

    UI.openModal({
      title: t('modalAddExpenseTitle'),
      bodyHtml:
        '<form id="qa-expense-form" class="modal-form">' +
        '<div id="qa-form-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-exp-label">' +
        esc(t('modalExpenseLabel')) +
        '</label>' +
        '<input id="qa-exp-label" class="input" type="text" placeholder="' +
        esc(t('modalExpensePlaceholder')) +
        '" required />' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="qa-exp-amount">' +
        esc(t('modalExpenseAmount')) +
        '</label>' +
        '<input id="qa-exp-amount" class="input tabular" type="number" min="1" step="100" placeholder="25000" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-exp-date">' +
        esc(t('date')) +
        '</label>' +
        '<input id="qa-exp-date" class="input tabular" type="date" value="' +
        esc(window.MaxOneData.todayIso()) +
        '" />' +
        '</div>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-exp-company">' +
        esc(t('company')) +
        '</label>' +
        '<select id="qa-exp-company" class="select-input">' +
        cmpOptions +
        '</select>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
        esc(t('cancel')) +
        '</button>' +
        '<button type="submit" form="qa-expense-form" class="btn btn-primary">' +
        esc(t('save')) +
        '</button>',
      onMount: function () {
        var form = document.getElementById('qa-expense-form');
        var labelInput = document.getElementById('qa-exp-label');
        if (labelInput) labelInput.focus();

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var label = (labelInput.value || '').trim();
          var amount = Number(document.getElementById('qa-exp-amount').value);
          if (!label) {
            document.getElementById('qa-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          if (!amount || amount <= 0) {
            document.getElementById('qa-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationAmount')) + '</div>';
            return;
          }
          window.MaxOneData.addExpense(
            {
              label: label,
              amount: amount,
              companyId: document.getElementById('qa-exp-company').value,
              date: document.getElementById('qa-exp-date').value
            },
            user.id
          );
          UI.closeModal();
          UI.toast(t('expenseAddedToast'));
          UI.render();
        });
      }
    });
  }

  function openUploadDocModal(user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var visibleCompanies = window.MaxOneAuth.getVisibleCompanies(user);
    var selectedCompany = getSelectedCompanyId(user);
    var defaultCmp =
      selectedCompany === 'all'
        ? (visibleCompanies[0] && visibleCompanies[0].id) || data.companies[0].id
        : selectedCompany;

    var cmpOptions = visibleCompanies
      .map(function (c) {
        return (
          '<option value="' +
          esc(c.id) +
          '"' +
          (c.id === defaultCmp ? ' selected' : '') +
          '>' +
          esc(c.name) +
          '</option>'
        );
      })
      .join('');

    UI.openModal({
      title: t('modalUploadDocTitle'),
      bodyHtml:
        '<form id="qa-doc-form" class="modal-form">' +
        '<div id="qa-form-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-doc-file">' +
        esc(t('modalDocFile')) +
        '</label>' +
        '<input id="qa-doc-file" class="input" style="padding-top:9px" type="file" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-doc-title">' +
        esc(t('modalDocTitle')) +
        '</label>' +
        '<input id="qa-doc-title" class="input" type="text" placeholder="' +
        esc(t('modalDocTitlePlaceholder')) +
        '" required />' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="qa-doc-company">' +
        esc(t('company')) +
        '</label>' +
        '<select id="qa-doc-company" class="select-input">' +
        cmpOptions +
        '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="qa-doc-category">' +
        esc(t('category')) +
        '</label>' +
        '<select id="qa-doc-category" class="select-input">' +
        '<option value="docCatOperations">' + esc(t('docCatOperations')) + '</option>' +
        '<option value="docCatFinance">' + esc(t('docCatFinance')) + '</option>' +
        '<option value="docCatLegal">' + esc(t('docCatLegal')) + '</option>' +
        '<option value="docCatHR">' + esc(t('docCatHR')) + '</option>' +
        '</select>' +
        '</div>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
        esc(t('cancel')) +
        '</button>' +
        '<button type="submit" form="qa-doc-form" class="btn btn-primary">' +
        esc(t('save')) +
        '</button>',
      onMount: function () {
        var form = document.getElementById('qa-doc-form');
        var fileInput = document.getElementById('qa-doc-file');
        var titleInput = document.getElementById('qa-doc-title');
        var pickedFormat = 'PDF';
        var pickedSize = '1.2 MB';

        if (fileInput) {
          fileInput.addEventListener('change', function () {
            var file = fileInput.files && fileInput.files[0];
            if (!file) return;
            if (!titleInput.value.trim()) {
              titleInput.value = file.name.replace(/\.[^/.]+$/, '');
            }
            var ext = file.name.split('.').pop();
            if (ext && ext.length <= 5) pickedFormat = ext.toUpperCase();
            if (file.size >= 1048576) {
              pickedSize = (file.size / 1048576).toFixed(1) + ' MB';
            } else {
              pickedSize = Math.max(1, Math.round(file.size / 1024)) + ' KB';
            }
          });
        }

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var title = (titleInput.value || '').trim();
          if (!title) {
            document.getElementById('qa-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          window.MaxOneData.addDocument(
            {
              title: title,
              companyId: document.getElementById('qa-doc-company').value,
              categoryKey: document.getElementById('qa-doc-category').value,
              format: pickedFormat,
              size: pickedSize
            },
            user.id
          );
          UI.closeModal();
          UI.toast(t('docUploadedToast'));
          UI.render();
        });
      }
    });
  }

  window.MaxOneViews.openNewTaskModal = openNewTaskModal;

  window.MaxOneViews.dashboard = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var auth = window.MaxOneAuth;
    var companyId = getSelectedCompanyId(user);
    var todayStr = window.MaxOneData.todayIso();
    var isPresident = auth.isPresident(user);
    var canFinance = auth.can('viewFinance', user);
    var canManageProjects = auth.can('manageProjects', user);
    var canManageTasks = auth.can('manageTasks', user);
    var canManageFinance = auth.can('manageFinance', user);
    var canManageDocs = auth.can('manageDocuments', user);
    var canApprove = auth.can('approveItems', user);

    var stats = window.MaxOneData.getSummaryStats(companyId);
    var projects = auth.getVisibleProjects(user, companyId);
    var scopedTasks = auth.getVisibleTasks(user, companyId);
    var doneScopedCount = scopedTasks.filter(function (tk) { return tk.done || tk.status === 'done'; }).length;
    var activeScopedCount = projects.filter(function (p) { return p.status !== 'completed'; }).length;
    var monthlySeries = canFinance ? window.MaxOneData.getMonthlySeries(companyId) : [];
    var firstName = user && user.name ? user.name.split(' ')[0] : '';

    var marginPct =
      stats.totalRevenue > 0
        ? Math.round((stats.netResult / stats.totalRevenue) * 100)
        : 0;
    var expensePct =
      stats.totalRevenue > 0
        ? Math.round((stats.totalExpenses / stats.totalRevenue) * 100)
        : 0;

    var visibleCompanies = auth.getVisibleCompanies(user);
    var companyOptionsHtml =
      '<option value="all"' +
      (companyId === 'all' ? ' selected' : '') +
      '>' +
      esc(t('allCompanies')) +
      '</option>' +
      visibleCompanies
        .map(function (c) {
          return (
            '<option value="' +
            esc(c.id) +
            '"' +
            (companyId === c.id ? ' selected' : '') +
            '>' +
            esc(c.name) +
            '</option>'
          );
        })
        .join('');

    // Project Cards Grid (8 independent cards on All Companies view)
    var projectCardsHtml = projects.length
      ? projects
          .map(function (p) {
            var cmp = window.MaxOneData.getCompanyById(p.companyId);
            var mgr = window.MaxOneData.getUserById(p.leadId);
            var pTitle = window.MaxOneI18n.itemLabel(p, 'nameKey', 'name');
            var deadlineOverdue = p.openTasks > 0 && p.nextDeadline && p.nextDeadline < todayStr;
            return (
              '<button type="button" class="project-card" data-action="nav" data-route="projects" data-param="' +
              esc(p.id) +
              '">' +
              '<div class="project-cover">' +
              '<span class="project-cover-fallback" aria-hidden="true">' +
              esc(p.code) +
              '</span>' +
              '<img src="' +
              esc(p.coverUrl) +
              '" alt="' +
              esc(pTitle) +
              '" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()" />' +
              '</div>' +
              '<div class="project-card-body">' +
              '<div>' +
              '<h3 class="project-card-title">' +
              esc(pTitle) +
              '</h3>' +
              '<div class="project-card-company">' +
              esc(cmp ? cmp.name : '') +
              '</div>' +
              '</div>' +
              '<div class="project-card-manager">' +
              UI.renderAvatar(mgr, 'sm') +
              '<span class="manager-name">' +
              esc(mgr ? mgr.name : '—') +
              '</span>' +
              '</div>' +
              '<div class="project-card-progress">' +
              '<div class="flex-between" style="font-size:12px">' +
              '<span class="status-text ' +
              UI.getStatusClass(p.status) +
              '">' +
              esc(window.MaxOneI18n.getStatusLabel(p.status)) +
              '</span>' +
              '<span class="tabular" style="font-weight:600;color:var(--text-primary)">' +
              p.progress +
              '%</span>' +
              '</div>' +
              '<div class="progress-track">' +
              '<div class="progress-fill ' +
              UI.getProgressClass(p.status) +
              '" data-progress="' +
              p.progress +
              '"></div>' +
              '</div>' +
              '</div>' +
              '<div class="project-card-footer">' +
              '<span class="' +
              (deadlineOverdue ? 'project-deadline-overdue' : '') +
              ' tabular">' +
              esc(window.MaxOneI18n.formatRelativeDate(p.nextDeadline)) +
              '</span>' +
              '<span class="tabular">' +
              esc(t('tasksCount', { done: p.doneTasks, total: p.totalTasks })) +
              '</span>' +
              '</div>' +
              '</div>' +
              '</button>'
            );
          })
          .join('')
      : '<div class="card" style="grid-column:1 / -1;text-align:center;color:var(--text-muted)">' +
        esc(t('noProjectsInCompany')) +
        '</div>';

    // Upcoming tasks & deadlines filtered by selected company
    var projectMap = {};
    for (var pm = 0; pm < projects.length; pm++) {
      projectMap[projects[pm].id] = projects[pm];
    }

    var tasksFiltered = scopedTasks
      .filter(function (tk) {
        if (!projectMap[tk.projectId]) return false;
        return showCompletedTasks || !tk.done;
      })
      .sort(function (a, b) {
        if (a.done !== b.done) return a.done ? 1 : -1;
        return String(a.dueDate).localeCompare(String(b.dueDate));
      })
      .slice(0, 8);

    // Keep selection scoped to currently rendered tasks
    var visibleIds = {};
    for (var vi = 0; vi < tasksFiltered.length; vi++) {
      visibleIds[tasksFiltered[vi].id] = true;
    }
    var activeSelectedIds = Object.keys(selectedTaskIds).filter(function (id) {
      return selectedTaskIds[id] && visibleIds[id];
    });
    var allVisibleSelected =
      tasksFiltered.length > 0 && activeSelectedIds.length === tasksFiltered.length;

    var bulkBarHtml =
      canManageTasks && activeSelectedIds.length > 0
        ? '<div class="task-bulk-bar">' +
          '<span class="task-bulk-count">' +
          esc(t('bulkSelectedCount', { count: activeSelectedIds.length })) +
          '</span>' +
          '<div class="task-bulk-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" id="bulk-complete-btn">' +
          UI.icon('check', 'icon-sm') +
          '<span>' +
          esc(t('bulkCompleteBtn')) +
          '</span>' +
          '</button>' +
          (canManageProjects
            ? '<button type="button" class="btn btn-secondary btn-sm btn-danger-ghost" id="bulk-delete-btn">' +
              UI.icon('trash', 'icon-sm') +
              '<span>' +
              esc(t('bulkDeleteBtn')) +
              '</span>' +
              '</button>'
            : '') +
          '<button type="button" class="btn btn-ghost btn-sm" id="bulk-clear-btn">' +
          esc(t('clear')) +
          '</button>' +
          '</div>' +
          '</div>'
        : '';

    var selectAllRowHtml =
      canManageTasks && tasksFiltered.length
        ? '<div class="task-select-all-row">' +
          '<label>' +
          '<input type="checkbox" class="task-select-box" id="select-all-tasks-box"' +
          (allVisibleSelected ? ' checked' : '') +
          ' />' +
          '<span>' +
          esc(t('selectAllTasks')) +
          '</span>' +
          '</label>' +
          '</div>'
        : '';

    var tasksHtml = tasksFiltered.length
      ? bulkBarHtml +
        selectAllRowHtml +
        tasksFiltered
          .map(function (tk) {
            var prj = projectMap[tk.projectId];
            var assignee = window.MaxOneData.getUserById(tk.assigneeId);
            var isOverdue = !tk.done && tk.dueDate < todayStr;
            var isToday = !tk.done && tk.dueDate === todayStr;
            var isSelected = !!(selectedTaskIds[tk.id] && visibleIds[tk.id]);
            var dueCls = tk.done
              ? 'is-done'
              : isOverdue
              ? 'is-overdue'
              : isToday
              ? 'is-today'
              : '';
            var dueLabel = isOverdue
              ? t('statusOverdue') + ' · ' + window.MaxOneI18n.formatRelativeDate(tk.dueDate)
              : window.MaxOneI18n.formatRelativeDate(tk.dueDate);
            return (
              '<div class="task-row' +
              (tk.done ? ' is-done' : '') +
              (isSelected ? ' is-selected' : '') +
              '">' +
              (canManageTasks
                ? '<input type="checkbox" class="task-select-box" data-select-task="' +
                  esc(tk.id) +
                  '"' +
                  (isSelected ? ' checked' : '') +
                  ' aria-label="' +
                  esc(t('selectTaskLabel')) +
                  ': ' +
                  esc(window.MaxOneI18n.itemLabel(tk, 'titleKey', 'title')) +
                  '" />' +
                  '<button type="button" class="task-checkbox' +
                  (tk.done ? ' is-checked' : '') +
                  '" data-toggle-task="' +
                  esc(tk.id) +
                  '" aria-pressed="' +
                  tk.done +
                  '" title="' +
                  esc(t('markTaskDoneLabel')) +
                  '" aria-label="' +
                  esc(t('markTaskDoneLabel')) +
                  '">' +
                  (tk.done ? UI.icon('check', 'icon-sm') : '') +
                  '</button>'
                : '') +
              '<div class="task-body">' +
              '<div class="task-title">' +
              esc(window.MaxOneI18n.itemLabel(tk, 'titleKey', 'title')) +
              '</div>' +
              '<div class="task-meta">' +
              '<span>' +
              esc(prj ? window.MaxOneI18n.itemLabel(prj, 'nameKey', 'name') : '') +
              '</span>' +
              '<span class="meta-sep" aria-hidden="true">·</span>' +
              '<span>' +
              esc(assignee ? assignee.name : '') +
              '</span>' +
              '<span class="meta-sep" aria-hidden="true">·</span>' +
              '<span class="' +
              UI.getPriorityClass(tk.priority) +
              '">' +
              esc(window.MaxOneI18n.getPriorityLabel(tk.priority)) +
              '</span>' +
              '</div>' +
              '</div>' +
              '<div class="task-due ' +
              dueCls +
              '">' +
              esc(dueLabel) +
              '</div>' +
              '</div>'
            );
          })
          .join('')
      : '<div class="dropdown-empty">' + esc(t('noOpenTasks')) + '</div>';

    // Pending Approvals filtered by role & company
    var pendingApprovals = auth.getVisibleApprovals(user, companyId).filter(function (ap) {
      return ap.status === 'pending';
    });

    var approvalsHtml = pendingApprovals.length
      ? pendingApprovals
          .map(function (ap) {
            var requester = window.MaxOneData.getUserById(ap.requesterId);
            return (
              '<div class="approval-row">' +
              '<div class="hairline-main">' +
              '<div class="hairline-title">' +
              esc(window.MaxOneI18n.itemLabel(ap, 'titleKey', 'title')) +
              '</div>' +
              '<div class="hairline-sub">' +
              esc(window.MaxOneI18n.itemLabel(ap, 'metaKey', 'meta')) +
              (requester ? ' · ' + esc(requester.name) : '') +
              (canFinance && ap.amount > 0
                ? ' · ' + esc(window.MaxOneI18n.formatCurrency(ap.amount))
                : '') +
              '</div>' +
              '</div>' +
              (canApprove
                ? '<div class="approval-actions">' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-approval-id="' +
                  esc(ap.id) +
                  '" data-approval-decision="rejected">' +
                  esc(t('rejectBtn')) +
                  '</button>' +
                  '<button type="button" class="btn btn-primary btn-sm" data-approval-id="' +
                  esc(ap.id) +
                  '" data-approval-decision="approved">' +
                  esc(t('approveBtn')) +
                  '</button>' +
                  '</div>'
                : '') +
              '</div>'
            );
          })
          .join('')
      : '<div class="dropdown-empty">' + esc(t('noPendingApprovals')) + '</div>';

    // Recent Activity filtered by role & company
    var activityItems = data.activity
      .filter(function (act) {
        if (companyId !== 'all' && act.companyId !== companyId) return false;
        if (auth.isEmployee(user)) {
          return act.actorId === user.id || (act.projectId && projectMap[act.projectId]);
        }
        return true;
      })
      .slice(0, 6);

    var activityHtml = activityItems
      .map(function (act) {
        var actor = window.MaxOneData.getUserById(act.actorId);
        var cmp = window.MaxOneData.getCompanyById(act.companyId);
        return (
          '<div class="activity-row">' +
          UI.renderAvatar(actor, 'sm') +
          '<div class="hairline-main">' +
          '<div class="activity-text"><strong>' +
          esc(actor ? actor.name : '') +
          '</strong> — ' +
          esc(formatActivityMessage(act)) +
          '</div>' +
          '<div class="activity-meta">' +
          esc(window.MaxOneI18n.formatRelativeDate(act.date)) +
          (cmp ? ' · ' + esc(cmp.name) : '') +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');

    var scopedCompanyObj =
      companyId !== 'all' ? window.MaxOneData.getCompanyById(companyId) : null;
    var scopeBannerHtml = '';
    if (auth.isEmployee(user)) {
      scopeBannerHtml =
        '<div class="company-isolation-banner">' +
        '<span>' + esc(t('employeeScopeNote')) + '</span>' +
        '</div>';
    } else if (auth.isManager(user) && scopedCompanyObj) {
      scopeBannerHtml =
        '<div class="company-isolation-banner">' +
        '<span>' + esc(t('managerScopeNote', { company: scopedCompanyObj.name })) + '</span>' +
        '</div>';
    }

    var qaItems = [];
    if (canManageProjects) {
      qaItems.push(
        '<button type="button" class="qa-btn" data-qa="new-project">' +
          UI.icon('plus', 'icon-sm') +
          '<span>' + esc(t('qaNewProject')) + '</span>' +
          '</button>'
      );
    }
    if (canManageProjects) {
      qaItems.push(
        '<button type="button" class="qa-btn" data-qa="new-task">' +
          UI.icon('plus', 'icon-sm') +
          '<span>' + esc(t('qaNewTask')) + '</span>' +
          '</button>'
      );
    }
    if (canManageFinance) {
      qaItems.push(
        '<button type="button" class="qa-btn" data-qa="add-expense">' +
          UI.icon('finance', 'icon-sm') +
          '<span>' + esc(t('qaAddExpense')) + '</span>' +
          '</button>'
      );
    }
    if (canManageDocs) {
      qaItems.push(
        '<button type="button" class="qa-btn" data-qa="upload-doc">' +
          UI.icon('upload', 'icon-sm') +
          '<span>' + esc(t('qaUploadDoc')) + '</span>' +
          '</button>'
      );
    }
    var quickActionsHtml = qaItems.length
      ? '<div class="quick-actions">' +
        '<span class="quick-actions-label">' +
        esc(t('quickActionsTitle')) +
        '</span>' +
        qaItems.join('') +
        '</div>'
      : '';

    var kpiGridHtml =
      '<div class="grid-kpi">' +
      (canFinance
        ? '<div class="card kpi-card">' +
          '<span class="kpi-label">' + esc(t('kpiIncome')) + '</span>' +
          '<span class="kpi-value" data-count-to="' + stats.totalRevenue + '" data-count-type="currency">' +
          esc(window.MaxOneI18n.formatCurrency(stats.totalRevenue)) +
          '</span>' +
          '<span class="kpi-meta">' +
          esc(
            companyId === 'all'
              ? t('kpiMetaCompanies', { count: stats.companiesCount })
              : t('kpiMetaCompanySingle')
          ) +
          '</span>' +
          '</div>' +
          '<div class="card kpi-card">' +
          '<span class="kpi-label">' + esc(t('kpiExpenses')) + '</span>' +
          '<span class="kpi-value" data-count-to="' + stats.totalExpenses + '" data-count-type="currency">' +
          esc(window.MaxOneI18n.formatCurrency(stats.totalExpenses)) +
          '</span>' +
          '<span class="kpi-meta">' +
          esc(t('kpiMetaExpenseRatio', { pct: expensePct })) +
          '</span>' +
          '</div>' +
          '<div class="card kpi-card">' +
          '<span class="kpi-label">' + esc(t('kpiNet')) + '</span>' +
          '<span class="kpi-value" data-count-to="' + stats.netResult + '" data-count-type="currency">' +
          esc(window.MaxOneI18n.formatCurrency(stats.netResult)) +
          '</span>' +
          '<span class="kpi-meta">' +
          esc(t('kpiMetaMargin', { pct: marginPct })) +
          '</span>' +
          '</div>'
        : '<div class="card kpi-card">' +
          '<span class="kpi-label">' + esc(t('colDone')) + '</span>' +
          '<span class="kpi-value" data-count-to="' + doneScopedCount + '" data-count-type="number">' +
          doneScopedCount +
          '</span>' +
          '<span class="kpi-meta">' +
          esc(t('kpiMetaTasksDone', { done: doneScopedCount, total: scopedTasks.length })) +
          '</span>' +
          '</div>' +
          '<div class="card kpi-card">' +
          '<span class="kpi-label">' + esc(t('reportOpenTasks')) + '</span>' +
          '<span class="kpi-value" data-count-to="' + (scopedTasks.length - doneScopedCount) + '" data-count-type="number">' +
          (scopedTasks.length - doneScopedCount) +
          '</span>' +
          '<span class="kpi-meta">' +
          esc(t('reportPendingApprovals') + ': ' + pendingApprovals.length) +
          '</span>' +
          '</div>') +
      '<div class="card kpi-card">' +
      '<span class="kpi-label">' + esc(t('kpiProjects')) + '</span>' +
      '<span class="kpi-value" data-count-to="' + activeScopedCount + '" data-count-type="number">' +
      activeScopedCount +
      '</span>' +
      '<span class="kpi-meta">' +
      esc(t('kpiMetaTasksDone', { done: doneScopedCount, total: scopedTasks.length })) +
      '</span>' +
      '</div>' +
      '</div>';

    var chartsHtml = canFinance
      ? '<div class="charts-grid">' +
        '<section class="card">' +
        '<div class="card-header">' +
        '<div>' +
        '<h3 class="card-title">' + esc(t('chartCashflowTitle')) + '</h3>' +
        '<p class="card-subtitle">' + esc(t('chartCashflowSub')) + '</p>' +
        '</div>' +
        '<div class="chart-legend">' +
        '<span class="legend-item"><span class="legend-swatch" style="background-color:#1D4ED8"></span>' +
        esc(t('chartLegendIncome')) + '</span>' +
        '<span class="legend-item"><span class="legend-swatch" style="background-color:var(--chart-expense)"></span>' +
        esc(t('chartLegendExpenses')) + '</span>' +
        '</div>' +
        '</div>' +
        renderCashflowSvg(monthlySeries) +
        '</section>' +
        '<section class="card">' +
        '<div class="card-header">' +
        '<div>' +
        '<h3 class="card-title">' + esc(t('chartStatusTitle')) + '</h3>' +
        '<p class="card-subtitle">' + esc(t('chartStatusSub')) + '</p>' +
        '</div>' +
        '</div>' +
        renderStatusDonutSvg(projects) +
        '</section>' +
        '</div>'
      : '<div class="dash-section">' +
        '<section class="card">' +
        '<div class="card-header">' +
        '<div>' +
        '<h3 class="card-title">' + esc(t('chartStatusTitle')) + '</h3>' +
        '<p class="card-subtitle">' + esc(t('chartStatusSub')) + '</p>' +
        '</div>' +
        '</div>' +
        renderStatusDonutSvg(projects) +
        '</section>' +
        '</div>';

    return (
      /* Header: Greeting + Today's Date + Company Filter */
      '<div class="dash-topbar">' +
      '<div>' +
      '<div class="dash-date-line">' +
      esc(window.MaxOneI18n.formatTodayLong()) +
      '</div>' +
      '<h2 class="page-title">' +
      esc(t('dashWelcome', { name: firstName })) +
      '</h2>' +
      '</div>' +
      (isPresident
        ? '<div class="company-select-wrap">' +
          '<label class="company-select-label" for="dash-company-filter">' +
          esc(t('dashCompanyFilterLabel')) +
          '</label>' +
          '<select id="dash-company-filter" class="select-input">' +
          companyOptionsHtml +
          '</select>' +
          '</div>'
        : '') +
      '</div>' +
      scopeBannerHtml +
      /* Quick Actions */
      quickActionsHtml +
      /* Summary KPI Cards */
      kpiGridHtml +
      /* Charts */
      chartsHtml +
      /* 8 Independent Project Cards Grid (4 / 2 / 1) */
      '<section class="dash-section">' +
      '<div class="section-head">' +
      '<div>' +
      '<h3 class="section-title">' +
      esc(t('dashProjectsSectionTitle')) +
      ' (' +
      projects.length +
      ')</h3>' +
      '<p class="section-sub">' +
      esc(t('dashProjectsSectionSub')) +
      '</p>' +
      '</div>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-action="nav" data-route="projects">' +
      esc(t('viewAll')) +
      '</button>' +
      '</div>' +
      '<div class="projects-grid">' +
      projectCardsHtml +
      '</div>' +
      '</section>' +
      /* Upcoming Tasks + Approvals & Activity */
      '<div class="grid-main-aside">' +
      '<section class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">' +
      esc(t('dashTasksTitle')) +
      '</h3>' +
      '<p class="card-subtitle">' +
      esc(t('dashTasksSub')) +
      '</p>' +
      '</div>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="toggle-completed-tasks">' +
      esc(showCompletedTasks ? t('hideCompletedTasks') : t('showCompletedTasks')) +
      '</button>' +
      '</div>' +
      '<div class="task-list">' +
      tasksHtml +
      '</div>' +
      '</section>' +
      '<div class="stack-2">' +
      '<section class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">' +
      esc(t('dashApprovalsTitle')) +
      ' (' +
      pendingApprovals.length +
      ')</h3>' +
      '<p class="card-subtitle">' +
      esc(t('dashApprovalsSub')) +
      '</p>' +
      '</div>' +
      '</div>' +
      '<div class="hairline-list">' +
      approvalsHtml +
      '</div>' +
      '</section>' +
      '<section class="card">' +
      '<div class="card-header">' +
      '<div>' +
      '<h3 class="card-title">' +
      esc(t('dashActivityTitle')) +
      '</h3>' +
      '<p class="card-subtitle">' +
      esc(t('dashActivitySub')) +
      '</p>' +
      '</div>' +
      '</div>' +
      '<div class="hairline-list">' +
      activityHtml +
      '</div>' +
      '</section>' +
      '</div>' +
      '</div>'
    );
  };

  window.MaxOneViews.dashboardAfterRender = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;

    // Company filter
    var filterEl = document.getElementById('dash-company-filter');
    if (filterEl) {
      filterEl.addEventListener('change', function () {
        window.MaxOneData.updatePreferences({ dashboardCompanyId: filterEl.value });
        UI.render();
      });
    }

    // Quick actions
    var qaBtns = document.querySelectorAll('[data-qa]');
    for (var q = 0; q < qaBtns.length; q++) {
      qaBtns[q].addEventListener('click', function () {
        var action = this.getAttribute('data-qa');
        if (action === 'new-project') openNewProjectModal(user);
        else if (action === 'new-task') openNewTaskModal(user);
        else if (action === 'add-expense') openAddExpenseModal(user);
        else if (action === 'upload-doc') openUploadDocModal(user);
      });
    }

    // Task toggle checkboxes
    var taskChecks = document.querySelectorAll('[data-toggle-task]');
    for (var i = 0; i < taskChecks.length; i++) {
      taskChecks[i].addEventListener('click', function () {
        var taskId = this.getAttribute('data-toggle-task');
        window.MaxOneData.toggleTask(taskId, user.id);
        UI.toast(t('taskUpdatedToast'));
        UI.render();
      });
    }

    // Show/hide completed tasks toggle
    var toggleCompletedBtn = document.getElementById('toggle-completed-tasks');
    if (toggleCompletedBtn) {
      toggleCompletedBtn.addEventListener('click', function () {
        showCompletedTasks = !showCompletedTasks;
        UI.render();
      });
    }

    // Task multi-select checkboxes & bulk actions
    var selectBoxes = document.querySelectorAll('[data-select-task]');
    for (var s = 0; s < selectBoxes.length; s++) {
      selectBoxes[s].addEventListener('change', function () {
        var tid = this.getAttribute('data-select-task');
        if (this.checked) {
          selectedTaskIds[tid] = true;
        } else {
          delete selectedTaskIds[tid];
        }
        UI.render();
      });
    }

    var selectAllBox = document.getElementById('select-all-tasks-box');
    if (selectAllBox) {
      selectAllBox.addEventListener('change', function () {
        if (this.checked) {
          for (var k = 0; k < selectBoxes.length; k++) {
            selectedTaskIds[selectBoxes[k].getAttribute('data-select-task')] = true;
          }
        } else {
          selectedTaskIds = {};
        }
        UI.render();
      });
    }

    var bulkCompleteBtn = document.getElementById('bulk-complete-btn');
    if (bulkCompleteBtn) {
      bulkCompleteBtn.addEventListener('click', function () {
        var ids = [];
        for (var k = 0; k < selectBoxes.length; k++) {
          var id = selectBoxes[k].getAttribute('data-select-task');
          if (selectedTaskIds[id]) ids.push(id);
        }
        if (!ids.length) return;
        var changed = window.MaxOneData.bulkCompleteTasks(ids, user.id);
        selectedTaskIds = {};
        UI.toast(t('bulkCompletedToast', { count: changed || ids.length }));
        UI.render();
      });
    }

    var bulkDeleteBtn = document.getElementById('bulk-delete-btn');
    if (bulkDeleteBtn) {
      bulkDeleteBtn.addEventListener('click', function () {
        var ids = [];
        for (var k = 0; k < selectBoxes.length; k++) {
          var id = selectBoxes[k].getAttribute('data-select-task');
          if (selectedTaskIds[id]) ids.push(id);
        }
        if (!ids.length) return;
        UI.confirmModal({
          title: t('bulkDeleteTitle'),
          body: t('bulkDeleteBody', { count: ids.length }),
          confirmLabel: t('bulkDeleteBtn'),
          onConfirm: function () {
            var removed = window.MaxOneData.bulkDeleteTasks(ids, user.id);
            selectedTaskIds = {};
            UI.toast(t('bulkDeletedToast', { count: removed }));
            UI.render();
          }
        });
      });
    }

    var bulkClearBtn = document.getElementById('bulk-clear-btn');
    if (bulkClearBtn) {
      bulkClearBtn.addEventListener('click', function () {
        selectedTaskIds = {};
        UI.render();
      });
    }

    // Approval buttons (with comment modal)
    var approvalBtns = document.querySelectorAll('[data-approval-id]');
    for (var a = 0; a < approvalBtns.length; a++) {
      approvalBtns[a].addEventListener('click', function () {
        var id = this.getAttribute('data-approval-id');
        var decision = this.getAttribute('data-approval-decision');
        var data = window.MaxOneData.load();
        var apr = null;
        for (var k = 0; k < data.approvals.length; k++) {
          if (data.approvals[k].id === id) { apr = data.approvals[k]; break; }
        }
        if (apr) UI.openApprovalDecisionModal(apr, decision, user);
      });
    }

    // Interactive tooltip for 6-month Income vs Expenses SVG chart
    var chartWrap = document.getElementById('cashflow-chart-wrap');
    var tooltip = document.getElementById('cashflow-tooltip');
    if (chartWrap && tooltip) {
      var groups = chartWrap.querySelectorAll('.chart-group');
      function showTip(groupEl) {
        var month = groupEl.getAttribute('data-chart-month');
        var inc = Number(groupEl.getAttribute('data-chart-income')) || 0;
        var exp = Number(groupEl.getAttribute('data-chart-expenses')) || 0;
        tooltip.innerHTML =
          '<div style="font-weight:600;margin-bottom:2px">' +
          UI.esc(month) +
          '</div>' +
          '<div>' +
          UI.esc(t('chartLegendIncome')) +
          ': ' +
          UI.esc(window.MaxOneI18n.formatCurrency(inc)) +
          '</div>' +
          '<div>' +
          UI.esc(t('chartLegendExpenses')) +
          ': ' +
          UI.esc(window.MaxOneI18n.formatCurrency(exp)) +
          '</div>';
        var wrapRect = chartWrap.getBoundingClientRect();
        var groupRect = groupEl.getBoundingClientRect();
        var left = groupRect.left - wrapRect.left + groupRect.width / 2;
        left = Math.max(84, Math.min(wrapRect.width - 84, left));
        tooltip.style.left = left + 'px';
        tooltip.style.top = '10px';
        tooltip.classList.add('is-visible');
      }
      function hideTip() {
        tooltip.classList.remove('is-visible');
      }
      for (var g = 0; g < groups.length; g++) {
        (function (grp) {
          grp.addEventListener('mouseenter', function () { showTip(grp); });
          grp.addEventListener('mouseleave', hideTip);
          grp.addEventListener('focus', function () { showTip(grp); });
          grp.addEventListener('blur', hideTip);
        })(groups[g]);
      }
    }
  };
})(window);

/* MAX ONE — Part 4 Team View (Photos, Roles, Contacts, Assigned Tasks, Add/Edit/Deactivate) */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var teamState = {
    companyId: 'all',
    roleKey: 'all',
    search: '',
    showInactive: true
  };
  var lastFilteredMembers = [];

  function openMemberTasksModal(member) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var tasks = window.MaxOneData.getTasksForUser(member.id);

    var bodyHtml = tasks.length
      ? '<div class="hairline-list">' +
        tasks
          .map(function (tk) {
            var prj = window.MaxOneData.getProjectById(tk.projectId);
            return (
              '<div class="hairline-row">' +
              '<div class="hairline-main">' +
              '<div class="hairline-title" style="' + (tk.done ? 'text-decoration:line-through;color:var(--text-muted)' : '') + '">' +
              esc(window.MaxOneI18n.itemLabel(tk, 'titleKey', 'title')) +
              '</div>' +
              '<div class="hairline-sub">' +
              esc(prj ? window.MaxOneI18n.itemLabel(prj, 'nameKey', 'name') : '') +
              ' · ' + esc(window.MaxOneI18n.getKanbanLabel(tk.status)) +
              ' · ' + esc(window.MaxOneI18n.formatRelativeDate(tk.dueDate)) +
              '</div>' +
              '</div>' +
              '<span class="' + UI.getPriorityClass(tk.priority) + '" style="font-size:12px">' +
              esc(window.MaxOneI18n.getPriorityLabel(tk.priority)) +
              '</span>' +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      : '<div class="dropdown-empty">' + esc(t('memberNoTasks')) + '</div>';

    UI.openModal({
      title: member.name + ' — ' + t('memberTasksTitle'),
      wide: true,
      bodyHtml: bodyHtml,
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('close')) + '</button>'
    });
  }

  function openMemberFormModal(currentUser, existingMember) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var isEdit = !!existingMember;

    var auth = window.MaxOneAuth;
    var isPresident = auth.isPresident(currentUser);
    var visibleCompanies = auth.getVisibleCompanies(currentUser);
    var scopedCompany = auth.getScopedCompanyId(teamState.companyId, currentUser);

    var curName = isEdit ? existingMember.name : '';
    var curEmail = isEdit ? existingMember.email : '';
    var curPhone = isEdit ? existingMember.phone : '';
    var curRole = isEdit ? existingMember.roleKey : 'employee';
    var curJobTitle = isEdit ? window.MaxOneI18n.itemLabel(existingMember, 'jobTitleKey', 'jobTitle') : '';
    var curCmp = isEdit
      ? existingMember.companyId
      : scopedCompany !== 'all'
      ? scopedCompany
      : (visibleCompanies[0] && visibleCompanies[0].id) || data.companies[0].id;
    var selectedAvatar = isEdit ? (existingMember.avatarUrl || '') : window.MaxOneData.PORTRAIT_URLS[0];

    var cmpOptions = visibleCompanies
      .map(function (c) {
        return '<option value="' + esc(c.id) + '"' + (c.id === curCmp ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      })
      .join('');

    var portraitButtons =
      '<button type="button" class="portrait-option' + (selectedAvatar === '' ? ' is-selected' : '') + '" data-portrait-url="" title="' + esc(t('memberNoPhoto')) + '">' +
      '<span>--</span>' +
      '</button>' +
      window.MaxOneData.PORTRAIT_URLS
        .map(function (url, idx) {
          return (
            '<button type="button" class="portrait-option' + (selectedAvatar === url ? ' is-selected' : '') + '" data-portrait-url="' + esc(url) + '" aria-label="' + esc(t('memberAvatarLabel')) + ' ' + (idx + 1) + '">' +
            '<img src="' + esc(url) + '" alt="" referrerpolicy="no-referrer" />' +
            '</button>'
          );
        })
        .join('');

    UI.openModal({
      title: isEdit ? t('editMemberTitle') : t('newMemberTitle'),
      wide: true,
      bodyHtml:
        '<form id="member-form" class="modal-form">' +
        '<div id="member-form-error"></div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="mem-name">' + esc(t('memberNameLabel')) + '</label>' +
        '<input id="mem-name" class="input" type="text" value="' + esc(curName) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="mem-job">' + esc(t('memberJobTitleLabel')) + '</label>' +
        '<input id="mem-job" class="input" type="text" value="' + esc(curJobTitle) + '" placeholder="' + esc(t('memberJobTitlePlaceholder')) + '" />' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="mem-role">' + esc(t('role')) + '</label>' +
        '<select id="mem-role" class="select-input">' +
        '<option value="employee"' + (curRole === 'employee' ? ' selected' : '') + '>' + esc(t('roleEmployee')) + '</option>' +
        '<option value="manager"' + (curRole === 'manager' ? ' selected' : '') + '>' + esc(t('roleManager')) + '</option>' +
        (isPresident
          ? '<option value="president"' + (curRole === 'president' ? ' selected' : '') + '>' + esc(t('rolePresident')) + '</option>'
          : '') +
        '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="mem-company">' + esc(t('company')) + '</label>' +
        '<select id="mem-company" class="select-input">' + cmpOptions + '</select>' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="mem-email">' + esc(t('email')) + '</label>' +
        '<input id="mem-email" class="input" type="email" value="' + esc(curEmail) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="mem-phone">' + esc(t('phone')) + '</label>' +
        '<input id="mem-phone" class="input tabular" type="text" value="' + esc(curPhone) + '" placeholder="+48 600 000 000" />' +
        '</div>' +
        '</div>' +
        '<div class="field">' +
        '<span class="field-label">' + esc(t('memberAvatarLabel')) + '</span>' +
        '<div class="portrait-picker">' + portraitButtons + '</div>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="member-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function (modalRoot) {
        var btns = modalRoot.querySelectorAll('.portrait-option');
        for (var i = 0; i < btns.length; i++) {
          btns[i].addEventListener('click', function () {
            selectedAvatar = this.getAttribute('data-portrait-url');
            for (var j = 0; j < btns.length; j++) {
              btns[j].classList.toggle('is-selected', btns[j] === this);
            }
          });
        }

        var nameEl = document.getElementById('mem-name');
        if (nameEl) nameEl.focus();

        document.getElementById('member-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var name = (nameEl.value || '').trim();
          var email = (document.getElementById('mem-email').value || '').trim();
          if (!name || !email) {
            document.getElementById('member-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          var payload = {
            name: name,
            email: email,
            phone: document.getElementById('mem-phone').value,
            roleKey: document.getElementById('mem-role').value,
            jobTitle: document.getElementById('mem-job').value,
            companyId: document.getElementById('mem-company').value,
            avatarUrl: selectedAvatar
          };
          if (isEdit) {
            window.MaxOneData.updateUser(existingMember.id, payload, currentUser.id);
            UI.toast(t('memberSavedToast'));
          } else {
            window.MaxOneData.addUser(payload, currentUser.id);
            UI.toast(t('memberCreatedToast'));
          }
          UI.closeModal();
          UI.render();
        });
      }
    });
  }

  window.MaxOneViews.team = function (currentUser) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var auth = window.MaxOneAuth;
    var isPresident = auth.isPresident(currentUser);
    var canManage = auth.can('manageTeam', currentUser);
    var canExport = auth.can('exportData', currentUser);
    var visibleCompanies = auth.getVisibleCompanies(currentUser);
    var scopedCompany = auth.getScopedCompanyId(teamState.companyId, currentUser);
    var visibleUsers = auth.getVisibleUsers(currentUser, scopedCompany);

    var q = teamState.search.trim().toLowerCase();
    var members = visibleUsers.filter(function (u) {
      if (!teamState.showInactive && u.status === 'inactive') return false;
      if (teamState.roleKey !== 'all' && u.roleKey !== teamState.roleKey) return false;
      if (q) {
        var title = window.MaxOneI18n.itemLabel(u, 'jobTitleKey', 'jobTitle').toLowerCase();
        if (
          u.name.toLowerCase().indexOf(q) === -1 &&
          u.email.toLowerCase().indexOf(q) === -1 &&
          title.indexOf(q) === -1
        ) {
          return false;
        }
      }
      return true;
    });
    lastFilteredMembers = members;

    var cmpOptions =
      '<option value="all"' + (scopedCompany === 'all' ? ' selected' : '') + '>' + esc(t('allCompanies')) + '</option>' +
      visibleCompanies
        .map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (scopedCompany === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
        })
        .join('');

    var cardsHtml = members.length
      ? members
          .map(function (member) {
            var company = window.MaxOneData.getCompanyById(member.companyId);
            var tasks = window.MaxOneData.getTasksForUser(member.id);
            var openCount = tasks.filter(function (tk) { return !tk.done; }).length;
            var doneCount = tasks.length - openCount;
            var isInactive = member.status === 'inactive';
            var isSelf = currentUser && currentUser.id === member.id;

            return (
              '<article class="card member-card' + (isInactive ? ' is-inactive' : '') + '">' +
              '<div class="card-header">' +
              '<div class="flex-center" style="gap:var(--space-1-5);min-width:0">' +
              UI.renderAvatar(member, 'md') +
              '<div style="min-width:0">' +
              '<h3 class="card-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' +
              esc(member.name) +
              '</h3>' +
              '<p class="card-subtitle">' + esc(window.MaxOneI18n.itemLabel(member, 'jobTitleKey', 'jobTitle')) + '</p>' +
              '</div>' +
              '</div>' +
              '<span class="status-text ' + (isInactive ? 'status-overdue' : 'status-active') + '">' +
              esc(isInactive ? t('memberStatusInactive') : t('memberStatusActive')) +
              '</span>' +
              '</div>' +
              '<div class="hairline-list">' +
              '<div class="hairline-row">' +
              '<span class="text-muted">' + esc(t('role')) + '</span>' +
              '<span>' + esc(window.MaxOneI18n.getRoleLabel(member.roleKey)) + '</span>' +
              '</div>' +
              '<div class="hairline-row">' +
              '<span class="text-muted">' + esc(t('company')) + '</span>' +
              '<span style="text-align:right;overflow:hidden;text-overflow:ellipsis">' + esc(company ? company.name : '—') + '</span>' +
              '</div>' +
              '<div class="hairline-row">' +
              '<span class="text-muted">' + esc(t('email')) + '</span>' +
              '<span style="overflow:hidden;text-overflow:ellipsis">' + esc(member.email) + '</span>' +
              '</div>' +
              '<div class="hairline-row">' +
              '<span class="text-muted">' + esc(t('phone')) + '</span>' +
              '<span class="tabular">' + esc(member.phone || '—') + '</span>' +
              '</div>' +
              '<div class="hairline-row">' +
              '<span class="text-muted">' + esc(t('memberTasksTitle')) + '</span>' +
              '<button type="button" class="dropdown-link tabular" data-view-tasks="' + esc(member.id) + '">' +
              esc(t('memberTasksCount', { open: openCount, done: doneCount })) +
              '</button>' +
              '</div>' +
              '</div>' +
              (canManage && (isPresident || member.roleKey !== 'president')
                ? '<div class="flex-between mt-2" style="padding-top:var(--space-1-5);border-top:1px solid var(--border-subtle)">' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-edit-member="' + esc(member.id) + '">' +
                  UI.icon('edit', 'icon-sm') +
                  '<span>' + esc(t('edit')) + '</span>' +
                  '</button>' +
                  (isSelf
                    ? '<span class="text-muted" style="font-size:12px">' + esc(t('demoAccountLabel')) + '</span>'
                    : isInactive
                    ? '<button type="button" class="btn btn-secondary btn-sm" data-toggle-member-status="' + esc(member.id) + '" data-next-status="active">' +
                      UI.icon('userCheck', 'icon-sm') +
                      '<span>' + esc(t('memberReactivateBtn')) + '</span>' +
                      '</button>'
                    : '<button type="button" class="btn btn-ghost btn-sm btn-danger-ghost" data-toggle-member-status="' + esc(member.id) + '" data-next-status="inactive">' +
                      UI.icon('userOff', 'icon-sm') +
                      '<span>' + esc(t('memberDeactivateBtn')) + '</span>' +
                      '</button>') +
                  '</div>'
                : '') +
              '</article>'
            );
          })
          .join('')
      : '<div class="card dropdown-empty" style="grid-column:1 / -1">' + esc(t('noResults')) + '</div>';

    return (
      '<div class="page-header">' +
      '<div>' +
      '<h2 class="page-title">' + esc(t('navTeam')) + '</h2>' +
      '<p class="page-subtitle">' + esc(t('teamSubtitle')) + '</p>' +
      '</div>' +
      '<div class="page-actions">' +
      (canExport
        ? '<button type="button" class="btn btn-secondary" id="btn-export-team-csv">' +
          UI.icon('download', 'icon-sm') +
          '<span>' + esc(t('exportEmployeesCsv')) + '</span>' +
          '</button>'
        : '') +
      (canManage
        ? '<button type="button" class="btn btn-primary" id="btn-add-member">' +
          UI.icon('plus', 'icon-sm') +
          '<span>' + esc(t('addMemberBtn')) + '</span>' +
          '</button>'
        : '') +
      '</div>' +
      '</div>' +
      '<div class="projects-toolbar">' +
      '<div class="projects-filters">' +
      '<div class="projects-search-wrap">' +
      '<span class="global-search-icon">' + UI.icon('search', 'icon-sm') + '</span>' +
      '<input id="team-search-input" class="projects-search-input" type="search" value="' + esc(teamState.search) + '" placeholder="' + esc(t('memberSearchPlaceholder')) + '" />' +
      '</div>' +
      (isPresident ? '<select id="team-company-filter" class="select-input">' + cmpOptions + '</select>' : '') +
      '<select id="team-role-filter" class="select-input">' +
      '<option value="all"' + (teamState.roleKey === 'all' ? ' selected' : '') + '>' + esc(t('memberAllRoles')) + '</option>' +
      '<option value="president"' + (teamState.roleKey === 'president' ? ' selected' : '') + '>' + esc(t('rolePresident')) + '</option>' +
      '<option value="manager"' + (teamState.roleKey === 'manager' ? ' selected' : '') + '>' + esc(t('roleManager')) + '</option>' +
      '<option value="employee"' + (teamState.roleKey === 'employee' ? ' selected' : '') + '>' + esc(t('roleEmployee')) + '</option>' +
      '</select>' +
      '</div>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-inactive">' +
      esc(teamState.showInactive ? t('memberHideInactive') : t('memberShowInactive')) +
      '</button>' +
      '</div>' +
      '<div class="grid-3">' + cardsHtml + '</div>'
    );
  };

  window.MaxOneViews.teamAfterRender = function (currentUser) {
    var UI = window.MaxOneUI;
    var t = window.MaxOneI18n.t;

    var exportBtn = document.getElementById('btn-export-team-csv');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        if (!lastFilteredMembers.length) {
          UI.toast(t('exportEmptyToast'));
          return;
        }
        window.MaxOneExport.exportEmployeesCsv(lastFilteredMembers);
        UI.toast(t('exportSuccessCsv'));
      });
    }

    var addBtn = document.getElementById('btn-add-member');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        openMemberFormModal(currentUser, null);
      });
    }

    var searchEl = document.getElementById('team-search-input');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        var pos = searchEl.selectionStart;
        teamState.search = searchEl.value;
        UI.render();
        var nextEl = document.getElementById('team-search-input');
        if (nextEl) {
          nextEl.focus();
          try { nextEl.setSelectionRange(pos, pos); } catch (e) {}
        }
      });
    }

    var cmpEl = document.getElementById('team-company-filter');
    if (cmpEl) {
      cmpEl.addEventListener('change', function () {
        teamState.companyId = cmpEl.value;
        UI.render();
      });
    }

    var roleEl = document.getElementById('team-role-filter');
    if (roleEl) {
      roleEl.addEventListener('change', function () {
        teamState.roleKey = roleEl.value;
        UI.render();
      });
    }

    var toggleInactive = document.getElementById('btn-toggle-inactive');
    if (toggleInactive) {
      toggleInactive.addEventListener('click', function () {
        teamState.showInactive = !teamState.showInactive;
        UI.render();
      });
    }

    var taskBtns = document.querySelectorAll('[data-view-tasks]');
    for (var i = 0; i < taskBtns.length; i++) {
      taskBtns[i].addEventListener('click', function () {
        var mem = window.MaxOneData.getUserById(this.getAttribute('data-view-tasks'));
        if (mem) openMemberTasksModal(mem);
      });
    }

    var editBtns = document.querySelectorAll('[data-edit-member]');
    for (var j = 0; j < editBtns.length; j++) {
      editBtns[j].addEventListener('click', function () {
        var mem = window.MaxOneData.getUserById(this.getAttribute('data-edit-member'));
        if (mem) openMemberFormModal(currentUser, mem);
      });
    }

    var statusBtns = document.querySelectorAll('[data-toggle-member-status]');
    for (var k = 0; k < statusBtns.length; k++) {
      statusBtns[k].addEventListener('click', function () {
        var mem = window.MaxOneData.getUserById(this.getAttribute('data-toggle-member-status'));
        var nextStatus = this.getAttribute('data-next-status');
        if (!mem) return;
        if (nextStatus === 'inactive') {
          UI.confirmModal({
            title: t('memberDeactivateTitle'),
            body: t('memberDeactivateBody', { name: mem.name }),
            confirmLabel: t('memberDeactivateBtn'),
            onConfirm: function () {
              window.MaxOneData.setUserStatus(mem.id, 'inactive', currentUser.id);
              UI.toast(t('memberDeactivatedToast'));
              UI.render();
            }
          });
        } else {
          window.MaxOneData.setUserStatus(mem.id, 'active', currentUser.id);
          UI.toast(t('memberReactivatedToast'));
          UI.render();
        }
      });
    }
  };
})(window);

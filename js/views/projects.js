/* MAX ONE — Part 3 Project Management (List + Grid/Table + Filters + Full CRUD + 6 Tabs + Kanban) */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var listState = {
    search: '',
    companyId: 'all',
    status: 'all',
    priority: 'all'
  };

  var detailState = {
    projectId: null,
    tab: 'overview', // overview | tasks | decisions | notes | approvals | files
    taskView: 'kanban' // kanban | list
  };
  var lastFilteredProjects = [];
  var lastProjectTasks = [];

  var KANBAN_COLS = ['todo', 'in_progress', 'review', 'done'];
  var PRIORITIES = ['low', 'medium', 'high', 'urgent'];

  function getProjectsViewMode() {
    var data = window.MaxOneData.load();
    return (data.preferences && data.preferences.projectsViewMode) || 'grid';
  }

  /* ===================== MODALS (Desktop modal / Mobile bottom sheet) ===================== */

  function openProjectFormModal(user, existingProject) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var isEdit = !!existingProject;

    var auth = window.MaxOneAuth;
    var visibleCompanies = auth.getVisibleCompanies(user);
    var curName = isEdit ? window.MaxOneI18n.itemLabel(existingProject, 'nameKey', 'name') : '';
    var curDesc = isEdit ? window.MaxOneI18n.itemLabel(existingProject, 'descKey', 'description') : '';
    var curCode = isEdit ? existingProject.code : 'MO-' + (400 + data.projects.length);
    var curCompany = isEdit
      ? existingProject.companyId
      : (visibleCompanies[0] && visibleCompanies[0].id) || data.companies[0].id;
    var curLead = isEdit ? existingProject.leadId : user.id;
    var curPriority = isEdit ? (existingProject.priority || 'medium') : 'medium';
    var curStatus = isEdit ? (existingProject.baseStatus || 'active') : 'active';
    var curBudget = isEdit ? existingProject.budget : 350000;
    var curDue = isEdit ? existingProject.dueDate : window.MaxOneData.isoOffsetDays(30);
    var selectedCover = isEdit ? existingProject.coverUrl : window.MaxOneData.PROJECT_COVERS[0];

    var cmpOpts = visibleCompanies.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (c.id === curCompany ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');

    var mgrOpts = auth.getVisibleUsers(user, curCompany).map(function (u) {
      return '<option value="' + esc(u.id) + '"' + (u.id === curLead ? ' selected' : '') + '>' + esc(u.name) + '</option>';
    }).join('');

    var prioOpts = PRIORITIES.map(function (p) {
      return '<option value="' + p + '"' + (p === curPriority ? ' selected' : '') + '>' + esc(window.MaxOneI18n.getPriorityLabel(p)) + '</option>';
    }).join('');

    var statusOpts = ['active', 'review', 'overdue', 'completed'].map(function (st) {
      return '<option value="' + st + '"' + (st === curStatus ? ' selected' : '') + '>' + esc(window.MaxOneI18n.getStatusLabel(st)) + '</option>';
    }).join('');

    var coverBtns = window.MaxOneData.PROJECT_COVERS.map(function (url, idx) {
      var sel = url === selectedCover ? ' is-selected' : '';
      return (
        '<button type="button" class="cover-option' + sel + '" data-cover-url="' + esc(url) + '" aria-label="' + esc(t('modalProjectCover')) + ' ' + (idx + 1) + '">' +
        '<img src="' + esc(url) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()" />' +
        '</button>'
      );
    }).join('');

    UI.openModal({
      title: isEdit ? t('modalEditProjectTitle') : t('modalNewProjectTitle'),
      wide: true,
      bodyHtml:
        '<form id="prj-crud-form" class="modal-form">' +
        '<div id="prj-form-error"></div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="prj-name">' + esc(t('modalProjectName')) + '</label>' +
        '<input id="prj-name" class="input" type="text" value="' + esc(curName) + '" placeholder="' + esc(t('modalProjectNamePlaceholder')) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="prj-code">' + esc(t('modalProjectCode')) + '</label>' +
        '<input id="prj-code" class="input tabular" type="text" value="' + esc(curCode) + '" />' +
        '</div>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="prj-desc">' + esc(t('description')) + '</label>' +
        '<textarea id="prj-desc" class="textarea" style="min-height:68px" placeholder="' + esc(t('modalProjectDescPlaceholder')) + '">' + esc(curDesc) + '</textarea>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="prj-company">' + esc(t('company')) + '</label>' +
        '<select id="prj-company" class="select-input">' + cmpOpts + '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="prj-manager">' + esc(t('owner')) + '</label>' +
        '<select id="prj-manager" class="select-input">' + mgrOpts + '</select>' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="prj-priority">' + esc(t('priority')) + '</label>' +
        '<select id="prj-priority" class="select-input">' + prioOpts + '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="prj-status">' + esc(t('status')) + '</label>' +
        '<select id="prj-status" class="select-input">' + statusOpts + '</select>' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="prj-budget">' + esc(t('budget')) + ' (PLN)</label>' +
        '<input id="prj-budget" class="input tabular" type="number" min="0" step="1000" value="' + esc(curBudget) + '" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="prj-due">' + esc(t('dueDate')) + '</label>' +
        '<input id="prj-due" class="input tabular" type="date" value="' + esc(curDue) + '" />' +
        '</div>' +
        '</div>' +
        '<div class="field">' +
        '<span class="field-label">' + esc(t('modalProjectCover')) + '</span>' +
        '<div class="cover-picker">' + coverBtns + '</div>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="prj-crud-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function (modalRoot) {
        var btns = modalRoot.querySelectorAll('.cover-option');
        for (var i = 0; i < btns.length; i++) {
          btns[i].addEventListener('click', function () {
            selectedCover = this.getAttribute('data-cover-url');
            for (var j = 0; j < btns.length; j++) {
              btns[j].classList.toggle('is-selected', btns[j] === this);
            }
          });
        }
        var form = document.getElementById('prj-crud-form');
        var nameInput = document.getElementById('prj-name');
        if (nameInput) nameInput.focus();
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var name = (nameInput.value || '').trim();
          if (!name) {
            document.getElementById('prj-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          var payload = {
            name: name,
            code: (document.getElementById('prj-code').value || '').trim() || curCode,
            description: (document.getElementById('prj-desc').value || '').trim(),
            companyId: document.getElementById('prj-company').value,
            leadId: document.getElementById('prj-manager').value,
            priority: document.getElementById('prj-priority').value,
            baseStatus: document.getElementById('prj-status').value,
            budget: Number(document.getElementById('prj-budget').value) || 0,
            dueDate: document.getElementById('prj-due').value,
            coverUrl: selectedCover
          };
          if (isEdit) {
            window.MaxOneData.updateProject(existingProject.id, payload, user.id);
            UI.toast(t('projectUpdatedToast'));
          } else {
            window.MaxOneData.addProject(payload, user.id);
            UI.toast(t('projectCreatedToast'));
          }
          UI.closeModal();
          UI.render();
        });
      }
    });
  }

  function confirmDeleteProject(project, user, redirectToList) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var name = window.MaxOneI18n.itemLabel(project, 'nameKey', 'name');
    UI.confirmModal({
      title: t('modalDeleteProjectTitle'),
      body: t('modalDeleteProjectBody', { name: name }),
      confirmLabel: t('delete'),
      onConfirm: function () {
        window.MaxOneData.deleteProject(project.id, user.id);
        UI.toast(t('projectDeletedToast'));
        if (redirectToList) {
          UI.navigate('projects');
        } else {
          UI.render();
        }
      }
    });
  }

  function openTaskFormModal(user, projectId, existingTask) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var isEdit = !!existingTask;

    var auth = window.MaxOneAuth;
    var visibleProjects = auth.getVisibleProjects(user);
    var curTitle = isEdit ? window.MaxOneI18n.itemLabel(existingTask, 'titleKey', 'title') : '';
    var curDesc = isEdit ? (existingTask.description || '') : '';
    var curProject = isEdit
      ? existingTask.projectId
      : projectId || (visibleProjects[0] && visibleProjects[0].id) || data.projects[0].id;
    var curAssignee = isEdit ? existingTask.assigneeId : user.id;
    var curDue = isEdit ? existingTask.dueDate : window.MaxOneData.isoOffsetDays(5);
    var curPriority = isEdit ? (existingTask.priority || 'medium') : 'medium';
    var curStatus = isEdit ? (existingTask.status || (existingTask.done ? 'done' : 'todo')) : 'todo';

    var prjOpts = (visibleProjects.length ? visibleProjects : data.projects).map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === curProject ? ' selected' : '') + '>' + esc(window.MaxOneI18n.itemLabel(p, 'nameKey', 'name')) + '</option>';
    }).join('');

    var usrOpts = auth.getVisibleUsers(user).map(function (u) {
      return '<option value="' + esc(u.id) + '"' + (u.id === curAssignee ? ' selected' : '') + '>' + esc(u.name) + '</option>';
    }).join('');

    var prioOpts = PRIORITIES.map(function (p) {
      return '<option value="' + p + '"' + (p === curPriority ? ' selected' : '') + '>' + esc(window.MaxOneI18n.getPriorityLabel(p)) + '</option>';
    }).join('');

    var stOpts = KANBAN_COLS.map(function (c) {
      return '<option value="' + c + '"' + (c === curStatus ? ' selected' : '') + '>' + esc(window.MaxOneI18n.getKanbanLabel(c)) + '</option>';
    }).join('');

    UI.openModal({
      title: isEdit ? t('modalEditTaskTitle') : t('modalNewTaskTitle'),
      bodyHtml:
        '<form id="tsk-crud-form" class="modal-form">' +
        '<div id="tsk-form-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="tsk-title">' + esc(t('modalTaskTitle')) + '</label>' +
        '<input id="tsk-title" class="input" type="text" value="' + esc(curTitle) + '" placeholder="' + esc(t('modalTaskTitlePlaceholder')) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tsk-desc">' + esc(t('description')) + '</label>' +
        '<textarea id="tsk-desc" class="textarea" style="min-height:64px" placeholder="' + esc(t('modalTaskDescPlaceholder')) + '">' + esc(curDesc) + '</textarea>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tsk-project">' + esc(t('modalSelectProject')) + '</label>' +
        '<select id="tsk-project" class="select-input">' + prjOpts + '</select>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="tsk-assignee">' + esc(t('assignee')) + '</label>' +
        '<select id="tsk-assignee" class="select-input">' + usrOpts + '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tsk-due">' + esc(t('dueDate')) + '</label>' +
        '<input id="tsk-due" class="input tabular" type="date" value="' + esc(curDue) + '" />' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="tsk-priority">' + esc(t('priority')) + '</label>' +
        '<select id="tsk-priority" class="select-input">' + prioOpts + '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="tsk-status">' + esc(t('status')) + '</label>' +
        '<select id="tsk-status" class="select-input">' + stOpts + '</select>' +
        '</div>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="tsk-crud-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function () {
        var titleInput = document.getElementById('tsk-title');
        if (titleInput) titleInput.focus();
        document.getElementById('tsk-crud-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var title = (titleInput.value || '').trim();
          if (!title) {
            document.getElementById('tsk-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          var payload = {
            title: title,
            description: (document.getElementById('tsk-desc').value || '').trim(),
            projectId: document.getElementById('tsk-project').value,
            assigneeId: document.getElementById('tsk-assignee').value,
            dueDate: document.getElementById('tsk-due').value,
            priority: document.getElementById('tsk-priority').value,
            status: document.getElementById('tsk-status').value
          };
          if (isEdit) {
            window.MaxOneData.updateTask(existingTask.id, payload, user.id);
            UI.toast(t('taskUpdatedToast'));
          } else {
            window.MaxOneData.addTask(payload, user.id);
            UI.toast(t('taskCreatedToast'));
          }
          UI.closeModal();
          UI.render();
        });
      }
    });
  }

  function openDecisionModal(user, projectId) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    UI.openModal({
      title: t('modalAddDecisionTitle'),
      bodyHtml:
        '<form id="dec-form" class="modal-form">' +
        '<div id="dec-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="dec-title">' + esc(t('modalDecisionTitle')) + '</label>' +
        '<input id="dec-title" class="input" type="text" placeholder="' + esc(t('modalDecisionTitlePlaceholder')) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="dec-summary">' + esc(t('modalDecisionSummary')) + '</label>' +
        '<textarea id="dec-summary" class="textarea" placeholder="' + esc(t('modalDecisionSummaryPlaceholder')) + '"></textarea>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="dec-date">' + esc(t('date')) + '</label>' +
        '<input id="dec-date" class="input tabular" type="date" value="' + esc(window.MaxOneData.todayIso()) + '" />' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="dec-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function () {
        var titleInput = document.getElementById('dec-title');
        if (titleInput) titleInput.focus();
        document.getElementById('dec-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var title = (titleInput.value || '').trim();
          if (!title) {
            document.getElementById('dec-error').innerHTML = '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          window.MaxOneData.addDecision({
            projectId: projectId,
            title: title,
            summary: (document.getElementById('dec-summary').value || '').trim(),
            date: document.getElementById('dec-date').value
          }, user.id);
          UI.closeModal();
          UI.toast(t('decisionAddedToast'));
          UI.render();
        });
      }
    });
  }

  function openNoteModal(user, projectId, existingNote) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var isEdit = !!existingNote;
    var curTitle = isEdit ? window.MaxOneI18n.itemLabel(existingNote, 'titleKey', 'title') : '';
    var curBody = isEdit ? window.MaxOneI18n.itemLabel(existingNote, 'bodyKey', 'body') : '';

    UI.openModal({
      title: isEdit ? t('modalEditNoteTitle') : t('modalAddNoteTitle'),
      bodyHtml:
        '<form id="note-form" class="modal-form">' +
        '<div id="note-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="note-title">' + esc(t('modalNoteTitle')) + '</label>' +
        '<input id="note-title" class="input" type="text" value="' + esc(curTitle) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="note-body">' + esc(t('modalNoteBody')) + '</label>' +
        '<textarea id="note-body" class="textarea" style="min-height:112px">' + esc(curBody) + '</textarea>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="note-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function () {
        var titleInput = document.getElementById('note-title');
        if (titleInput) titleInput.focus();
        document.getElementById('note-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var title = (titleInput.value || '').trim();
          if (!title) {
            document.getElementById('note-error').innerHTML = '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          var body = (document.getElementById('note-body').value || '').trim();
          if (isEdit) {
            window.MaxOneData.updateNote(existingNote.id, { title: title, body: body });
          } else {
            window.MaxOneData.addNote({ projectId: projectId, title: title, body: body }, user.id);
          }
          UI.closeModal();
          UI.toast(t('noteSavedToast'));
          UI.render();
        });
      }
    });
  }

  function openRequestApprovalModal(user, project) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    UI.openModal({
      title: t('modalRequestApprovalTitle'),
      bodyHtml:
        '<form id="req-apr-form" class="modal-form">' +
        '<div id="req-apr-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="req-apr-title">' + esc(t('modalApprovalTitle')) + '</label>' +
        '<input id="req-apr-title" class="input" type="text" placeholder="' + esc(t('modalApprovalTitlePlaceholder')) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="req-apr-meta">' + esc(t('modalApprovalMeta')) + '</label>' +
        '<input id="req-apr-meta" class="input" type="text" value="' + esc(window.MaxOneI18n.itemLabel(project, 'nameKey', 'name')) + '" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="req-apr-amount">' + esc(t('amount')) + ' (PLN)</label>' +
        '<input id="req-apr-amount" class="input tabular" type="number" min="0" step="100" value="0" />' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="req-apr-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function () {
        var titleInput = document.getElementById('req-apr-title');
        if (titleInput) titleInput.focus();
        document.getElementById('req-apr-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var title = (titleInput.value || '').trim();
          if (!title) {
            document.getElementById('req-apr-error').innerHTML = '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          window.MaxOneData.addApprovalRequest({
            projectId: project.id,
            companyId: project.companyId,
            title: title,
            meta: (document.getElementById('req-apr-meta').value || '').trim(),
            amount: Number(document.getElementById('req-apr-amount').value) || 0
          }, user.id);
          UI.closeModal();
          UI.toast(t('approvalRequestedToast'));
          UI.render();
        });
      }
    });
  }

  function openUploadFileModal(user, project) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    UI.openModal({
      title: t('modalUploadDocTitle'),
      bodyHtml:
        '<form id="prj-file-form" class="modal-form">' +
        '<div id="prj-file-error"></div>' +
        '<div class="field">' +
        '<label class="field-label" for="prj-file-input">' + esc(t('modalDocFile')) + '</label>' +
        '<input id="prj-file-input" class="input" style="padding-top:9px" type="file" />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="prj-file-title">' + esc(t('modalDocTitle')) + '</label>' +
        '<input id="prj-file-title" class="input" type="text" placeholder="' + esc(t('modalDocTitlePlaceholder')) + '" required />' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="prj-file-cat">' + esc(t('category')) + '</label>' +
        '<select id="prj-file-cat" class="select-input">' +
        '<option value="docCatOperations">' + esc(t('docCatOperations')) + '</option>' +
        '<option value="docCatFinance">' + esc(t('docCatFinance')) + '</option>' +
        '<option value="docCatLegal">' + esc(t('docCatLegal')) + '</option>' +
        '<option value="docCatHR">' + esc(t('docCatHR')) + '</option>' +
        '</select>' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' + esc(t('cancel')) + '</button>' +
        '<button type="submit" form="prj-file-form" class="btn btn-primary">' + esc(t('save')) + '</button>',
      onMount: function () {
        var fileInput = document.getElementById('prj-file-input');
        var titleInput = document.getElementById('prj-file-title');
        var pickedFormat = 'PDF';
        var pickedSize = '1.2 MB';
        if (fileInput) {
          fileInput.addEventListener('change', function () {
            var file = fileInput.files && fileInput.files[0];
            if (!file) return;
            if (!titleInput.value.trim()) titleInput.value = file.name.replace(/\.[^/.]+$/, '');
            var ext = file.name.split('.').pop();
            if (ext && ext.length <= 5) pickedFormat = ext.toUpperCase();
            pickedSize = file.size >= 1048576
              ? (file.size / 1048576).toFixed(1) + ' MB'
              : Math.max(1, Math.round(file.size / 1024)) + ' KB';
          });
        }
        document.getElementById('prj-file-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var title = (titleInput.value || '').trim();
          if (!title) {
            document.getElementById('prj-file-error').innerHTML = '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          window.MaxOneData.addDocument({
            title: title,
            companyId: project.companyId,
            projectId: project.id,
            categoryKey: document.getElementById('prj-file-cat').value,
            format: pickedFormat,
            size: pickedSize
          }, user.id);
          UI.closeModal();
          UI.toast(t('docUploadedToast'));
          UI.render();
        });
      }
    });
  }

  window.MaxOneViews.openNewTaskModal = function (user, projectId) {
    openTaskFormModal(user, projectId, null);
  };

  /* ===================== PROJECT DETAIL RENDERERS ===================== */

  function renderOverviewTab(project, metrics, tasks, decisions, user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var canFinance = window.MaxOneAuth.can('viewFinance', user);
    var mgr = window.MaxOneData.getUserById(project.leadId);
    var pTitle = window.MaxOneI18n.itemLabel(project, 'nameKey', 'name');
    var pDesc = window.MaxOneI18n.itemLabel(project, 'descKey', 'description');

    var counts = { todo: 0, in_progress: 0, review: 0, done: 0 };
    for (var i = 0; i < tasks.length; i++) {
      var st = tasks[i].status || (tasks[i].done ? 'done' : 'todo');
      if (Object.prototype.hasOwnProperty.call(counts, st)) counts[st]++;
    }

    var recentDecHtml = decisions.length
      ? decisions.slice(0, 3).map(function (d) {
          var author = window.MaxOneData.getUserById(d.authorId);
          return (
            '<div class="hairline-row">' +
            '<div class="hairline-main">' +
            '<div class="hairline-title">' + esc(window.MaxOneI18n.itemLabel(d, 'titleKey', 'title')) + '</div>' +
            '<div class="hairline-sub">' + esc(author ? author.name : '') + ' · ' + esc(window.MaxOneI18n.formatDate(d.date)) + '</div>' +
            '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="dropdown-empty">' + esc(t('noDecisionsYet')) + '</div>';

    return (
      '<section class="card project-detail-hero">' +
      '<div class="project-detail-cover">' +
      '<span class="project-cover-fallback" aria-hidden="true">' + esc(project.code) + '</span>' +
      '<img src="' + esc(project.coverUrl) + '" alt="' + esc(pTitle) + '" referrerpolicy="no-referrer" onerror="this.remove()" />' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;justify-content:center">' +
      '<div class="flex-between" style="margin-bottom:8px">' +
      '<div class="flex-center">' +
      UI.renderAvatar(mgr, 'md') +
      '<div>' +
      '<div style="font-size:14px;font-weight:600">' + esc(mgr ? mgr.name : '—') + '</div>' +
      '<div style="font-size:12px;color:var(--text-muted)">' + esc(t('owner')) + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="tabular" style="font-size:24px;font-weight:600">' + metrics.progress + '%</div>' +
      '</div>' +
      '<div class="progress-track" style="height:8px">' +
      '<div class="progress-fill ' + UI.getProgressClass(metrics.status) + '" data-progress="' + metrics.progress + '"></div>' +
      '</div>' +
      (pDesc ? '<p style="margin:var(--space-2) 0 0;font-size:14px;color:var(--text-secondary);line-height:1.55">' + esc(pDesc) + '</p>' : '') +
      '<div class="project-detail-stats">' +
      (canFinance
        ? '<div><div class="kpi-label">' + esc(t('budget')) + '</div><div class="tabular" style="font-size:16px;font-weight:600;margin-top:2px">' + esc(window.MaxOneI18n.formatCurrency(project.budget)) + '</div></div>' +
          '<div><div class="kpi-label">' + esc(t('spent')) + '</div><div class="tabular" style="font-size:16px;font-weight:600;margin-top:2px">' + esc(window.MaxOneI18n.formatCurrency(project.spent)) + '</div></div>'
        : '<div><div class="kpi-label">' + esc(t('tabTasks')) + '</div><div class="tabular" style="font-size:16px;font-weight:600;margin-top:2px">' + esc(t('tasksCount', { done: metrics.doneTasks, total: metrics.totalTasks })) + '</div></div>') +
      '<div><div class="kpi-label">' + esc(t('nextDeadline')) + '</div><div class="tabular" style="font-size:16px;font-weight:600;margin-top:2px">' + esc(window.MaxOneI18n.formatRelativeDate(metrics.nextDeadline)) + '</div></div>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '<div class="grid-main-aside">' +
      '<section class="card">' +
      '<div class="card-header"><h3 class="card-title">' + esc(t('overviewTaskBreakdown')) + '</h3></div>' +
      '<div class="breakdown-grid">' +
      KANBAN_COLS.map(function (col) {
        return (
          '<div class="breakdown-stat">' +
          '<div class="breakdown-stat-value">' + counts[col] + '</div>' +
          '<div class="breakdown-stat-label">' + esc(window.MaxOneI18n.getKanbanLabel(col)) + '</div>' +
          '</div>'
        );
      }).join('') +
      '</div>' +
      '</section>' +
      '<section class="card">' +
      '<div class="card-header">' +
      '<h3 class="card-title">' + esc(t('overviewRecentDecisions')) + '</h3>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-prj-tab="decisions">' + esc(t('viewAll')) + '</button>' +
      '</div>' +
      '<div class="hairline-list">' + recentDecHtml + '</div>' +
      '</section>' +
      '</div>'
    );
  }

  function renderTasksTab(project, tasks, user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var auth = window.MaxOneAuth;
    var canManageProjects = auth.can('manageProjects', user);
    var canManageTasks = auth.can('manageTasks', user);
    var canExport = auth.can('exportData', user);
    var todayStr = window.MaxOneData.todayIso();
    lastProjectTasks = tasks;

    var toolbar =
      '<div class="filter-bar">' +
      '<div class="segmented" role="group">' +
      '<button type="button" data-task-view="kanban" class="' + (detailState.taskView === 'kanban' ? 'is-active' : '') + '">' + esc(t('viewBoard')) + '</button>' +
      '<button type="button" data-task-view="list" class="' + (detailState.taskView === 'list' ? 'is-active' : '') + '">' + esc(t('viewList')) + '</button>' +
      '</div>' +
      '<div class="flex-center" style="flex-wrap:wrap;gap:8px">' +
      (canExport
        ? '<button type="button" class="btn btn-secondary btn-sm" id="tab-export-tasks-csv">' +
          UI.icon('download', 'icon-sm') +
          '<span>' + esc(t('exportTasksCsv')) + '</span>' +
          '</button>'
        : '') +
      (canManageProjects
        ? '<button type="button" class="btn btn-primary btn-sm" id="tab-add-task-btn">' +
          UI.icon('plus', 'icon-sm') +
          '<span>' + esc(t('qaNewTask')) + '</span>' +
          '</button>'
        : '') +
      '</div>' +
      '</div>';

    if (detailState.taskView === 'kanban') {
      var boardHtml = KANBAN_COLS.map(function (colId) {
        var colTasks = tasks.filter(function (tk) {
          var st = tk.status || (tk.done ? 'done' : 'todo');
          return st === colId;
        });

        var cardsHtml = colTasks.length
          ? colTasks.map(function (tk) {
              var assignee = window.MaxOneData.getUserById(tk.assigneeId);
              var isOverdue = colId !== 'done' && tk.dueDate < todayStr;
              var moveOpts = KANBAN_COLS.map(function (dest) {
                return '<option value="' + dest + '"' + (dest === colId ? ' selected' : '') + '>' + esc(window.MaxOneI18n.getKanbanLabel(dest)) + '</option>';
              }).join('');
              return (
                '<div class="kanban-card" draggable="' + (canManageTasks ? 'true' : 'false') + '" data-drag-task-id="' + esc(tk.id) + '">' +
                '<div class="flex-between" style="align-items:flex-start;gap:8px">' +
                '<span class="kanban-card-title">' + esc(window.MaxOneI18n.itemLabel(tk, 'titleKey', 'title')) + '</span>' +
                '<div class="flex-center" style="gap:2px">' +
                (canManageTasks ? '<button type="button" class="icon-btn" style="width:28px;height:28px" data-edit-task="' + esc(tk.id) + '" aria-label="' + esc(t('edit')) + '">' + UI.icon('edit', 'icon-sm') + '</button>' : '') +
                (canManageProjects ? '<button type="button" class="icon-btn btn-danger-ghost" style="width:28px;height:28px" data-delete-task="' + esc(tk.id) + '" aria-label="' + esc(t('delete')) + '">' + UI.icon('trash', 'icon-sm') + '</button>' : '') +
                '</div>' +
                '</div>' +
                '<div class="meta-line" style="font-size:12px">' +
                '<span class="' + UI.getPriorityClass(tk.priority) + '">' + esc(window.MaxOneI18n.getPriorityLabel(tk.priority)) + '</span>' +
                '<span class="meta-sep" aria-hidden="true">·</span>' +
                '<span class="' + (isOverdue ? 'project-deadline-overdue' : '') + ' tabular">' +
                esc(isOverdue ? t('statusOverdue') : window.MaxOneI18n.formatRelativeDate(tk.dueDate)) +
                '</span>' +
                '</div>' +
                '<div class="kanban-card-footer">' +
                '<div class="flex-center">' + UI.renderAvatar(assignee, 'sm') + '<span style="font-size:12px">' + esc(assignee ? assignee.name.split(' ')[0] : '—') + '</span></div>' +
                '</div>' +
                (canManageTasks
                  ? '<div class="kanban-move-row">' +
                    '<label style="font-size:11px;color:var(--text-muted)">' + esc(t('moveTo')) + '</label>' +
                    '<select class="kanban-move-select" data-move-task="' + esc(tk.id) + '" aria-label="' + esc(t('moveTo')) + '">' + moveOpts + '</select>' +
                    '</div>'
                  : '') +
                '</div>'
              );
            }).join('')
          : '<div class="kanban-empty">—</div>';

        return (
          '<div class="kanban-col" data-drop-col="' + colId + '">' +
          '<div class="kanban-col-head">' +
          '<span class="kanban-col-title">' + esc(window.MaxOneI18n.getKanbanLabel(colId)) + '</span>' +
          '<span class="kanban-col-count">' + colTasks.length + '</span>' +
          '</div>' +
          cardsHtml +
          '</div>'
        );
      }).join('');

      return toolbar + '<div class="kanban-board">' + boardHtml + '</div>';
    }

    // List / Responsive Card Table view
    var sorted = tasks.slice().sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return String(a.dueDate).localeCompare(String(b.dueDate));
    });

    var rowsHtml = sorted.length
      ? sorted.map(function (tk) {
          var assignee = window.MaxOneData.getUserById(tk.assigneeId);
          var st = tk.status || (tk.done ? 'done' : 'todo');
          var isOverdue = st !== 'done' && tk.dueDate < todayStr;
          return (
            '<tr>' +
            '<td class="cell-card-title">' +
            '<div class="flex-center" style="gap:10px">' +
            (canManageTasks ? '<button type="button" class="task-checkbox' + (tk.done ? ' is-checked' : '') + '" data-detail-toggle-task="' + esc(tk.id) + '" aria-pressed="' + tk.done + '">' + (tk.done ? UI.icon('check', 'icon-sm') : '') + '</button>' : '') +
            '<span style="font-weight:500;' + (tk.done ? 'text-decoration:line-through;color:var(--text-muted)' : '') + '">' + esc(window.MaxOneI18n.itemLabel(tk, 'titleKey', 'title')) + '</span>' +
            '</div>' +
            '</td>' +
            '<td data-label="' + esc(t('status')) + '">' + esc(window.MaxOneI18n.getKanbanLabel(st)) + '</td>' +
            '<td data-label="' + esc(t('priority')) + '"><span class="' + UI.getPriorityClass(tk.priority) + '">' + esc(window.MaxOneI18n.getPriorityLabel(tk.priority)) + '</span></td>' +
            '<td data-label="' + esc(t('assignee')) + '">' + esc(assignee ? assignee.name : '—') + '</td>' +
            '<td class="col-num" data-label="' + esc(t('dueDate')) + '"><span class="' + (isOverdue ? 'project-deadline-overdue' : '') + '">' + esc(window.MaxOneI18n.formatRelativeDate(tk.dueDate)) + '</span></td>' +
            '<td class="col-num" data-label="' + esc(t('actions')) + '">' +
            '<div class="flex-center" style="justify-content:flex-end;gap:4px">' +
            (canManageTasks ? '<button type="button" class="icon-btn" style="width:32px;height:32px" data-edit-task="' + esc(tk.id) + '" aria-label="' + esc(t('edit')) + '">' + UI.icon('edit', 'icon-sm') + '</button>' : '') +
            (canManageProjects ? '<button type="button" class="icon-btn btn-danger-ghost" style="width:32px;height:32px" data-delete-task="' + esc(tk.id) + '" aria-label="' + esc(t('delete')) + '">' + UI.icon('trash', 'icon-sm') + '</button>' : '') +
            '</div>' +
            '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="6" class="dropdown-empty">' + esc(t('noOpenTasks')) + '</td></tr>';

    return (
      toolbar +
      '<section class="card" style="padding:0;overflow:hidden">' +
      '<div class="table-wrap">' +
      '<table class="data-table responsive-table">' +
      '<thead><tr>' +
      '<th>' + esc(t('modalTaskTitle')) + '</th>' +
      '<th>' + esc(t('status')) + '</th>' +
      '<th>' + esc(t('priority')) + '</th>' +
      '<th>' + esc(t('assignee')) + '</th>' +
      '<th class="col-num">' + esc(t('dueDate')) + '</th>' +
      '<th class="col-num">' + esc(t('actions')) + '</th>' +
      '</tr></thead>' +
      '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></section>'
    );
  }

  function renderDecisionsTab(decisions, user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var canManageProjects = window.MaxOneAuth.can('manageProjects', user);

    var listHtml = decisions.length
      ? decisions.map(function (d) {
          var author = window.MaxOneData.getUserById(d.authorId);
          var summary = window.MaxOneI18n.itemLabel(d, 'summaryKey', 'summary');
          return (
            '<div class="hairline-row" style="align-items:flex-start">' +
            '<div class="flex-center" style="align-items:flex-start;gap:12px;flex:1;min-width:0">' +
            UI.renderAvatar(author, 'sm') +
            '<div class="hairline-main">' +
            '<div class="hairline-title" style="white-space:normal">' + esc(window.MaxOneI18n.itemLabel(d, 'titleKey', 'title')) + '</div>' +
            (summary ? '<div style="font-size:13px;color:var(--text-secondary);margin-top:4px;line-height:1.5">' + esc(summary) + '</div>' : '') +
            '<div class="meta-line" style="margin-top:6px;font-size:12px">' +
            '<span>' + esc(author ? author.name : '—') + '</span>' +
            '<span class="meta-sep" aria-hidden="true">·</span>' +
            '<span class="tabular">' + esc(window.MaxOneI18n.formatDate(d.date)) + '</span>' +
            '</div>' +
            '</div>' +
            '</div>' +
            (canManageProjects ? '<button type="button" class="icon-btn btn-danger-ghost" style="width:32px;height:32px" data-delete-decision="' + esc(d.id) + '" aria-label="' + esc(t('delete')) + '">' + UI.icon('trash', 'icon-sm') + '</button>' : '') +
            '</div>'
          );
        }).join('')
      : '<div class="dropdown-empty">' + esc(t('noDecisionsYet')) + '</div>';

    return (
      '<section class="card">' +
      '<div class="card-header">' +
      '<h3 class="card-title">' + esc(t('tabDecisions')) + '</h3>' +
      (canManageProjects ? '<button type="button" class="btn btn-primary btn-sm" id="tab-add-decision-btn">' + UI.icon('plus', 'icon-sm') + '<span>' + esc(t('addDecisionBtn')) + '</span></button>' : '') +
      '</div>' +
      '<div class="hairline-list">' + listHtml + '</div>' +
      '</section>'
    );
  }

  function renderNotesTab(notes, user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var canManageProjects = window.MaxOneAuth.can('manageProjects', user);

    var cardsHtml = notes.length
      ? '<div class="grid-2">' + notes.map(function (n) {
          var author = window.MaxOneData.getUserById(n.authorId);
          var canEditNote = canManageProjects || (user && n.authorId === user.id);
          return (
            '<article class="card">' +
            '<div class="card-header">' +
            '<div style="min-width:0">' +
            '<h3 class="card-title">' + esc(window.MaxOneI18n.itemLabel(n, 'titleKey', 'title')) + '</h3>' +
            '<p class="card-subtitle">' + esc(author ? author.name : '—') + ' · ' + esc(window.MaxOneI18n.formatRelativeDate(n.updatedAt)) + '</p>' +
            '</div>' +
            (canEditNote
              ? '<div class="flex-center" style="gap:2px">' +
                '<button type="button" class="icon-btn" style="width:32px;height:32px" data-edit-note="' + esc(n.id) + '" aria-label="' + esc(t('edit')) + '">' + UI.icon('edit', 'icon-sm') + '</button>' +
                '<button type="button" class="icon-btn btn-danger-ghost" style="width:32px;height:32px" data-delete-note="' + esc(n.id) + '" aria-label="' + esc(t('delete')) + '">' + UI.icon('trash', 'icon-sm') + '</button>' +
                '</div>'
              : '') +
            '</div>' +
            '<p class="note-card-body">' + esc(window.MaxOneI18n.itemLabel(n, 'bodyKey', 'body')) + '</p>' +
            '</article>'
          );
        }).join('') + '</div>'
      : '<section class="card"><div class="dropdown-empty">' + esc(t('noNotesYet')) + '</div></section>';

    return (
      '<div class="filter-bar" style="justify-content:flex-end">' +
      '<button type="button" class="btn btn-primary btn-sm" id="tab-add-note-btn">' + UI.icon('plus', 'icon-sm') + '<span>' + esc(t('addNoteBtn')) + '</span></button>' +
      '</div>' +
      cardsHtml
    );
  }

  function renderApprovalsTab(approvals, user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var auth = window.MaxOneAuth;
    var canApprove = auth.can('approveItems', user);
    var canFinance = auth.can('viewFinance', user);
    var canManageProjects = auth.can('manageProjects', user);

    var pending = approvals.filter(function (a) { return a.status === 'pending'; });
    var history = approvals.filter(function (a) { return a.status !== 'pending'; });

    var pendingHtml = pending.length
      ? pending.map(function (ap) {
          var req = window.MaxOneData.getUserById(ap.requesterId);
          return (
            '<div class="approval-row">' +
            '<div class="hairline-main">' +
            '<div class="hairline-title">' + esc(window.MaxOneI18n.itemLabel(ap, 'titleKey', 'title')) + '</div>' +
            '<div class="hairline-sub">' +
            esc(window.MaxOneI18n.itemLabel(ap, 'metaKey', 'meta')) +
            (req ? ' · ' + esc(req.name) : '') +
            (canFinance && ap.amount > 0 ? ' · ' + esc(window.MaxOneI18n.formatCurrency(ap.amount)) : '') +
            ' · ' + esc(window.MaxOneI18n.formatDate(ap.date)) +
            '</div>' +
            '</div>' +
            (canApprove
              ? '<div class="approval-actions">' +
                '<button type="button" class="btn btn-secondary btn-sm" data-prj-approval-id="' + esc(ap.id) + '" data-decision="rejected">' + esc(t('rejectBtn')) + '</button>' +
                '<button type="button" class="btn btn-primary btn-sm" data-prj-approval-id="' + esc(ap.id) + '" data-decision="approved">' + esc(t('approveBtn')) + '</button>' +
                '</div>'
              : '') +
            '</div>'
          );
        }).join('')
      : '<div class="dropdown-empty">' + esc(t('noPendingApprovals')) + '</div>';

    var historyHtml = history.length
      ? history.map(function (ap) {
          var reviewer = window.MaxOneData.getUserById(ap.reviewerId);
          var comment = ap.comment || (ap.commentKey ? t(ap.commentKey) : '');
          var statusCls = ap.status === 'approved' ? 'status-active' : 'status-overdue';
          return (
            '<div class="approval-row">' +
            '<div class="hairline-main">' +
            '<div class="flex-between" style="gap:8px">' +
            '<span class="hairline-title">' + esc(window.MaxOneI18n.itemLabel(ap, 'titleKey', 'title')) + '</span>' +
            '<span class="status-text ' + statusCls + '">' + esc(window.MaxOneI18n.getStatusLabel(ap.status)) + '</span>' +
            '</div>' +
            '<div class="hairline-sub">' +
            esc(t('reviewedBy')) + ': ' + esc(reviewer ? reviewer.name : '—') +
            (ap.reviewedAt ? ' · ' + esc(window.MaxOneI18n.formatDate(ap.reviewedAt)) : '') +
            (canFinance && ap.amount > 0 ? ' · ' + esc(window.MaxOneI18n.formatCurrency(ap.amount)) : '') +
            '</div>' +
            (comment ? '<div class="approval-comment">' + esc(comment) + '</div>' : '') +
            '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="dropdown-empty">' + esc(t('noApprovalsYet')) + '</div>';

    return (
      (canManageProjects || canApprove
        ? '<div class="filter-bar" style="justify-content:flex-end">' +
          '<button type="button" class="btn btn-primary btn-sm" id="tab-req-approval-btn">' + UI.icon('plus', 'icon-sm') + '<span>' + esc(t('requestApprovalBtn')) + '</span></button>' +
          '</div>'
        : '') +
      '<div class="stack-2">' +
      '<section class="card">' +
      '<div class="card-header"><h3 class="card-title">' + esc(t('pendingSectionTitle')) + ' (' + pending.length + ')</h3></div>' +
      '<div class="hairline-list">' + pendingHtml + '</div>' +
      '</section>' +
      '<section class="card">' +
      '<div class="card-header"><h3 class="card-title">' + esc(t('approvalHistoryTitle')) + ' (' + history.length + ')</h3></div>' +
      '<div class="hairline-list">' + historyHtml + '</div>' +
      '</section>' +
      '</div>'
    );
  }

  function renderFilesTab(files, user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var canManageDocs = window.MaxOneAuth.can('manageDocuments', user);

    var rowsHtml = files.length
      ? files.map(function (doc) {
          return (
            '<tr>' +
            '<td class="cell-card-title">' +
            '<div class="cell-primary">' + esc(window.MaxOneI18n.itemLabel(doc, 'titleKey', 'title')) + '</div>' +
            '<div class="cell-secondary">' + esc(t(doc.categoryKey)) + '</div>' +
            '</td>' +
            '<td data-label="' + esc(t('format')) + '" class="tabular">' + esc(doc.format) + '</td>' +
            '<td class="col-num" data-label="' + esc(t('size')) + '">' + esc(doc.size) + '</td>' +
            '<td class="col-num" data-label="' + esc(t('updated')) + '">' + esc(window.MaxOneI18n.formatRelativeDate(doc.updatedAt)) + '</td>' +
            '<td class="col-num" data-label="' + esc(t('actions')) + '">' +
            '<div class="flex-center" style="justify-content:flex-end;gap:4px">' +
            (canManageDocs ? '<button type="button" class="icon-btn btn-danger-ghost" style="width:32px;height:32px" data-delete-file="' + esc(doc.id) + '" aria-label="' + esc(t('delete')) + '">' + UI.icon('trash', 'icon-sm') + '</button>' : '—') +
            '</div>' +
            '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="5" class="dropdown-empty">' + esc(t('noFilesYet')) + '</td></tr>';

    return (
      (canManageDocs
        ? '<div class="filter-bar" style="justify-content:flex-end">' +
          '<button type="button" class="btn btn-primary btn-sm" id="tab-upload-file-btn">' + UI.icon('upload', 'icon-sm') + '<span>' + esc(t('uploadFileBtn')) + '</span></button>' +
          '</div>'
        : '') +
      '<section class="card" style="padding:0;overflow:hidden">' +
      '<div class="table-wrap">' +
      '<table class="data-table responsive-table">' +
      '<thead><tr>' +
      '<th>' + esc(t('navDocuments')) + '</th>' +
      '<th>' + esc(t('format')) + '</th>' +
      '<th class="col-num">' + esc(t('size')) + '</th>' +
      '<th class="col-num">' + esc(t('updated')) + '</th>' +
      '<th class="col-num">' + esc(t('actions')) + '</th>' +
      '</tr></thead>' +
      '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div></section>'
    );
  }

  function renderProjectDetail(project, user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var canManageProjects = window.MaxOneAuth.can('manageProjects', user);

    if (detailState.projectId !== project.id) {
      detailState.projectId = project.id;
      detailState.tab = 'overview';
    }

    var metrics = window.MaxOneData.getProjectMetrics(project);
    var cmp = window.MaxOneData.getCompanyById(project.companyId);
    var tasks = window.MaxOneData.getTasksForProject(project.id);
    var decisions = window.MaxOneData.getDecisionsForProject(project.id);
    var notes = window.MaxOneData.getNotesForProject(project.id);
    var approvals = window.MaxOneData.getApprovalsForProject(project.id);
    var files = window.MaxOneData.getFilesForProject(project.id);
    var pTitle = window.MaxOneI18n.itemLabel(project, 'nameKey', 'name');

    var tabs = [
      { id: 'overview', label: t('tabOverview'), count: null },
      { id: 'tasks', label: t('tabTasks'), count: tasks.length },
      { id: 'decisions', label: t('tabDecisions'), count: decisions.length },
      { id: 'notes', label: t('tabNotes'), count: notes.length },
      { id: 'approvals', label: t('tabApprovals'), count: approvals.filter(function (a) { return a.status === 'pending'; }).length },
      { id: 'files', label: t('tabFiles'), count: files.length }
    ];

    var tabsHtml = tabs.map(function (tab) {
      return (
        '<button type="button" class="tab-btn' + (detailState.tab === tab.id ? ' is-active' : '') + '" data-prj-tab="' + tab.id + '">' +
        '<span>' + esc(tab.label) + '</span>' +
        (tab.count !== null ? '<span class="tab-count">' + tab.count + '</span>' : '') +
        '</button>'
      );
    }).join('');

    var tabContent = '';
    if (detailState.tab === 'tasks') tabContent = renderTasksTab(project, tasks, user);
    else if (detailState.tab === 'decisions') tabContent = renderDecisionsTab(decisions, user);
    else if (detailState.tab === 'notes') tabContent = renderNotesTab(notes, user);
    else if (detailState.tab === 'approvals') tabContent = renderApprovalsTab(approvals, user);
    else if (detailState.tab === 'files') tabContent = renderFilesTab(files, user);
    else tabContent = renderOverviewTab(project, metrics, tasks, decisions, user);

    return (
      '<div class="page-header">' +
      '<div>' +
      '<button type="button" class="btn btn-ghost btn-sm" style="margin-left:-12px;margin-bottom:6px" data-action="nav" data-route="projects">' +
      UI.icon('arrowLeft', 'icon-sm') +
      '<span>' + esc(t('backToProjects')) + '</span>' +
      '</button>' +
      '<h2 class="page-title">' + esc(pTitle) + '</h2>' +
      '<div class="meta-line" style="margin-top:4px">' +
      '<span class="tabular">' + esc(project.code) + '</span>' +
      '<span class="meta-sep" aria-hidden="true">·</span>' +
      '<span>' + esc(cmp ? cmp.name : '') + '</span>' +
      '<span class="meta-sep" aria-hidden="true">·</span>' +
      '<span class="' + UI.getPriorityClass(metrics.priority) + '">' + esc(window.MaxOneI18n.getPriorityLabel(metrics.priority)) + '</span>' +
      '<span class="meta-sep" aria-hidden="true">·</span>' +
      '<span class="status-text ' + UI.getStatusClass(metrics.status) + '">' + esc(window.MaxOneI18n.getStatusLabel(metrics.status)) + '</span>' +
      '</div>' +
      '</div>' +
      (canManageProjects
        ? '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="detail-edit-project-btn">' + UI.icon('edit', 'icon-sm') + '<span>' + esc(t('edit')) + '</span></button>' +
          '<button type="button" class="btn btn-secondary btn-sm btn-danger-ghost" id="detail-delete-project-btn">' + UI.icon('trash', 'icon-sm') + '<span>' + esc(t('delete')) + '</span></button>' +
          '</div>'
        : '') +
      '</div>' +
      '<div class="tabs-bar" role="tablist">' + tabsHtml + '</div>' +
      tabContent
    );
  }

  /* ===================== MAIN PROJECTS LIST RENDERER ===================== */

  window.MaxOneViews.projects = function (user, projectId) {
    if (projectId) {
      var selected = window.MaxOneData.getProjectById(projectId);
      if (selected) return renderProjectDetail(selected, user);
    }

    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var auth = window.MaxOneAuth;
    var isPresident = auth.isPresident(user);
    var canManageProjects = auth.can('manageProjects', user);
    var canExport = auth.can('exportData', user);
    var visibleCompanies = auth.getVisibleCompanies(user);
    var viewMode = getProjectsViewMode();
    var todayStr = window.MaxOneData.todayIso();

    var allProjects = auth.getVisibleProjects(user, isPresident ? listState.companyId : 'all');
    var q = listState.search.trim().toLowerCase();
    var filtered = allProjects.filter(function (p) {
      if (listState.status !== 'all' && p.status !== listState.status) return false;
      if (listState.priority !== 'all' && (p.priority || 'medium') !== listState.priority) return false;
      if (q) {
        var title = window.MaxOneI18n.itemLabel(p, 'nameKey', 'name').toLowerCase();
        var cmp = window.MaxOneData.getCompanyById(p.companyId);
        var mgr = window.MaxOneData.getUserById(p.leadId);
        var hay = title + ' ' + p.code.toLowerCase() + ' ' + (cmp ? cmp.name.toLowerCase() : '') + ' ' + (mgr ? mgr.name.toLowerCase() : '');
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    lastFilteredProjects = filtered;

    var hasActiveFilters = listState.search || (isPresident && listState.companyId !== 'all') || listState.status !== 'all' || listState.priority !== 'all';

    var cmpOpts = '<option value="all">' + esc(t('allCompanies')) + '</option>' + visibleCompanies.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (listState.companyId === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');

    var stOpts = '<option value="all">' + esc(t('allStatuses')) + '</option>' + ['active', 'review', 'overdue', 'completed'].map(function (st) {
      return '<option value="' + st + '"' + (listState.status === st ? ' selected' : '') + '>' + esc(window.MaxOneI18n.getStatusLabel(st)) + '</option>';
    }).join('');

    var prioOpts = '<option value="all">' + esc(t('allPriorities')) + '</option>' + PRIORITIES.map(function (pr) {
      return '<option value="' + pr + '"' + (listState.priority === pr ? ' selected' : '') + '>' + esc(window.MaxOneI18n.getPriorityLabel(pr)) + '</option>';
    }).join('');

    var contentHtml = '';
    if (!filtered.length) {
      contentHtml = '<section class="card"><div class="dropdown-empty">' + esc(t('prjEmptyFilter')) + '</div></section>';
    } else if (viewMode === 'grid') {
      contentHtml = '<div class="projects-grid">' + filtered.map(function (p) {
        var cmp = window.MaxOneData.getCompanyById(p.companyId);
        var mgr = window.MaxOneData.getUserById(p.leadId);
        var pTitle = window.MaxOneI18n.itemLabel(p, 'nameKey', 'name');
        var overdue = p.openTasks > 0 && p.nextDeadline < todayStr;
        return (
          '<article class="project-card-shell">' +
          '<button type="button" class="project-card-main" data-action="nav" data-route="projects" data-param="' + esc(p.id) + '">' +
          '<div class="project-cover">' +
          '<span class="project-cover-fallback" aria-hidden="true">' + esc(p.code) + '</span>' +
          '<img src="' + esc(p.coverUrl) + '" alt="' + esc(pTitle) + '" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()" />' +
          '</div>' +
          '<div class="project-card-body">' +
          '<div>' +
          '<h3 class="project-card-title">' + esc(pTitle) + '</h3>' +
          '<div class="project-card-company">' + esc(cmp ? cmp.name : '') + ' · <span class="' + UI.getPriorityClass(p.priority) + '">' + esc(window.MaxOneI18n.getPriorityLabel(p.priority)) + '</span></div>' +
          '</div>' +
          '<div class="project-card-manager">' + UI.renderAvatar(mgr, 'sm') + '<span class="manager-name">' + esc(mgr ? mgr.name : '—') + '</span></div>' +
          '<div class="project-card-progress">' +
          '<div class="flex-between" style="font-size:12px">' +
          '<span class="status-text ' + UI.getStatusClass(p.status) + '">' + esc(window.MaxOneI18n.getStatusLabel(p.status)) + '</span>' +
          '<span class="tabular" style="font-weight:600;color:var(--text-primary)">' + p.progress + '%</span>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill ' + UI.getProgressClass(p.status) + '" data-progress="' + p.progress + '"></div></div>' +
          '</div>' +
          '<div class="project-card-footer">' +
          '<span class="' + (overdue ? 'project-deadline-overdue' : '') + ' tabular">' + esc(window.MaxOneI18n.formatRelativeDate(p.nextDeadline)) + '</span>' +
          '<span class="tabular">' + esc(t('tasksCount', { done: p.doneTasks, total: p.totalTasks })) + '</span>' +
          '</div>' +
          '</div>' +
          '</button>' +
          (canManageProjects
            ? '<div class="project-card-actions">' +
              '<button type="button" class="btn btn-ghost btn-sm" data-list-edit-project="' + esc(p.id) + '">' + UI.icon('edit', 'icon-sm') + '<span>' + esc(t('edit')) + '</span></button>' +
              '<button type="button" class="btn btn-ghost btn-sm btn-danger-ghost" data-list-delete-project="' + esc(p.id) + '">' + UI.icon('trash', 'icon-sm') + '</button>' +
              '</div>'
            : '') +
          '</article>'
        );
      }).join('') + '</div>';
    } else {
      var rowsHtml = filtered.map(function (p) {
        var cmp = window.MaxOneData.getCompanyById(p.companyId);
        var lead = window.MaxOneData.getUserById(p.leadId);
        var pTitle = window.MaxOneI18n.itemLabel(p, 'nameKey', 'name');
        return (
          '<tr>' +
          '<td class="cell-card-title" style="cursor:pointer" data-action="nav" data-route="projects" data-param="' + esc(p.id) + '">' +
          '<div class="cell-primary">' + esc(pTitle) + '</div>' +
          '<div class="cell-secondary">' + esc(p.code) + ' · ' + esc(cmp ? cmp.name : '') + '</div>' +
          '</td>' +
          '<td data-label="' + esc(t('owner')) + '">' + (lead ? esc(lead.name) : '—') + '</td>' +
          '<td data-label="' + esc(t('priority')) + '"><span class="' + UI.getPriorityClass(p.priority) + '">' + esc(window.MaxOneI18n.getPriorityLabel(p.priority)) + '</span></td>' +
          '<td data-label="' + esc(t('progress')) + '" style="min-width:140px">' +
          '<div class="flex-between" style="margin-bottom:4px;font-size:12px">' +
          '<span class="status-text ' + UI.getStatusClass(p.status) + '">' + esc(window.MaxOneI18n.getStatusLabel(p.status)) + '</span>' +
          '<span class="tabular text-muted">' + p.progress + '%</span>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill ' + UI.getProgressClass(p.status) + '" data-progress="' + p.progress + '"></div></div>' +
          '</td>' +
          '<td class="col-num" data-label="' + esc(t('dueDate')) + '">' + esc(window.MaxOneI18n.formatRelativeDate(p.nextDeadline)) + '</td>' +
          (canManageProjects
            ? '<td class="col-num" data-label="' + esc(t('actions')) + '">' +
              '<div class="flex-center" style="justify-content:flex-end;gap:4px">' +
              '<button type="button" class="icon-btn" style="width:32px;height:32px" data-list-edit-project="' + esc(p.id) + '" aria-label="' + esc(t('edit')) + '">' + UI.icon('edit', 'icon-sm') + '</button>' +
              '<button type="button" class="icon-btn btn-danger-ghost" style="width:32px;height:32px" data-list-delete-project="' + esc(p.id) + '" aria-label="' + esc(t('delete')) + '">' + UI.icon('trash', 'icon-sm') + '</button>' +
              '</div>' +
              '</td>'
            : '') +
          '</tr>'
        );
      }).join('');

      contentHtml =
        '<section class="card" style="padding:0;overflow:hidden">' +
        '<div class="table-wrap">' +
        '<table class="data-table responsive-table">' +
        '<thead><tr>' +
        '<th>' + esc(t('prjColProject')) + '</th>' +
        '<th>' + esc(t('owner')) + '</th>' +
        '<th>' + esc(t('priority')) + '</th>' +
        '<th>' + esc(t('progress')) + '</th>' +
        '<th class="col-num">' + esc(t('dueDate')) + '</th>' +
        (canManageProjects ? '<th class="col-num">' + esc(t('actions')) + '</th>' : '') +
        '</tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
        '</table></div></section>';
    }

    return (
      '<div class="page-header">' +
      '<div>' +
      '<h2 class="page-title">' + esc(t('navProjects')) + ' (' + filtered.length + ')</h2>' +
      '<p class="page-subtitle">' + esc(t('projectsSubtitle')) + '</p>' +
      '</div>' +
      '<div class="page-actions">' +
      (canExport
        ? '<button type="button" class="btn btn-secondary" id="list-export-projects-csv">' + UI.icon('download', 'icon-sm') + '<span>' + esc(t('exportProjectsCsv')) + '</span></button>'
        : '') +
      (canManageProjects
        ? '<button type="button" class="btn btn-primary" id="list-new-project-btn">' + UI.icon('plus', 'icon-sm') + '<span>' + esc(t('qaNewProject')) + '</span></button>'
        : '') +
      '</div>' +
      '</div>' +
      '<div class="projects-toolbar">' +
      '<div class="projects-filters">' +
      '<div class="projects-search-wrap">' +
      '<span class="global-search-icon">' + UI.icon('search', 'icon-sm') + '</span>' +
      '<input id="projects-search-input" class="projects-search-input" type="search" value="' + esc(listState.search) + '" placeholder="' + esc(t('projectsSearchPlaceholder')) + '" />' +
      '</div>' +
      (isPresident ? '<select id="projects-company-filter" class="select-input" aria-label="' + esc(t('company')) + '">' + cmpOpts + '</select>' : '') +
      '<select id="projects-status-filter" class="select-input" aria-label="' + esc(t('status')) + '">' + stOpts + '</select>' +
      '<select id="projects-priority-filter" class="select-input" aria-label="' + esc(t('priority')) + '">' + prioOpts + '</select>' +
      (hasActiveFilters ? '<button type="button" class="btn btn-ghost btn-sm" id="projects-clear-filters">' + esc(t('clearFilters')) + '</button>' : '') +
      '</div>' +
      '<div class="segmented" role="group">' +
      '<button type="button" data-view-mode="grid" class="' + (viewMode === 'grid' ? 'is-active' : '') + '">' + UI.icon('grid', 'icon-sm') + '</button>' +
      '<button type="button" data-view-mode="table" class="' + (viewMode === 'table' ? 'is-active' : '') + '">' + UI.icon('list', 'icon-sm') + '</button>' +
      '</div>' +
      '</div>' +
      contentHtml
    );
  };

  /* ===================== EVENT BINDING ===================== */

  window.MaxOneViews.projectsAfterRender = function (user, projectId) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;

    // If viewing Project Detail
    if (projectId) {
      var project = window.MaxOneData.getProjectById(projectId);
      if (!project) return;

      var tabBtns = document.querySelectorAll('[data-prj-tab]');
      for (var tb = 0; tb < tabBtns.length; tb++) {
        tabBtns[tb].addEventListener('click', function () {
          detailState.tab = this.getAttribute('data-prj-tab');
          UI.render();
        });
      }

      var editPrjBtn = document.getElementById('detail-edit-project-btn');
      if (editPrjBtn) editPrjBtn.addEventListener('click', function () { openProjectFormModal(user, project); });

      var delPrjBtn = document.getElementById('detail-delete-project-btn');
      if (delPrjBtn) delPrjBtn.addEventListener('click', function () { confirmDeleteProject(project, user, true); });

      var tvBtns = document.querySelectorAll('[data-task-view]');
      for (var tv = 0; tv < tvBtns.length; tv++) {
        tvBtns[tv].addEventListener('click', function () {
          detailState.taskView = this.getAttribute('data-task-view');
          UI.render();
        });
      }

      var exportTasksBtn = document.getElementById('tab-export-tasks-csv');
      if (exportTasksBtn) {
        exportTasksBtn.addEventListener('click', function () {
          if (!lastProjectTasks.length) {
            UI.toast(t('exportEmptyToast'));
            return;
          }
          window.MaxOneExport.exportTasksCsv(lastProjectTasks);
          UI.toast(t('exportSuccessCsv'));
        });
      }

      var addTaskBtn = document.getElementById('tab-add-task-btn');
      if (addTaskBtn) addTaskBtn.addEventListener('click', function () { openTaskFormModal(user, project.id, null); });

      var editTaskBtns = document.querySelectorAll('[data-edit-task]');
      for (var et = 0; et < editTaskBtns.length; et++) {
        editTaskBtns[et].addEventListener('click', function () {
          var task = window.MaxOneData.getTaskById(this.getAttribute('data-edit-task'));
          if (task) openTaskFormModal(user, project.id, task);
        });
      }

      var delTaskBtns = document.querySelectorAll('[data-delete-task]');
      for (var dt = 0; dt < delTaskBtns.length; dt++) {
        delTaskBtns[dt].addEventListener('click', function () {
          var task = window.MaxOneData.getTaskById(this.getAttribute('data-delete-task'));
          if (!task) return;
          UI.confirmModal({
            title: t('modalDeleteTaskTitle'),
            body: t('modalDeleteTaskBody', { name: window.MaxOneI18n.itemLabel(task, 'titleKey', 'title') }),
            confirmLabel: t('delete'),
            onConfirm: function () {
              window.MaxOneData.deleteTask(task.id, user.id);
              UI.toast(t('taskDeletedToast'));
              UI.render();
            }
          });
        });
      }

      var toggleChecks = document.querySelectorAll('[data-detail-toggle-task]');
      for (var tc = 0; tc < toggleChecks.length; tc++) {
        toggleChecks[tc].addEventListener('click', function () {
          window.MaxOneData.toggleTask(this.getAttribute('data-detail-toggle-task'), user.id);
          UI.toast(t('taskUpdatedToast'));
          UI.render();
        });
      }

      // Mobile / keyboard "Move to" dropdown
      var moveSelects = document.querySelectorAll('[data-move-task]');
      for (var ms = 0; ms < moveSelects.length; ms++) {
        moveSelects[ms].addEventListener('change', function () {
          var tid = this.getAttribute('data-move-task');
          var col = this.value;
          window.MaxOneData.moveTaskStatus(tid, col, user.id);
          UI.toast(t('taskMovedToast', { column: window.MaxOneI18n.getKanbanLabel(col) }));
          UI.render();
        });
      }

      // Desktop Kanban drag and drop
      var dragCards = document.querySelectorAll('[data-drag-task-id]');
      var dropCols = document.querySelectorAll('[data-drop-col]');
      var draggedId = null;

      for (var dc = 0; dc < dragCards.length; dc++) {
        dragCards[dc].addEventListener('dragstart', function (e) {
          draggedId = this.getAttribute('data-drag-task-id');
          this.classList.add('is-dragging');
          if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', draggedId);
          }
        });
        dragCards[dc].addEventListener('dragend', function () {
          this.classList.remove('is-dragging');
          for (var c = 0; c < dropCols.length; c++) dropCols[c].classList.remove('is-drag-over');
        });
      }

      for (var dp = 0; dp < dropCols.length; dp++) {
        (function (colEl) {
          colEl.addEventListener('dragover', function (e) {
            e.preventDefault();
            colEl.classList.add('is-drag-over');
          });
          colEl.addEventListener('dragleave', function () {
            colEl.classList.remove('is-drag-over');
          });
          colEl.addEventListener('drop', function (e) {
            e.preventDefault();
            colEl.classList.remove('is-drag-over');
            var id = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || draggedId;
            var targetCol = colEl.getAttribute('data-drop-col');
            if (!id || !targetCol) return;
            window.MaxOneData.moveTaskStatus(id, targetCol, user.id);
            UI.toast(t('taskMovedToast', { column: window.MaxOneI18n.getKanbanLabel(targetCol) }));
            UI.render();
          });
        })(dropCols[dp]);
      }

      // Decisions
      var addDecBtn = document.getElementById('tab-add-decision-btn');
      if (addDecBtn) addDecBtn.addEventListener('click', function () { openDecisionModal(user, project.id); });

      var delDecBtns = document.querySelectorAll('[data-delete-decision]');
      for (var dd = 0; dd < delDecBtns.length; dd++) {
        delDecBtns[dd].addEventListener('click', function () {
          window.MaxOneData.deleteDecision(this.getAttribute('data-delete-decision'));
          UI.toast(t('decisionDeletedToast'));
          UI.render();
        });
      }

      // Notes
      var addNoteBtn = document.getElementById('tab-add-note-btn');
      if (addNoteBtn) addNoteBtn.addEventListener('click', function () { openNoteModal(user, project.id, null); });

      var editNoteBtns = document.querySelectorAll('[data-edit-note]');
      for (var en = 0; en < editNoteBtns.length; en++) {
        editNoteBtns[en].addEventListener('click', function () {
          var nid = this.getAttribute('data-edit-note');
          var note = window.MaxOneData.getNotesForProject(project.id).filter(function (n) { return n.id === nid; })[0];
          if (note) openNoteModal(user, project.id, note);
        });
      }

      var delNoteBtns = document.querySelectorAll('[data-delete-note]');
      for (var dn = 0; dn < delNoteBtns.length; dn++) {
        delNoteBtns[dn].addEventListener('click', function () {
          window.MaxOneData.deleteNote(this.getAttribute('data-delete-note'));
          UI.toast(t('noteDeletedToast'));
          UI.render();
        });
      }

      // Approvals
      var reqAprBtn = document.getElementById('tab-req-approval-btn');
      if (reqAprBtn) reqAprBtn.addEventListener('click', function () { openRequestApprovalModal(user, project); });

      var aprBtns = document.querySelectorAll('[data-prj-approval-id]');
      for (var ap = 0; ap < aprBtns.length; ap++) {
        aprBtns[ap].addEventListener('click', function () {
          var aid = this.getAttribute('data-prj-approval-id');
          var decision = this.getAttribute('data-decision');
          var apr = window.MaxOneData.getApprovalsForProject(project.id).filter(function (a) { return a.id === aid; })[0];
          if (apr) UI.openApprovalDecisionModal(apr, decision, user);
        });
      }

      // Files
      var uploadFileBtn = document.getElementById('tab-upload-file-btn');
      if (uploadFileBtn) uploadFileBtn.addEventListener('click', function () { openUploadFileModal(user, project); });

      var delFileBtns = document.querySelectorAll('[data-delete-file]');
      for (var df = 0; df < delFileBtns.length; df++) {
        delFileBtns[df].addEventListener('click', function () {
          window.MaxOneData.deleteDocument(this.getAttribute('data-delete-file'));
          UI.toast(t('fileDeletedToast'));
          UI.render();
        });
      }
      return;
    }

    // Projects List View bindings
    var exportPrjBtn = document.getElementById('list-export-projects-csv');
    if (exportPrjBtn) {
      exportPrjBtn.addEventListener('click', function () {
        if (!lastFilteredProjects.length) {
          UI.toast(t('exportEmptyToast'));
          return;
        }
        window.MaxOneExport.exportProjectsCsv(lastFilteredProjects);
        UI.toast(t('exportSuccessCsv'));
      });
    }

    var newPrjBtn = document.getElementById('list-new-project-btn');
    if (newPrjBtn) newPrjBtn.addEventListener('click', function () { openProjectFormModal(user, null); });

    var searchInput = document.getElementById('projects-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        listState.search = searchInput.value;
        var pos = searchInput.selectionStart;
        UI.render();
        var next = document.getElementById('projects-search-input');
        if (next) {
          next.focus();
          try { next.setSelectionRange(pos, pos); } catch (e) {}
        }
      });
    }

    var cmpFilter = document.getElementById('projects-company-filter');
    if (cmpFilter) cmpFilter.addEventListener('change', function () { listState.companyId = cmpFilter.value; UI.render(); });

    var stFilter = document.getElementById('projects-status-filter');
    if (stFilter) stFilter.addEventListener('change', function () { listState.status = stFilter.value; UI.render(); });

    var prioFilter = document.getElementById('projects-priority-filter');
    if (prioFilter) prioFilter.addEventListener('change', function () { listState.priority = prioFilter.value; UI.render(); });

    var clearBtn = document.getElementById('projects-clear-filters');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        listState = { search: '', companyId: 'all', status: 'all', priority: 'all' };
        UI.render();
      });
    }

    var vmBtns = document.querySelectorAll('[data-view-mode]');
    for (var v = 0; v < vmBtns.length; v++) {
      vmBtns[v].addEventListener('click', function () {
        window.MaxOneData.updatePreferences({ projectsViewMode: this.getAttribute('data-view-mode') });
        UI.render();
      });
    }

    var editBtns = document.querySelectorAll('[data-list-edit-project]');
    for (var e = 0; e < editBtns.length; e++) {
      editBtns[e].addEventListener('click', function (ev) {
        ev.stopPropagation();
        var prj = window.MaxOneData.getProjectById(this.getAttribute('data-list-edit-project'));
        if (prj) openProjectFormModal(user, prj);
      });
    }

    var delBtns = document.querySelectorAll('[data-list-delete-project]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function (ev) {
        ev.stopPropagation();
        var prj = window.MaxOneData.getProjectById(this.getAttribute('data-list-delete-project'));
        if (prj) confirmDeleteProject(prj, user, false);
      });
    }
  };
})(window);

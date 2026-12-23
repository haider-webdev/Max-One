/* MAX ONE — Part 4 Documents & Contracts View (Drag-and-Drop, Expiry Tracking & In-Memory Preview) */
(function (window) {
  'use strict';

  window.MaxOneViews = window.MaxOneViews || {};

  var DOC_CATEGORIES = ['docCatLegal', 'docCatFinance', 'docCatOperations', 'docCatHR'];
  var DOC_FORMATS = ['PDF', 'DOCX', 'XLSX', 'PNG', 'JPG', 'CSV', 'TXT', 'JSON', 'MD'];

  var viewState = {
    search: '',
    companyId: 'all',
    categoryKey: 'all',
    expiringOnly: false
  };

  function formatFileSize(bytes) {
    var b = Number(bytes) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return Math.round(b / 1024) + ' KB';
    return (b / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function extractFormat(filename) {
    var parts = String(filename || '').split('.');
    if (parts.length < 2) return 'PDF';
    var ext = parts[parts.length - 1].toUpperCase();
    return ext.slice(0, 6) || 'FILE';
  }

  function stripExtension(filename) {
    var name = String(filename || '');
    var idx = name.lastIndexOf('.');
    return idx > 0 ? name.slice(0, idx) : name;
  }

  function renderProjectOptions(companyId, selectedProjectId) {
    var t = window.MaxOneI18n.t;
    var esc = window.MaxOneUI.esc;
    var data = window.MaxOneData.load();
    var projects = data.projects.filter(function (p) {
      return !companyId || p.companyId === companyId;
    });
    return (
      '<option value="">' +
      esc(t('financeNoProject')) +
      '</option>' +
      projects
        .map(function (p) {
          return (
            '<option value="' +
            esc(p.id) +
            '"' +
            (selectedProjectId === p.id ? ' selected' : '') +
            '>' +
            esc(window.MaxOneI18n.itemLabel(p, 'nameKey', 'name')) +
            '</option>'
          );
        })
        .join('')
    );
  }

  function openDocumentModal(user, existingDoc, droppedFile) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var data = window.MaxOneData.load();
    var isEdit = !!existingDoc;
    var pickedFile = droppedFile || null;

    var auth = window.MaxOneAuth;
    var visibleCompanies = auth.getVisibleCompanies(user);
    var scopedCompany = auth.getScopedCompanyId(viewState.companyId, user);

    var curTitle = isEdit
      ? window.MaxOneI18n.itemLabel(existingDoc, 'titleKey', 'title')
      : pickedFile
        ? stripExtension(pickedFile.name)
        : '';
    var curCompanyId = isEdit
      ? existingDoc.companyId
      : scopedCompany !== 'all'
        ? scopedCompany
        : (visibleCompanies[0] && visibleCompanies[0].id) || 'cmp-maxone';
    var curProjectId = isEdit ? existingDoc.projectId || '' : '';
    var curCategory = isEdit ? existingDoc.categoryKey : 'docCatLegal';
    var curFormat = isEdit
      ? existingDoc.format || 'PDF'
      : pickedFile
        ? extractFormat(pickedFile.name)
        : 'PDF';
    var curSize = isEdit
      ? existingDoc.size || '1.0 MB'
      : pickedFile
        ? formatFileSize(pickedFile.size)
        : '1.2 MB';
    var curExpiry = isEdit ? existingDoc.expiryDate || '' : '';

    var companyOptions = visibleCompanies
      .map(function (c) {
        return (
          '<option value="' +
          esc(c.id) +
          '"' +
          (curCompanyId === c.id ? ' selected' : '') +
          '>' +
          esc(c.name) +
          '</option>'
        );
      })
      .join('');

    var categoryOptions = DOC_CATEGORIES.map(function (ck) {
      return (
        '<option value="' +
        ck +
        '"' +
        (curCategory === ck ? ' selected' : '') +
        '>' +
        esc(t(ck)) +
        '</option>'
      );
    }).join('');

    var formatList = DOC_FORMATS.slice();
    if (curFormat && formatList.indexOf(curFormat.toUpperCase()) === -1) {
      formatList.unshift(curFormat.toUpperCase());
    }
    var formatOptions = formatList
      .map(function (fmt) {
        return (
          '<option value="' +
          esc(fmt) +
          '"' +
          (String(curFormat).toUpperCase() === fmt ? ' selected' : '') +
          '>' +
          esc(fmt) +
          '</option>'
        );
      })
      .join('');

    UI.openModal({
      title: isEdit ? t('docEditTitle') : t('modalUploadDocTitle'),
      wide: true,
      bodyHtml:
        '<form id="doc-form" class="modal-form">' +
        '<div id="doc-form-error"></div>' +
        (!isEdit
          ? '<div class="field">' +
            '<label class="field-label" for="doc-file-input">' +
            esc(t('modalDocFile')) +
            '</label>' +
            '<input id="doc-file-input" class="input" type="file" style="padding:8px 12px" />' +
            '<div id="doc-picked-info" class="text-muted" style="font-size:12px;margin-top:4px">' +
            (pickedFile
              ? esc(t('docFileSelected', { name: pickedFile.name, size: formatFileSize(pickedFile.size) }))
              : '') +
            '</div>' +
            '</div>'
          : '') +
        '<div class="field">' +
        '<label class="field-label" for="doc-title-input">' +
        esc(t('modalDocTitle')) +
        '</label>' +
        '<input id="doc-title-input" class="input" type="text" value="' +
        esc(curTitle) +
        '" placeholder="' +
        esc(t('modalDocTitlePlaceholder')) +
        '" required />' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="doc-company-select">' +
        esc(t('company')) +
        '</label>' +
        '<select id="doc-company-select" class="select-input" style="width:100%">' +
        companyOptions +
        '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="doc-project-select">' +
        esc(t('docOptionalProject')) +
        '</label>' +
        '<select id="doc-project-select" class="select-input" style="width:100%">' +
        renderProjectOptions(curCompanyId, curProjectId) +
        '</select>' +
        '</div>' +
        '</div>' +
        '<div class="modal-form-row">' +
        '<div class="field">' +
        '<label class="field-label" for="doc-category-select">' +
        esc(t('category')) +
        '</label>' +
        '<select id="doc-category-select" class="select-input" style="width:100%">' +
        categoryOptions +
        '</select>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="doc-format-select">' +
        esc(t('modalDocFormat')) +
        '</label>' +
        '<select id="doc-format-select" class="select-input" style="width:100%">' +
        formatOptions +
        '</select>' +
        '</div>' +
        '</div>' +
        '<div class="field">' +
        '<label class="field-label" for="doc-expiry-input">' +
        esc(t('docExpiryDate')) +
        '</label>' +
        '<input id="doc-expiry-input" class="input tabular" type="date" value="' +
        esc(curExpiry) +
        '" />' +
        '</div>' +
        '</form>',
      footerHtml:
        '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
        esc(t('cancel')) +
        '</button>' +
        '<button type="submit" form="doc-form" class="btn btn-primary">' +
        esc(t('save')) +
        '</button>',
      onMount: function () {
        var titleEl = document.getElementById('doc-title-input');
        var companyEl = document.getElementById('doc-company-select');
        var projectEl = document.getElementById('doc-project-select');
        var formatEl = document.getElementById('doc-format-select');
        var fileEl = document.getElementById('doc-file-input');
        var pickedInfo = document.getElementById('doc-picked-info');

        if (titleEl) titleEl.focus();

        if (companyEl && projectEl) {
          companyEl.addEventListener('change', function () {
            projectEl.innerHTML = renderProjectOptions(companyEl.value, '');
          });
        }

        if (fileEl) {
          fileEl.addEventListener('change', function () {
            var f = fileEl.files && fileEl.files[0];
            if (!f) return;
            pickedFile = f;
            curSize = formatFileSize(f.size);
            var ext = extractFormat(f.name);
            if (titleEl && !titleEl.value.trim()) {
              titleEl.value = stripExtension(f.name);
            }
            if (formatEl) {
              var hasOpt = false;
              for (var i = 0; i < formatEl.options.length; i++) {
                if (formatEl.options[i].value === ext) {
                  hasOpt = true;
                  break;
                }
              }
              if (!hasOpt) {
                var opt = document.createElement('option');
                opt.value = ext;
                opt.textContent = ext;
                formatEl.insertBefore(opt, formatEl.firstChild);
              }
              formatEl.value = ext;
            }
            if (pickedInfo) {
              pickedInfo.textContent = t('docFileSelected', { name: f.name, size: curSize });
            }
          });
        }

        var form = document.getElementById('doc-form');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var title = (titleEl.value || '').trim();
          if (!title) {
            document.getElementById('doc-form-error').innerHTML =
              '<div class="form-error">' + esc(t('validationRequired')) + '</div>';
            return;
          }
          var payload = {
            title: title,
            companyId: companyEl.value,
            projectId: projectEl.value || null,
            categoryKey: document.getElementById('doc-category-select').value,
            format: formatEl.value,
            size: curSize,
            expiryDate: document.getElementById('doc-expiry-input').value || ''
          };
          if (isEdit) {
            window.MaxOneData.updateDocument(existingDoc.id, payload);
            UI.toast(t('docUpdatedToast'));
          } else {
            window.MaxOneData.addDocument(
              payload,
              user ? user.id : 'usr-president',
              pickedFile
            );
            UI.toast(t('docUploadedToast'));
          }
          UI.closeModal();
          UI.render();
        });
      }
    });
  }

  function isTextPreviewable(memEntry, doc) {
    var mime = String((memEntry && memEntry.type) || '').toLowerCase();
    var fmt = String((doc && doc.format) || '').toUpperCase();
    return (
      mime.indexOf('text/') === 0 ||
      mime === 'application/json' ||
      ['TXT', 'CSV', 'JSON', 'MD', 'LOG'].indexOf(fmt) !== -1
    );
  }

  function openPreviewModal(doc) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var title = window.MaxOneI18n.itemLabel(doc, 'titleKey', 'title');
    var company = window.MaxOneData.getCompanyById(doc.companyId);
    var mem = window.MaxOneData.getMemoryFile(doc.id);
    var mime = mem ? String(mem.type || '').toLowerCase() : '';
    var fmt = String(doc.format || '').toUpperCase();

    var previewHtml = '';
    if (mem && mem.objectUrl) {
      if (mime.indexOf('image/') === 0 || ['PNG', 'JPG', 'JPEG', 'GIF', 'WEBP', 'SVG'].indexOf(fmt) !== -1) {
        previewHtml =
          '<p class="text-muted" style="font-size:12px;margin:0 0 10px">' +
          esc(t('docPreviewMemoryNote')) +
          '</p>' +
          '<img class="doc-preview-frame" src="' +
          esc(mem.objectUrl) +
          '" alt="' +
          esc(title) +
          '" />';
      } else if (mime === 'application/pdf' || fmt === 'PDF') {
        previewHtml =
          '<p class="text-muted" style="font-size:12px;margin:0 0 10px">' +
          esc(t('docPreviewMemoryNote')) +
          '</p>' +
          '<iframe class="doc-preview-frame" src="' +
          esc(mem.objectUrl) +
          '" title="' +
          esc(title) +
          '"></iframe>';
      } else if (isTextPreviewable(mem, doc) && mem.file) {
        previewHtml =
          '<p class="text-muted" style="font-size:12px;margin:0 0 10px">' +
          esc(t('docPreviewMemoryNote')) +
          '</p>' +
          '<pre id="doc-text-preview" class="doc-preview-text">...</pre>';
      } else {
        previewHtml =
          '<p style="margin:0 0 10px;color:var(--text-primary)">' +
          esc(t('docPreviewMemoryNote')) +
          '</p>' +
          '<div class="breakdown-stat">' +
          '<div class="cell-primary">' +
          esc(mem.name) +
          '</div>' +
          '<div class="cell-secondary">' +
          esc(formatFileSize(mem.size)) +
          (mem.type ? ' · ' + esc(mem.type) : '') +
          '</div>' +
          '</div>';
      }
    } else {
      previewHtml =
        '<div class="company-isolation-banner" style="margin-bottom:12px">' +
        '<span>' +
        esc(t('docPreviewMissing')) +
        '</span>' +
        '</div>' +
        '<div class="breakdown-stat">' +
        '<div class="cell-primary">' +
        esc(title) +
        '</div>' +
        '<div class="cell-secondary" style="margin-top:4px">' +
        esc(company ? company.name : '') +
        ' · ' +
        esc(t(doc.categoryKey)) +
        ' · ' +
        esc(doc.format) +
        ' · ' +
        esc(doc.size) +
        '</div>' +
        '</div>';
    }

    var metaHtml =
      '<div class="flex-between" style="flex-wrap:wrap;gap:8px;margin-bottom:12px">' +
      '<span class="text-muted" style="font-size:12px">' +
      esc(company ? company.name : '') +
      ' · ' +
      esc(t(doc.categoryKey)) +
      ' · ' +
      esc(doc.format) +
      ' · ' +
      esc(doc.size) +
      '</span>' +
      UI.renderExpiryLabel(doc) +
      '</div>';

    var footerHtml =
      (mem && mem.objectUrl
        ? '<a class="btn btn-primary" href="' +
          esc(mem.objectUrl) +
          '" download="' +
          esc(mem.name || title) +
          '">' +
          UI.icon('download', 'icon-sm') +
          '<span>' +
          esc(t('docDownloadBtn')) +
          '</span>' +
          '</a>'
        : '') +
      '<button type="button" class="btn btn-secondary" data-action="close-modal">' +
      esc(t('close')) +
      '</button>';

    UI.openModal({
      title: t('docPreviewTitle') + ' — ' + title,
      wide: true,
      bodyHtml: metaHtml + previewHtml,
      footerHtml: footerHtml,
      onMount: function () {
        var pre = document.getElementById('doc-text-preview');
        if (pre && mem && mem.file && typeof FileReader !== 'undefined') {
          var reader = new FileReader();
          reader.onload = function () {
            pre.textContent = String(reader.result || '').slice(0, 40000);
          };
          reader.readAsText(mem.file);
        }
      }
    });
  }

  window.MaxOneViews.documents = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;
    var esc = UI.esc;
    var auth = window.MaxOneAuth;
    var isPresident = auth.isPresident(user);
    var canManage = auth.can('manageDocuments', user);
    var visibleCompanies = auth.getVisibleCompanies(user);
    var scopedCompany = auth.getScopedCompanyId(viewState.companyId, user);

    if (isPresident && viewState.companyId !== 'all' && !window.MaxOneData.getCompanyById(viewState.companyId)) {
      viewState.companyId = 'all';
      scopedCompany = 'all';
    }

    var visibleDocs = auth.getVisibleDocuments(user, scopedCompany);
    var query = viewState.search.trim().toLowerCase();
    var filtered = visibleDocs.filter(function (doc) {
      if (viewState.categoryKey !== 'all' && doc.categoryKey !== viewState.categoryKey) return false;
      if (viewState.expiringOnly) {
        var st = window.MaxOneData.getDocumentExpiryState(doc).state;
        if (st !== 'expiring' && st !== 'expired') return false;
      }
      if (query) {
        var title = window.MaxOneI18n.itemLabel(doc, 'titleKey', 'title').toLowerCase();
        var cmp = window.MaxOneData.getCompanyById(doc.companyId);
        var cmpName = cmp ? cmp.name.toLowerCase() : '';
        var cat = t(doc.categoryKey).toLowerCase();
        var fmt = String(doc.format || '').toLowerCase();
        if (
          title.indexOf(query) === -1 &&
          cmpName.indexOf(query) === -1 &&
          cat.indexOf(query) === -1 &&
          fmt.indexOf(query) === -1
        ) {
          return false;
        }
      }
      return true;
    });

    var companyOptions =
      '<option value="all"' +
      (scopedCompany === 'all' ? ' selected' : '') +
      '>' +
      esc(t('allCompanies')) +
      '</option>' +
      visibleCompanies
        .map(function (c) {
          return (
            '<option value="' +
            esc(c.id) +
            '"' +
            (scopedCompany === c.id ? ' selected' : '') +
            '>' +
            esc(c.name) +
            '</option>'
          );
        })
        .join('');

    var categoryOptions =
      '<option value="all"' +
      (viewState.categoryKey === 'all' ? ' selected' : '') +
      '>' +
      esc(t('docAllCategories')) +
      '</option>' +
      DOC_CATEGORIES.map(function (ck) {
        return (
          '<option value="' +
          ck +
          '"' +
          (viewState.categoryKey === ck ? ' selected' : '') +
          '>' +
          esc(t(ck)) +
          '</option>'
        );
      }).join('');

    var rowsHtml = filtered
      .map(function (doc) {
        var company = window.MaxOneData.getCompanyById(doc.companyId);
        var project = doc.projectId ? window.MaxOneData.getProjectById(doc.projectId) : null;
        var projectLabel = project ? window.MaxOneI18n.itemLabel(project, 'nameKey', 'name') : '';
        var hasMemory = !!window.MaxOneData.getMemoryFile(doc.id);

        return (
          '<tr>' +
          '<td class="cell-card-title">' +
          '<div class="cell-primary">' +
          esc(window.MaxOneI18n.itemLabel(doc, 'titleKey', 'title')) +
          '</div>' +
          '<div class="cell-secondary">' +
          esc(doc.format) +
          (projectLabel ? ' · ' + esc(projectLabel) : '') +
          (hasMemory ? ' · ' + esc(t('docPreviewMemoryNote')) : '') +
          '</div>' +
          '</td>' +
          '<td data-label="' +
          esc(t('company')) +
          '">' +
          esc(company ? company.name : '') +
          '</td>' +
          '<td data-label="' +
          esc(t('category')) +
          '">' +
          esc(t(doc.categoryKey)) +
          '</td>' +
          '<td data-label="' +
          esc(t('docExpiryDate')) +
          '">' +
          UI.renderExpiryLabel(doc) +
          '</td>' +
          '<td class="col-num" data-label="' +
          esc(t('size')) +
          '">' +
          esc(doc.size) +
          '</td>' +
          '<td class="col-num" data-label="' +
          esc(t('updated')) +
          '">' +
          '<div>' +
          esc(window.MaxOneI18n.formatRelativeDate(doc.updatedAt)) +
          '</div>' +
          '<div class="cell-secondary">' +
          esc(window.MaxOneI18n.formatDate(doc.updatedAt)) +
          '</div>' +
          '</td>' +
          '<td class="col-num" data-label="' +
          esc(t('actions')) +
          '">' +
          '<div class="row-actions">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-preview-doc="' +
          esc(doc.id) +
          '" title="' +
          esc(t('docPreviewBtn')) +
          '" aria-label="' +
          esc(t('docPreviewBtn')) +
          '">' +
          UI.icon('eye', 'icon-sm') +
          '</button>' +
          (canManage
            ? '<button type="button" class="btn btn-ghost btn-sm" data-edit-doc="' +
              esc(doc.id) +
              '" title="' +
              esc(t('edit')) +
              '" aria-label="' +
              esc(t('edit')) +
              '">' +
              UI.icon('edit', 'icon-sm') +
              '</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-delete-doc="' +
              esc(doc.id) +
              '" title="' +
              esc(t('delete')) +
              '" aria-label="' +
              esc(t('delete')) +
              '">' +
              UI.icon('trash', 'icon-sm') +
              '</button>'
            : '') +
          '</div>' +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    return (
      '<div class="page-header">' +
      '<div>' +
      '<h2 class="page-title">' +
      esc(t('navDocuments')) +
      '</h2>' +
      '<p class="page-subtitle">' +
      esc(t('documentsSubtitle')) +
      '</p>' +
      '</div>' +
      (canManage
        ? '<button type="button" class="btn btn-primary" id="btn-upload-doc">' +
          UI.icon('upload', 'icon-sm') +
          '<span>' +
          esc(t('qaUploadDoc')) +
          '</span>' +
          '</button>'
        : '') +
      '</div>' +

      (canManage
        ? '<div id="doc-dropzone" class="doc-dropzone" role="button" tabindex="0" aria-label="' +
          esc(t('docDropTitle')) +
          '">' +
          UI.icon('upload') +
          '<div class="doc-dropzone-title">' +
          esc(t('docDropTitle')) +
          '</div>' +
          '<div class="doc-dropzone-sub">' +
          esc(t('docDropSub')) +
          '</div>' +
          '<input id="doc-drop-file-input" type="file" hidden />' +
          '</div>'
        : '') +

      '<div class="projects-toolbar">' +
      '<div class="projects-filters">' +
      '<div class="projects-search-wrap">' +
      '<span class="global-search-icon">' +
      UI.icon('search', 'icon-sm') +
      '</span>' +
      '<input id="doc-search-input" class="projects-search-input" type="search" value="' +
      esc(viewState.search) +
      '" placeholder="' +
      esc(t('docSearchPlaceholder')) +
      '" />' +
      '</div>' +
      (isPresident
        ? '<select id="doc-filter-company" class="select-input" aria-label="' +
          esc(t('company')) +
          '">' +
          companyOptions +
          '</select>'
        : '') +
      '<select id="doc-filter-category" class="select-input" aria-label="' +
      esc(t('category')) +
      '">' +
      categoryOptions +
      '</select>' +
      '<button type="button" id="doc-filter-expiring" class="btn ' +
      (viewState.expiringOnly ? 'btn-primary' : 'btn-secondary') +
      '">' +
      UI.icon('alert', 'icon-sm') +
      '<span>' +
      esc(t('docExpiringFilter')) +
      '</span>' +
      '</button>' +
      '</div>' +
      '</div>' +

      '<section class="card" style="padding:0;overflow:hidden">' +
      (filtered.length
        ? '<div class="table-wrap">' +
          '<table class="data-table responsive-table">' +
          '<thead>' +
          '<tr>' +
          '<th>' +
          esc(t('navDocuments')) +
          '</th>' +
          '<th>' +
          esc(t('company')) +
          '</th>' +
          '<th>' +
          esc(t('category')) +
          '</th>' +
          '<th>' +
          esc(t('docExpiryDate')) +
          '</th>' +
          '<th class="col-num">' +
          esc(t('size')) +
          '</th>' +
          '<th class="col-num">' +
          esc(t('updated')) +
          '</th>' +
          '<th class="col-num">' +
          esc(t('actions')) +
          '</th>' +
          '</tr>' +
          '</thead>' +
          '<tbody>' +
          rowsHtml +
          '</tbody>' +
          '</table>' +
          '</div>'
        : '<div style="padding:32px;text-align:center;color:var(--text-muted);font-size:14px">' +
          esc(t('docEmptyFilter')) +
          '</div>') +
      '</section>'
    );
  };

  window.MaxOneViews.documentsAfterRender = function (user) {
    var t = window.MaxOneI18n.t;
    var UI = window.MaxOneUI;

    var uploadBtn = document.getElementById('btn-upload-doc');
    if (uploadBtn) {
      uploadBtn.addEventListener('click', function () {
        openDocumentModal(user, null, null);
      });
    }

    var dropzone = document.getElementById('doc-dropzone');
    var dropInput = document.getElementById('doc-drop-file-input');
    if (dropzone && dropInput) {
      dropzone.addEventListener('click', function (e) {
        if (e.target === dropInput) return;
        dropInput.value = '';
        dropInput.click();
      });

      dropzone.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          dropInput.value = '';
          dropInput.click();
        }
      });

      dropInput.addEventListener('change', function () {
        var file = dropInput.files && dropInput.files[0];
        if (file) openDocumentModal(user, null, file);
      });

      dropzone.addEventListener('dragover', function (e) {
        e.preventDefault();
        dropzone.classList.add('is-drag-over');
      });

      dropzone.addEventListener('dragleave', function () {
        dropzone.classList.remove('is-drag-over');
      });

      dropzone.addEventListener('drop', function (e) {
        e.preventDefault();
        dropzone.classList.remove('is-drag-over');
        var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) openDocumentModal(user, null, file);
      });
    }

    var searchInput = document.getElementById('doc-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        viewState.search = this.value;
        var pos = this.selectionStart;
        UI.render();
        var next = document.getElementById('doc-search-input');
        if (next) {
          next.focus();
          if (typeof pos === 'number') {
            try { next.setSelectionRange(pos, pos); } catch (err) {}
          }
        }
      });
    }

    var cmpFilter = document.getElementById('doc-filter-company');
    if (cmpFilter) {
      cmpFilter.addEventListener('change', function () {
        viewState.companyId = this.value || 'all';
        UI.render();
      });
    }

    var catFilter = document.getElementById('doc-filter-category');
    if (catFilter) {
      catFilter.addEventListener('change', function () {
        viewState.categoryKey = this.value || 'all';
        UI.render();
      });
    }

    var expBtn = document.getElementById('doc-filter-expiring');
    if (expBtn) {
      expBtn.addEventListener('click', function () {
        viewState.expiringOnly = !viewState.expiringOnly;
        UI.render();
      });
    }

    var previewBtns = document.querySelectorAll('[data-preview-doc]');
    for (var i = 0; i < previewBtns.length; i++) {
      previewBtns[i].addEventListener('click', function () {
        var doc = window.MaxOneData.getDocumentById(this.getAttribute('data-preview-doc'));
        if (doc) openPreviewModal(doc);
      });
    }

    var editBtns = document.querySelectorAll('[data-edit-doc]');
    for (var j = 0; j < editBtns.length; j++) {
      editBtns[j].addEventListener('click', function () {
        var doc = window.MaxOneData.getDocumentById(this.getAttribute('data-edit-doc'));
        if (doc) openDocumentModal(user, doc, null);
      });
    }

    var delBtns = document.querySelectorAll('[data-delete-doc]');
    for (var k = 0; k < delBtns.length; k++) {
      delBtns[k].addEventListener('click', function () {
        var doc = window.MaxOneData.getDocumentById(this.getAttribute('data-delete-doc'));
        if (!doc) return;
        var label = window.MaxOneI18n.itemLabel(doc, 'titleKey', 'title');
        UI.confirmModal({
          title: t('docDeleteTitle'),
          body: t('docDeleteBody', { name: label }),
          confirmLabel: t('delete'),
          onConfirm: function () {
            window.MaxOneData.deleteDocument(doc.id);
            UI.toast(t('fileDeletedToast'));
            UI.render();
          }
        });
      });
    }
  };
})(window);

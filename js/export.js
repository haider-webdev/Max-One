/* MAX ONE — Part 5 Export Engine (UTF-8 BOM CSV & Pure Binary PDF 1.4 Generator)
 * Zero external libraries — works offline and from file://.
 */
(function (window) {
  'use strict';

  var UTF8_BOM = '\uFEFF';

  function csvCell(val) {
    var s = String(val == null ? '' : val);
    // Neutralize CSV formula injection in spreadsheet tools
    if (/^[=+\-@\t\r]/.test(s) && isNaN(Number(s))) {
      s = "'" + s;
    }
    if (/[",\r\n;]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function toCsv(headers, rows) {
    var lines = [];
    lines.push(headers.map(csvCell).join(','));
    for (var i = 0; i < rows.length; i++) {
      lines.push(rows[i].map(csvCell).join(','));
    }
    return UTF8_BOM + lines.join('\r\n');
  }

  function triggerDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      try { URL.revokeObjectURL(url); } catch (e) {}
    }, 800);
  }

  function downloadCsv(filename, headers, rows) {
    var csv = toCsv(headers, rows);
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    triggerDownload(blob, filename);
    return csv;
  }

  function dateStamp() {
    return window.MaxOneData.todayIso();
  }

  /* ===================== BINARY PDF 1.4 BUILDER ===================== */
  function strToBytes(str) {
    var arr = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) {
      arr[i] = str.charCodeAt(i) & 0xff;
    }
    return arr;
  }

  function concatUint8(chunks) {
    var total = 0;
    for (var i = 0; i < chunks.length; i++) total += chunks[i].length;
    var out = new Uint8Array(total);
    var offset = 0;
    for (var j = 0; j < chunks.length; j++) {
      out.set(chunks[j], offset);
      offset += chunks[j].length;
    }
    return out;
  }

  function dataUrlToBytes(dataUrl) {
    var idx = dataUrl.indexOf(',');
    var b64 = idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) & 0xff;
    return bytes;
  }

  // Builds a valid multi-page A4 PDF 1.4 embedding JPEG pages
  function buildPdfFromJpegs(pages) {
    var pageW = 595.28; // A4 width in pt
    var pageH = 841.89; // A4 height in pt
    var objects = []; // index 0 unused; 1-based PDF object ids
    var offsets = [0];

    function addObj(parts) {
      var id = objects.length + 1;
      objects.push({ id: id, parts: parts });
      return id;
    }

    // Reserve catalog (1) and pages (2)
    var catalogId = addObj([]);
    var pagesId = addObj([]);
    var pageIds = [];

    for (var p = 0; p < pages.length; p++) {
      var pg = pages[p];
      var imgId = addObj([
        strToBytes(
          '<< /Type /XObject /Subtype /Image /Width ' +
            pg.pixelWidth +
            ' /Height ' +
            pg.pixelHeight +
            ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
            pg.bytes.length +
            ' >>\nstream\n'
        ),
        pg.bytes,
        strToBytes('\nendstream')
      ]);

      var contentStr =
        'q\n' +
        pageW.toFixed(2) +
        ' 0 0 ' +
        pageH.toFixed(2) +
        ' 0 0 cm\n/Im' +
        p +
        ' Do\nQ\n';
      var contentBytes = strToBytes(contentStr);
      var contentId = addObj([
        strToBytes('<< /Length ' + contentBytes.length + ' >>\nstream\n'),
        contentBytes,
        strToBytes('\nendstream')
      ]);

      var pageId = addObj([
        strToBytes(
          '<< /Type /Page /Parent ' +
            pagesId +
            ' 0 R /MediaBox [0 0 ' +
            pageW.toFixed(2) +
            ' ' +
            pageH.toFixed(2) +
            '] /Resources << /XObject << /Im' +
            p +
            ' ' +
            imgId +
            ' 0 R >> >> /Contents ' +
            contentId +
            ' 0 R >>'
        )
      ]);
      pageIds.push(pageId);
    }

    objects[catalogId - 1].parts = [
      strToBytes('<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>')
    ];
    objects[pagesId - 1].parts = [
      strToBytes(
        '<< /Type /Pages /Kids [' +
          pageIds
            .map(function (id) {
              return id + ' 0 R';
            })
            .join(' ') +
          '] /Count ' +
          pageIds.length +
          ' >>'
      )
    ];

    var chunks = [];
    var cursor = 0;
    function push(bytes) {
      chunks.push(bytes);
      cursor += bytes.length;
    }

    push(strToBytes('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n'));
    for (var i = 0; i < objects.length; i++) {
      offsets[objects[i].id] = cursor;
      push(strToBytes(objects[i].id + ' 0 obj\n'));
      for (var k = 0; k < objects[i].parts.length; k++) push(objects[i].parts[k]);
      push(strToBytes('\nendobj\n'));
    }

    var xrefStart = cursor;
    var xref = 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
    for (var o = 1; o <= objects.length; o++) {
      var offStr = String(offsets[o]).padStart(10, '0');
      xref += offStr + ' 00000 n \n';
    }
    xref +=
      'trailer\n<< /Size ' +
      (objects.length + 1) +
      ' /Root ' +
      catalogId +
      ' 0 R >>\nstartxref\n' +
      xrefStart +
      '\n%%EOF';
    push(strToBytes(xref));

    return concatUint8(chunks);
  }

  /* ===================== CANVAS REPORT RENDERER ===================== */
  function truncateText(ctx, text, maxWidth) {
    var str = String(text == null ? '' : text);
    if (ctx.measureText(str).width <= maxWidth) return str;
    while (str.length > 1 && ctx.measureText(str + '...').width > maxWidth) {
      str = str.slice(0, -1);
    }
    return str + '...';
  }

  function wrapLines(ctx, text, maxWidth) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var lines = [];
    var current = words[0];
    for (var i = 1; i < words.length; i++) {
      var test = current + ' ' + words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  }

  function createReportPdfPages(opts) {
    var t = window.MaxOneI18n.t;
    var fmt = window.MaxOneI18n.formatCurrency;
    var W = 1240;
    var H = 1754;
    var M = 76;
    var CW = W - M * 2;
    var FONT = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';

    var pages = [];
    var canvas = null;
    var ctx = null;
    var y = 0;

    function startPage(isFirst) {
      canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, H);

      // Accent top rule
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(0, 0, W, isFirst ? 10 : 6);

      if (isFirst) {
        ctx.fillStyle = '#111827';
        ctx.font = '700 38px ' + FONT;
        ctx.fillText('MAX ONE', M, 84);

        ctx.fillStyle = '#6B7280';
        ctx.font = '500 20px ' + FONT;
        ctx.fillText(opts.subtitle, M, 118);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#111827';
        ctx.font = '600 22px ' + FONT;
        ctx.fillText(opts.reportTitle, W - M, 80);
        ctx.fillStyle = '#6B7280';
        ctx.font = '400 18px ' + FONT;
        ctx.fillText(opts.dateLabel + ' · ' + opts.scopeLabel, W - M, 114);
        ctx.textAlign = 'left';

        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(M, 146);
        ctx.lineTo(W - M, 146);
        ctx.stroke();

        y = 186;
      } else {
        ctx.fillStyle = '#6B7280';
        ctx.font = '600 18px ' + FONT;
        ctx.fillText('MAX ONE — ' + opts.reportTitle, M, 58);
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(M, 74);
        ctx.lineTo(W - M, 74);
        ctx.stroke();
        y = 112;
      }
    }

    function finishPage() {
      // Footer
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(M, H - 72);
      ctx.lineTo(W - M, H - 72);
      ctx.stroke();

      ctx.fillStyle = '#9CA3AF';
      ctx.font = '400 16px ' + FONT;
      ctx.fillText(opts.footerNote, M, H - 40);

      ctx.textAlign = 'right';
      ctx.fillText(String(pages.length + 1), W - M, H - 40);
      ctx.textAlign = 'left';

      var dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      pages.push({
        pixelWidth: W,
        pixelHeight: H,
        bytes: dataUrlToBytes(dataUrl)
      });
    }

    function ensureSpace(heightNeeded) {
      if (y + heightNeeded > H - 104) {
        finishPage();
        startPage(false);
      }
    }

    function drawSectionTitle(title) {
      ensureSpace(64);
      ctx.fillStyle = '#111827';
      ctx.font = '600 24px ' + FONT;
      ctx.fillText(title, M, y + 26);
      y += 46;
    }

    startPage(true);

    // KPI grid
    drawSectionTitle(t('pdfSectionSummary'));
    var kpis = opts.kpis || [];
    var cols = 3;
    var gap = 18;
    var cardW = Math.floor((CW - gap * (cols - 1)) / cols);
    var cardH = 98;
    for (var i = 0; i < kpis.length; i++) {
      var col = i % cols;
      var row = Math.floor(i / cols);
      if (col === 0 && i > 0) y += cardH + gap;
      if (col === 0) ensureSpace(cardH + 16);
      var x = M + col * (cardW + gap);

      ctx.fillStyle = '#F6F7F9';
      ctx.fillRect(x, y, cardW, cardH);
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, cardW, cardH);

      ctx.fillStyle = '#6B7280';
      ctx.font = '500 17px ' + FONT;
      ctx.fillText(truncateText(ctx, kpis[i].label, cardW - 36), x + 18, y + 36);

      ctx.fillStyle = kpis[i].color || '#111827';
      ctx.font = '700 26px ' + FONT;
      ctx.fillText(truncateText(ctx, kpis[i].value, cardW - 36), x + 18, y + 74);
    }
    if (kpis.length > 0) y += cardH + 34;

    // Comment box if present
    if (opts.comment) {
      ctx.font = '400 19px ' + FONT;
      var lines = wrapLines(ctx, opts.comment, CW - 44);
      var boxH = 56 + lines.length * 28;
      ensureSpace(boxH + 20);
      ctx.fillStyle = '#EFF6FF';
      ctx.fillRect(M, y, CW, boxH);
      ctx.fillStyle = '#1D4ED8';
      ctx.fillRect(M, y, 6, boxH);
      ctx.font = '600 17px ' + FONT;
      ctx.fillText(t('reportCommentLabel'), M + 22, y + 30);
      ctx.fillStyle = '#1F2937';
      ctx.font = '400 19px ' + FONT;
      for (var l = 0; l < lines.length; l++) {
        ctx.fillText(lines[l], M + 22, y + 60 + l * 28);
      }
      y += boxH + 32;
    }

    // Projects table
    if (opts.projects && opts.projects.length) {
      drawSectionTitle(t('navProjects'));
      var pCols = [
        { label: t('prjColProject'), w: 390, align: 'left' },
        { label: t('company'), w: 220, align: 'left' },
        { label: t('status'), w: 140, align: 'left' },
        { label: t('progress'), w: 130, align: 'right' },
        { label: t('dueDate'), w: CW - 880, align: 'right' }
      ];
      ensureSpace(90);
      ctx.fillStyle = '#F6F7F9';
      ctx.fillRect(M, y, CW, 42);
      ctx.strokeStyle = '#D1D5DB';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(M, y + 42);
      ctx.lineTo(W - M, y + 42);
      ctx.stroke();

      var px = M;
      ctx.fillStyle = '#4B5563';
      ctx.font = '600 16px ' + FONT;
      for (var hc = 0; hc < pCols.length; hc++) {
        if (pCols[hc].align === 'right') {
          ctx.textAlign = 'right';
          ctx.fillText(pCols[hc].label, px + pCols[hc].w - 12, y + 27);
          ctx.textAlign = 'left';
        } else {
          ctx.fillText(pCols[hc].label, px + 12, y + 27);
        }
        px += pCols[hc].w;
      }
      y += 42;

      for (var pi = 0; pi < opts.projects.length; pi++) {
        var pr = opts.projects[pi];
        ensureSpace(46);
        if (pi % 2 === 1) {
          ctx.fillStyle = '#FAFAFB';
          ctx.fillRect(M, y, CW, 44);
        }
        var vals = [
          pr.name,
          pr.company,
          pr.status,
          pr.progress + '%',
          pr.dueDate
        ];
        px = M;
        ctx.font = '400 16px ' + FONT;
        for (var vc = 0; vc < pCols.length; vc++) {
          ctx.fillStyle = vc === 0 ? '#111827' : '#374151';
          if (vc === 0) ctx.font = '600 16px ' + FONT;
          else ctx.font = '400 16px ' + FONT;
          if (pCols[vc].align === 'right') {
            ctx.textAlign = 'right';
            ctx.fillText(truncateText(ctx, vals[vc], pCols[vc].w - 20), px + pCols[vc].w - 12, y + 28);
            ctx.textAlign = 'left';
          } else {
            ctx.fillText(truncateText(ctx, vals[vc], pCols[vc].w - 20), px + 12, y + 28);
          }
          px += pCols[vc].w;
        }
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(M, y + 44);
        ctx.lineTo(W - M, y + 44);
        ctx.stroke();
        y += 44;
      }
      y += 30;
    }

    // Financial ledger table (only if user can view Finance)
    if (opts.includeFinance && opts.transactions && opts.transactions.length) {
      drawSectionTitle(t('navFinance'));
      var fCols = [
        { label: t('reference'), w: 180, align: 'left' },
        { label: t('description'), w: 340, align: 'left' },
        { label: t('company'), w: 200, align: 'left' },
        { label: t('txColType'), w: 120, align: 'left' },
        { label: t('amount'), w: CW - 840, align: 'right' }
      ];
      ensureSpace(90);
      ctx.fillStyle = '#F6F7F9';
      ctx.fillRect(M, y, CW, 42);
      ctx.strokeStyle = '#D1D5DB';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(M, y + 42);
      ctx.lineTo(W - M, y + 42);
      ctx.stroke();

      var fx = M;
      ctx.fillStyle = '#4B5563';
      ctx.font = '600 16px ' + FONT;
      for (var fhc = 0; fhc < fCols.length; fhc++) {
        if (fCols[fhc].align === 'right') {
          ctx.textAlign = 'right';
          ctx.fillText(fCols[fhc].label, fx + fCols[fhc].w - 12, y + 27);
          ctx.textAlign = 'left';
        } else {
          ctx.fillText(fCols[fhc].label, fx + 12, y + 27);
        }
        fx += fCols[fhc].w;
      }
      y += 42;

      for (var ti = 0; ti < opts.transactions.length; ti++) {
        var tx = opts.transactions[ti];
        ensureSpace(46);
        if (ti % 2 === 1) {
          ctx.fillStyle = '#FAFAFB';
          ctx.fillRect(M, y, CW, 44);
        }
        var tVals = [
          tx.ref,
          tx.label,
          tx.company,
          tx.typeLabel,
          (tx.isIncome ? '+' : '-') + fmt(tx.amount)
        ];
        fx = M;
        for (var tvc = 0; tvc < fCols.length; tvc++) {
          ctx.font = tvc === 4 ? '600 16px ' + FONT : '400 16px ' + FONT;
          ctx.fillStyle = tvc === 4 ? (tx.isIncome ? '#16A34A' : '#111827') : '#374151';
          if (fCols[tvc].align === 'right') {
            ctx.textAlign = 'right';
            ctx.fillText(truncateText(ctx, tVals[tvc], fCols[tvc].w - 20), fx + fCols[tvc].w - 12, y + 28);
            ctx.textAlign = 'left';
          } else {
            ctx.fillText(truncateText(ctx, tVals[tvc], fCols[tvc].w - 20), fx + 12, y + 28);
          }
          fx += fCols[tvc].w;
        }
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(M, y + 44);
        ctx.lineTo(W - M, y + 44);
        ctx.stroke();
        y += 44;
      }
      y += 20;
    }

    finishPage();
    return pages;
  }

  /* ===================== DOMAIN EXPORT FUNCTIONS ===================== */
  function exportProjectsCsv(projects) {
    var t = window.MaxOneI18n.t;
    var headers = [
      t('modalProjectCode'),
      t('prjColProject'),
      t('company'),
      t('owner'),
      t('status'),
      t('priority'),
      t('progress') + ' (%)',
      t('budget') + ' (PLN)',
      t('spent') + ' (PLN)',
      t('nextDeadline')
    ];
    var rows = projects.map(function (p) {
      var cmp = window.MaxOneData.getCompanyById(p.companyId);
      var lead = window.MaxOneData.getUserById(p.leadId);
      return [
        p.code,
        window.MaxOneI18n.itemLabel(p, 'nameKey', 'name'),
        cmp ? cmp.name : '',
        lead ? lead.name : '',
        window.MaxOneI18n.getStatusLabel(p.status),
        window.MaxOneI18n.getPriorityLabel(p.priority || 'medium'),
        p.progress,
        p.budget,
        p.spent,
        p.nextDeadline || p.dueDate || ''
      ];
    });
    return downloadCsv('maxone-projects-' + dateStamp() + '.csv', headers, rows);
  }

  function exportTasksCsv(tasks) {
    var t = window.MaxOneI18n.t;
    var headers = [
      t('modalTaskTitle'),
      t('modalSelectProject'),
      t('company'),
      t('assignee'),
      t('status'),
      t('priority'),
      t('dueDate')
    ];
    var rows = tasks.map(function (tk) {
      var prj = window.MaxOneData.getProjectById(tk.projectId);
      var cmp = prj ? window.MaxOneData.getCompanyById(prj.companyId) : null;
      var usr = window.MaxOneData.getUserById(tk.assigneeId);
      return [
        window.MaxOneI18n.itemLabel(tk, 'titleKey', 'title'),
        prj ? window.MaxOneI18n.itemLabel(prj, 'nameKey', 'name') : '',
        cmp ? cmp.name : '',
        usr ? usr.name : '',
        window.MaxOneI18n.getKanbanLabel(tk.status || (tk.done ? 'done' : 'todo')),
        window.MaxOneI18n.getPriorityLabel(tk.priority || 'medium'),
        tk.dueDate || ''
      ];
    });
    return downloadCsv('maxone-tasks-' + dateStamp() + '.csv', headers, rows);
  }

  function exportFinanceCsv(transactions) {
    if (!window.MaxOneAuth.can('viewFinance')) return null;
    var t = window.MaxOneI18n.t;
    var headers = [
      t('reference'),
      t('description'),
      t('company'),
      t('modalSelectProject'),
      t('category'),
      t('txColType'),
      t('amount') + ' (PLN)',
      t('status'),
      t('date')
    ];
    var rows = transactions.map(function (tx) {
      var cmp = window.MaxOneData.getCompanyById(tx.companyId);
      var prj = tx.projectId ? window.MaxOneData.getProjectById(tx.projectId) : null;
      return [
        tx.ref || '',
        window.MaxOneI18n.itemLabel(tx, 'labelKey', 'label'),
        cmp ? cmp.name : '',
        prj ? window.MaxOneI18n.itemLabel(prj, 'nameKey', 'name') : '',
        t(tx.categoryKey || 'finCatServices'),
        tx.type === 'income' ? t('txTypeIncome') : t('txTypeExpense'),
        tx.amount,
        window.MaxOneI18n.getStatusLabel(tx.status),
        tx.date || ''
      ];
    });
    return downloadCsv('maxone-finance-' + dateStamp() + '.csv', headers, rows);
  }

  function exportEmployeesCsv(users) {
    var t = window.MaxOneI18n.t;
    var headers = [
      t('memberNameLabel'),
      t('email'),
      t('phone'),
      t('role'),
      t('memberJobTitleLabel'),
      t('company'),
      t('status'),
      t('memberTasksTitle')
    ];
    var rows = users.map(function (u) {
      var cmp = window.MaxOneData.getCompanyById(u.companyId);
      var assigned = window.MaxOneData.getTasksForUser(u.id).length;
      return [
        u.name,
        u.email,
        u.phone || '',
        window.MaxOneI18n.getRoleLabel(u.roleKey),
        window.MaxOneI18n.itemLabel(u, 'jobTitleKey', 'jobTitle'),
        cmp ? cmp.name : '',
        u.status === 'inactive' ? t('memberStatusInactive') : t('memberStatusActive'),
        assigned
      ];
    });
    return downloadCsv('maxone-employees-' + dateStamp() + '.csv', headers, rows);
  }

  function exportReportsCsv(reports) {
    var t = window.MaxOneI18n.t;
    var canFinance = window.MaxOneAuth.can('viewFinance');
    var headers = [
      t('txColType'),
      t('date'),
      t('company'),
      t('author')
    ];
    if (canFinance) {
      headers.push(t('kpiIncome') + ' (PLN)', t('kpiExpenses') + ' (PLN)', t('kpiNet') + ' (PLN)');
    }
    headers.push(
      t('kpiProjects'),
      t('colDone'),
      t('reportOpenTasks'),
      t('reportOverdueTasks'),
      t('reportPendingApprovals'),
      t('reportExpiringDocs'),
      t('reportCommentLabel')
    );

    var rows = reports.map(function (rep) {
      var cmp = rep.companyId === 'all' ? null : window.MaxOneData.getCompanyById(rep.companyId);
      var author = window.MaxOneData.getUserById(rep.authorId);
      var snap = rep.snapshot || {};
      var row = [
        rep.type === 'daily' ? t('reportTypeDaily') : t('reportTypeWeekly'),
        rep.date || '',
        cmp ? cmp.name : t('allCompanies'),
        author ? author.name : ''
      ];
      if (canFinance) {
        row.push(snap.income || 0, snap.expenses || 0, snap.netResult || 0);
      }
      row.push(
        snap.activeProjects || 0,
        snap.doneTasks || 0,
        snap.openTasks || 0,
        snap.overdueTasks || 0,
        snap.pendingApprovals || 0,
        snap.expiringDocs || 0,
        rep.commentKey ? t(rep.commentKey) : rep.comment || ''
      );
      return row;
    });
    return downloadCsv('maxone-reports-' + dateStamp() + '.csv', headers, rows);
  }

  function exportReportPdf(opts) {
    var t = window.MaxOneI18n.t;
    var fmt = window.MaxOneI18n.formatCurrency;
    var auth = window.MaxOneAuth;
    var canFinance = auth.can('viewFinance');
    var user = opts.user || auth.getCurrentUser();
    var type = opts.type === 'daily' ? 'daily' : 'weekly';
    var scopedCompany = auth.getScopedCompanyId(opts.companyId || 'all', user);
    var built = window.MaxOneData.buildAutoReport(type, scopedCompany);
    var cmp = scopedCompany === 'all' ? null : window.MaxOneData.getCompanyById(scopedCompany);
    var scopeLabel = cmp ? cmp.name : t('allCompanies');

    var projects = auth.getVisibleProjects(user, scopedCompany).map(function (p) {
      var c = window.MaxOneData.getCompanyById(p.companyId);
      return {
        name: window.MaxOneI18n.itemLabel(p, 'nameKey', 'name'),
        company: c ? c.name : '',
        status: window.MaxOneI18n.getStatusLabel(p.status),
        progress: p.progress,
        dueDate: window.MaxOneI18n.formatDate(p.nextDeadline || p.dueDate)
      };
    });

    var transactions = canFinance
      ? auth.getVisibleTransactions(user, scopedCompany).map(function (tx) {
          var c = window.MaxOneData.getCompanyById(tx.companyId);
          return {
            ref: tx.ref || '',
            label: window.MaxOneI18n.itemLabel(tx, 'labelKey', 'label'),
            company: c ? c.name : '',
            typeLabel: tx.type === 'income' ? t('txTypeIncome') : t('txTypeExpense'),
            isIncome: tx.type === 'income',
            amount: tx.amount
          };
        })
      : [];

    var kpis = [];
    if (canFinance) {
      kpis.push(
        { label: t('kpiIncome'), value: fmt(built.snapshot.income) },
        { label: t('kpiExpenses'), value: fmt(built.snapshot.expenses) },
        {
          label: t('kpiNet'),
          value: fmt(built.snapshot.netResult),
          color: built.snapshot.netResult < 0 ? '#DC2626' : '#16A34A'
        }
      );
    }
    var visibleTasks = auth.getVisibleTasks(user, scopedCompany);
    var doneTasksCount = visibleTasks.filter(function (tk) { return tk.done || tk.status === 'done'; }).length;
    var openTasksCount = visibleTasks.length - doneTasksCount;
    var today = window.MaxOneData.todayIso();
    var overdueCount = visibleTasks.filter(function (tk) {
      return !(tk.done || tk.status === 'done') && tk.dueDate && tk.dueDate < today;
    }).length;

    kpis.push(
      { label: t('kpiProjects'), value: String(projects.filter(function (p) { return p.progress < 100; }).length) },
      { label: t('colDone'), value: String(doneTasksCount) },
      { label: t('reportOpenTasks'), value: String(openTasksCount) },
      {
        label: t('reportOverdueTasks'),
        value: String(overdueCount),
        color: overdueCount > 0 ? '#DC2626' : '#111827'
      }
    );

    var pdfPages = createReportPdfPages({
      reportTitle: type === 'daily' ? t('reportTypeDaily') : t('reportTypeWeekly'),
      subtitle: t('pdfReportSubtitle'),
      dateLabel: window.MaxOneI18n.formatDate(built.date),
      scopeLabel: scopeLabel,
      footerNote: t('pdfFooterNote'),
      kpis: kpis,
      comment: opts.comment || '',
      projects: projects,
      includeFinance: canFinance,
      transactions: transactions
    });

    var pdfBytes = buildPdfFromJpegs(pdfPages);
    var blob = new Blob([pdfBytes], { type: 'application/pdf' });
    triggerDownload(blob, 'maxone-' + type + '-report-' + dateStamp() + '.pdf');
    return pdfBytes;
  }

  window.MaxOneExport = {
    UTF8_BOM: UTF8_BOM,
    toCsv: toCsv,
    buildPdfFromJpegs: buildPdfFromJpegs,
    exportProjectsCsv: exportProjectsCsv,
    exportTasksCsv: exportTasksCsv,
    exportFinanceCsv: exportFinanceCsv,
    exportEmployeesCsv: exportEmployeesCsv,
    exportReportsCsv: exportReportsCsv,
    exportReportPdf: exportReportPdf
  };
})(window);

/* MAX ONE — Local Data Store & Seed Generator (Part 4)
 * Stores all prototype data in localStorage with dates relative to today.
 * Includes strict company isolation, Companies/Finance/Team/Reports/Documents CRUD,
 * in-memory file preview registry, and theme preference sync.
 */
(function (window) {
  'use strict';

  var STORAGE_KEY = 'maxone_data_v4';
  var THEME_KEY = 'maxone_theme';
  var SYNC_KEY = 'maxone_sync_v1';
  var MEMORY_FALLBACK = null;
  var MEMORY_FILES = {}; // docId -> { name, type, size, objectUrl } (kept in memory only)
  var isSeeding = false;

  var PERMISSION_KEYS = [
    'viewCompanies',
    'viewProjects',
    'viewFinance',
    'viewTeam',
    'viewReports',
    'viewDocuments',
    'manageProjects',
    'manageTasks',
    'manageTeam',
    'manageFinance',
    'manageDocuments',
    'submitReports',
    'approveItems',
    'exportData',
    'managePermissions'
  ];

  function createDefaultPermissions() {
    return {
      president: {
        viewCompanies: true,
        viewProjects: true,
        viewFinance: true,
        viewTeam: true,
        viewReports: true,
        viewDocuments: true,
        manageProjects: true,
        manageTasks: true,
        manageTeam: true,
        manageFinance: true,
        manageDocuments: true,
        submitReports: true,
        approveItems: true,
        exportData: true,
        managePermissions: true
      },
      manager: {
        viewCompanies: true,
        viewProjects: true,
        viewFinance: true,
        viewTeam: true,
        viewReports: true,
        viewDocuments: true,
        manageProjects: true,
        manageTasks: true,
        manageTeam: true,
        manageFinance: false,
        manageDocuments: true,
        submitReports: true,
        approveItems: true,
        exportData: true,
        managePermissions: false
      },
      employee: {
        viewCompanies: false,
        viewProjects: true,
        viewFinance: false,
        viewTeam: false,
        viewReports: true,
        viewDocuments: false,
        manageProjects: false,
        manageTasks: true,
        manageTeam: false,
        manageFinance: false,
        manageDocuments: false,
        submitReports: true,
        approveItems: false,
        exportData: false,
        managePermissions: false
      }
    };
  }

  var LOGIN_IMAGE_URL =
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80';

  var PROJECT_COVERS = [
    'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80',
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&q=80',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80',
    'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800&q=80'
  ];

  var PORTRAIT_URLS = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop'
  ];

  var FINANCE_CATEGORIES = [
    { key: 'finCatContract', type: 'income' },
    { key: 'finCatAdvisory', type: 'income' },
    { key: 'finCatIntercompany', type: 'income' },
    { key: 'finCatMaterials', type: 'expense' },
    { key: 'finCatLease', type: 'expense' },
    { key: 'finCatPayroll', type: 'expense' },
    { key: 'finCatServices', type: 'expense' },
    { key: 'finCatEquipment', type: 'expense' }
  ];

  function isoOffsetDays(days) {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    var year = d.getFullYear();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function isoMonthKey(offsetMonths) {
    var d = new Date();
    d.setDate(15);
    d.setHours(12, 0, 0, 0);
    d.setMonth(d.getMonth() + offsetMonths);
    var year = d.getFullYear();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    return year + '-' + month;
  }

  function monthKeyFromIso(isoStr) {
    if (!isoStr || String(isoStr).length < 7) return isoMonthKey(0);
    return String(isoStr).slice(0, 7);
  }

  function todayIso() {
    return isoOffsetDays(0);
  }

  function daysBetween(fromIso, toIso) {
    if (!fromIso || !toIso) return null;
    var p1 = String(fromIso).split('-');
    var p2 = String(toIso).split('-');
    if (p1.length !== 3 || p2.length !== 3) return null;
    var d1 = new Date(Number(p1[0]), Number(p1[1]) - 1, Number(p1[2]));
    var d2 = new Date(Number(p2[0]), Number(p2[1]) - 1, Number(p2[2]));
    return Math.round((d2.getTime() - d1.getTime()) / 86400000);
  }

  function computeInitials(name) {
    var parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return 'MO';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function createSeedData() {
    var companies = [
      {
        id: 'cmp-maxone',
        code: 'MO',
        name: 'MAX ONE Sp. z o.o.',
        sectorKey: 'sectorHolding',
        city: 'Warszawa',
        nip: '525-284-19-40',
        email: 'biuro@maxone.demo',
        phone: '+48 22 400 10 10',
        employeesCount: 34,
        revenueYtd: 4820000,
        expensesYtd: 3190000,
        status: 'active'
      },
      {
        id: 'cmp-nordic',
        code: 'NB',
        name: 'Nordic Build Polska',
        sectorKey: 'sectorConstruction',
        city: 'Kraków',
        nip: '676-259-44-12',
        email: 'kontakt@nordicbuild.demo',
        phone: '+48 12 610 44 20',
        employeesCount: 48,
        revenueYtd: 7350000,
        expensesYtd: 5620000,
        status: 'active'
      },
      {
        id: 'cmp-vistula',
        code: 'VL',
        name: 'Vistula Logistics',
        sectorKey: 'sectorLogistics',
        city: 'Gdańsk',
        nip: '583-341-72-08',
        email: 'ops@vistula.demo',
        phone: '+48 58 720 88 15',
        employeesCount: 36,
        revenueYtd: 3940000,
        expensesYtd: 2980000,
        status: 'active'
      }
    ];

    // Exact 4 requested portrait URLs (?w=200&h=200&fit=crop) + clean initials fallback
    var users = [
      {
        id: 'usr-president',
        email: 'president@maxone.demo',
        password: 'President123',
        name: 'Marek Kowalski',
        initials: 'MK',
        roleKey: 'president',
        jobTitleKey: 'titlePresident',
        companyId: 'cmp-maxone',
        phone: '+48 601 200 110',
        avatarUrl: PORTRAIT_URLS[0],
        status: 'active',
        isDemo: true
      },
      {
        id: 'usr-manager',
        email: 'manager@maxone.demo',
        password: 'Manager123',
        name: 'Anna Nowak',
        initials: 'AN',
        roleKey: 'manager',
        jobTitleKey: 'titleManager',
        companyId: 'cmp-nordic',
        phone: '+48 602 340 520',
        avatarUrl: PORTRAIT_URLS[1],
        status: 'active',
        isDemo: true
      },
      {
        id: 'usr-employee',
        email: 'employee@maxone.demo',
        password: 'Employee123',
        name: 'Piotr Kamiński',
        initials: 'PK',
        roleKey: 'employee',
        jobTitleKey: 'titleEmployee',
        companyId: 'cmp-vistula',
        phone: '+48 603 480 915',
        avatarUrl: PORTRAIT_URLS[2],
        status: 'active',
        isDemo: true
      },
      {
        id: 'usr-4',
        email: 'k.zielinska@maxone.demo',
        password: 'DemoUser123',
        name: 'Karolina Zielińska',
        initials: 'KZ',
        roleKey: 'manager',
        jobTitleKey: 'titleFinanceLead',
        companyId: 'cmp-maxone',
        phone: '+48 604 112 348',
        avatarUrl: PORTRAIT_URLS[3],
        status: 'active',
        isDemo: false
      },
      {
        id: 'usr-5',
        email: 't.wisniewski@maxone.demo',
        password: 'DemoUser123',
        name: 'Tomasz Wiśniewski',
        initials: 'TW',
        roleKey: 'employee',
        jobTitleKey: 'titleSiteEngineer',
        companyId: 'cmp-nordic',
        phone: '+48 605 789 231',
        avatarUrl: PORTRAIT_URLS[0],
        status: 'active',
        isDemo: false
      },
      {
        id: 'usr-6',
        email: 'm.wojcik@maxone.demo',
        password: 'DemoUser123',
        name: 'Magdalena Wójcik',
        initials: 'MW',
        roleKey: 'manager',
        jobTitleKey: 'titleLogisticsCoord',
        companyId: 'cmp-vistula',
        phone: '+48 606 901 442',
        avatarUrl: PORTRAIT_URLS[1],
        status: 'active',
        isDemo: false
      },
      {
        id: 'usr-7',
        email: 'm.kowalczyk@maxone.demo',
        password: 'DemoUser123',
        name: 'Michał Kowalczyk',
        initials: 'MK',
        roleKey: 'employee',
        jobTitleKey: 'titleAnalyst',
        companyId: 'cmp-maxone',
        phone: '+48 607 215 804',
        avatarUrl: PORTRAIT_URLS[2],
        status: 'active',
        isDemo: false
      },
      {
        id: 'usr-8',
        email: 'k.lewandowska@maxone.demo',
        password: 'DemoUser123',
        name: 'Katarzyna Lewandowska',
        initials: 'KL',
        roleKey: 'manager',
        jobTitleKey: 'titleHrLead',
        companyId: 'cmp-maxone',
        phone: '+48 608 334 190',
        avatarUrl: PORTRAIT_URLS[3],
        status: 'active',
        isDemo: false
      },
      {
        id: 'usr-9',
        email: 'j.dabrowski@maxone.demo',
        password: 'DemoUser123',
        name: 'Jakub Dąbrowski',
        initials: 'JD',
        roleKey: 'manager',
        jobTitleKey: 'titleEnergyLead',
        companyId: 'cmp-nordic',
        phone: '+48 609 441 720',
        avatarUrl: '',
        status: 'active',
        isDemo: false
      },
      {
        id: 'usr-10',
        email: 'z.szymanska@maxone.demo',
        password: 'DemoUser123',
        name: 'Zofia Szymańska',
        initials: 'ZS',
        roleKey: 'employee',
        jobTitleKey: 'titleProcurement',
        companyId: 'cmp-nordic',
        phone: '+48 610 512 630',
        avatarUrl: '',
        status: 'active',
        isDemo: false
      },
      {
        id: 'usr-11',
        email: 'd.wozniak@maxone.demo',
        password: 'DemoUser123',
        name: 'Dawid Woźniak',
        initials: 'DW',
        roleKey: 'employee',
        jobTitleKey: 'titleFleetSpec',
        companyId: 'cmp-vistula',
        phone: '+48 611 640 285',
        avatarUrl: '',
        status: 'active',
        isDemo: false
      },
      {
        id: 'usr-12',
        email: 'e.kozlowska@maxone.demo',
        password: 'DemoUser123',
        name: 'Ewa Kozłowska',
        initials: 'EK',
        roleKey: 'employee',
        jobTitleKey: 'titleLegalSpec',
        companyId: 'cmp-vistula',
        phone: '+48 612 778 140',
        avatarUrl: '',
        status: 'active',
        isDemo: false
      }
    ];

    var projects = [
      {
        id: 'prj-1',
        code: 'MO-204',
        nameKey: 'prjName1',
        descKey: 'prjDesc1',
        companyId: 'cmp-maxone',
        leadId: 'usr-president',
        coverUrl: PROJECT_COVERS[0],
        budget: 780000,
        spent: 468000,
        baseStatus: 'active',
        priority: 'high',
        dueDate: isoOffsetDays(14)
      },
      {
        id: 'prj-2',
        code: 'NB-112',
        nameKey: 'prjName2',
        descKey: 'prjDesc2',
        companyId: 'cmp-nordic',
        leadId: 'usr-manager',
        coverUrl: PROJECT_COVERS[1],
        budget: 1450000,
        spent: 870000,
        baseStatus: 'active',
        priority: 'urgent',
        dueDate: isoOffsetDays(11)
      },
      {
        id: 'prj-3',
        code: 'VL-118',
        nameKey: 'prjName3',
        descKey: 'prjDesc3',
        companyId: 'cmp-vistula',
        leadId: 'usr-employee',
        coverUrl: PROJECT_COVERS[2],
        budget: 640000,
        spent: 512000,
        baseStatus: 'review',
        priority: 'high',
        dueDate: isoOffsetDays(4)
      },
      {
        id: 'prj-4',
        code: 'MO-301',
        nameKey: 'prjName4',
        descKey: 'prjDesc4',
        companyId: 'cmp-maxone',
        leadId: 'usr-4',
        coverUrl: PROJECT_COVERS[3],
        budget: 420000,
        spent: 405000,
        baseStatus: 'active',
        priority: 'medium',
        dueDate: isoOffsetDays(-2)
      },
      {
        id: 'prj-5',
        code: 'VL-124',
        nameKey: 'prjName5',
        descKey: 'prjDesc5',
        companyId: 'cmp-vistula',
        leadId: 'usr-6',
        coverUrl: PROJECT_COVERS[4],
        budget: 380000,
        spent: 152000,
        baseStatus: 'active',
        priority: 'medium',
        dueDate: isoOffsetDays(26)
      },
      {
        id: 'prj-6',
        code: 'NB-089',
        nameKey: 'prjName6',
        descKey: 'prjDesc6',
        companyId: 'cmp-nordic',
        leadId: 'usr-5',
        coverUrl: PROJECT_COVERS[5],
        budget: 560000,
        spent: 575000,
        baseStatus: 'overdue',
        priority: 'urgent',
        dueDate: isoOffsetDays(-3)
      },
      {
        id: 'prj-7',
        code: 'MO-310',
        nameKey: 'prjName7',
        descKey: 'prjDesc7',
        companyId: 'cmp-maxone',
        leadId: 'usr-8',
        coverUrl: PROJECT_COVERS[6],
        budget: 240000,
        spent: 192000,
        baseStatus: 'review',
        priority: 'low',
        dueDate: isoOffsetDays(7)
      },
      {
        id: 'prj-8',
        code: 'NB-140',
        nameKey: 'prjName8',
        descKey: 'prjDesc8',
        companyId: 'cmp-nordic',
        leadId: 'usr-9',
        coverUrl: PROJECT_COVERS[7],
        budget: 920000,
        spent: 184000,
        baseStatus: 'active',
        priority: 'high',
        dueDate: isoOffsetDays(35)
      }
    ];

    var tasks = [
      // prj-1 (3/5 done = 60%)
      { id: 'tsk-01', projectId: 'prj-1', assigneeId: 'usr-president', titleKey: 'tsk01', dueDate: isoOffsetDays(-12), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-02', projectId: 'prj-1', assigneeId: 'usr-7', titleKey: 'tsk02', dueDate: isoOffsetDays(-6), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-03', projectId: 'prj-1', assigneeId: 'usr-8', titleKey: 'tsk03', dueDate: isoOffsetDays(-2), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-04', projectId: 'prj-1', assigneeId: 'usr-7', titleKey: 'tsk04', dueDate: isoOffsetDays(3), done: false, status: 'in_progress', priority: 'high' },
      { id: 'tsk-05', projectId: 'prj-1', assigneeId: 'usr-president', titleKey: 'tsk05', dueDate: isoOffsetDays(14), done: false, status: 'todo', priority: 'medium' },

      // prj-2 (3/5 done = 60%)
      { id: 'tsk-06', projectId: 'prj-2', assigneeId: 'usr-manager', titleKey: 'tsk06', dueDate: isoOffsetDays(-14), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-07', projectId: 'prj-2', assigneeId: 'usr-5', titleKey: 'tsk07', dueDate: isoOffsetDays(-8), done: true, status: 'done', priority: 'urgent' },
      { id: 'tsk-08', projectId: 'prj-2', assigneeId: 'usr-10', titleKey: 'tsk08', dueDate: isoOffsetDays(-4), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-09', projectId: 'prj-2', assigneeId: 'usr-5', titleKey: 'tsk09', dueDate: isoOffsetDays(1), done: false, status: 'review', priority: 'urgent' },
      { id: 'tsk-10', projectId: 'prj-2', assigneeId: 'usr-manager', titleKey: 'tsk10', dueDate: isoOffsetDays(11), done: false, status: 'todo', priority: 'medium' },

      // prj-3 (4/5 done = 80%)
      { id: 'tsk-11', projectId: 'prj-3', assigneeId: 'usr-employee', titleKey: 'tsk11', dueDate: isoOffsetDays(-15), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-12', projectId: 'prj-3', assigneeId: 'usr-11', titleKey: 'tsk12', dueDate: isoOffsetDays(-10), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-13', projectId: 'prj-3', assigneeId: 'usr-12', titleKey: 'tsk13', dueDate: isoOffsetDays(-5), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-14', projectId: 'prj-3', assigneeId: 'usr-employee', titleKey: 'tsk14', dueDate: isoOffsetDays(-1), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-15', projectId: 'prj-3', assigneeId: 'usr-6', titleKey: 'tsk15', dueDate: isoOffsetDays(4), done: false, status: 'review', priority: 'high' },

      // prj-4 (5/5 done = 100%)
      { id: 'tsk-16', projectId: 'prj-4', assigneeId: 'usr-4', titleKey: 'tsk16', dueDate: isoOffsetDays(-20), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-17', projectId: 'prj-4', assigneeId: 'usr-7', titleKey: 'tsk17', dueDate: isoOffsetDays(-15), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-18', projectId: 'prj-4', assigneeId: 'usr-4', titleKey: 'tsk18', dueDate: isoOffsetDays(-9), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-19', projectId: 'prj-4', assigneeId: 'usr-7', titleKey: 'tsk19', dueDate: isoOffsetDays(-4), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-20', projectId: 'prj-4', assigneeId: 'usr-president', titleKey: 'tsk20', dueDate: isoOffsetDays(-2), done: true, status: 'done', priority: 'urgent' },

      // prj-5 (2/5 done = 40%)
      { id: 'tsk-21', projectId: 'prj-5', assigneeId: 'usr-6', titleKey: 'tsk21', dueDate: isoOffsetDays(-9), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-22', projectId: 'prj-5', assigneeId: 'usr-11', titleKey: 'tsk22', dueDate: isoOffsetDays(-3), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-23', projectId: 'prj-5', assigneeId: 'usr-11', titleKey: 'tsk23', dueDate: isoOffsetDays(0), done: false, status: 'in_progress', priority: 'high' },
      { id: 'tsk-24', projectId: 'prj-5', assigneeId: 'usr-6', titleKey: 'tsk24', dueDate: isoOffsetDays(12), done: false, status: 'todo', priority: 'medium' },
      { id: 'tsk-25', projectId: 'prj-5', assigneeId: 'usr-12', titleKey: 'tsk25', dueDate: isoOffsetDays(26), done: false, status: 'todo', priority: 'low' },

      // prj-6 (2/5 done = 40%)
      { id: 'tsk-26', projectId: 'prj-6', assigneeId: 'usr-5', titleKey: 'tsk26', dueDate: isoOffsetDays(-16), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-27', projectId: 'prj-6', assigneeId: 'usr-10', titleKey: 'tsk27', dueDate: isoOffsetDays(-11), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-28', projectId: 'prj-6', assigneeId: 'usr-5', titleKey: 'tsk28', dueDate: isoOffsetDays(-4), done: false, status: 'in_progress', priority: 'urgent' },
      { id: 'tsk-29', projectId: 'prj-6', assigneeId: 'usr-10', titleKey: 'tsk29', dueDate: isoOffsetDays(-1), done: false, status: 'review', priority: 'high' },
      { id: 'tsk-30', projectId: 'prj-6', assigneeId: 'usr-manager', titleKey: 'tsk30', dueDate: isoOffsetDays(6), done: false, status: 'todo', priority: 'medium' },

      // prj-7 (4/5 done = 80%)
      { id: 'tsk-31', projectId: 'prj-7', assigneeId: 'usr-8', titleKey: 'tsk31', dueDate: isoOffsetDays(-14), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-32', projectId: 'prj-7', assigneeId: 'usr-8', titleKey: 'tsk32', dueDate: isoOffsetDays(-9), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-33', projectId: 'prj-7', assigneeId: 'usr-12', titleKey: 'tsk33', dueDate: isoOffsetDays(-5), done: true, status: 'done', priority: 'low' },
      { id: 'tsk-34', projectId: 'prj-7', assigneeId: 'usr-7', titleKey: 'tsk34', dueDate: isoOffsetDays(-1), done: true, status: 'done', priority: 'medium' },
      { id: 'tsk-35', projectId: 'prj-7', assigneeId: 'usr-8', titleKey: 'tsk35', dueDate: isoOffsetDays(7), done: false, status: 'review', priority: 'low' },

      // prj-8 (1/5 done = 20%)
      { id: 'tsk-36', projectId: 'prj-8', assigneeId: 'usr-9', titleKey: 'tsk36', dueDate: isoOffsetDays(-6), done: true, status: 'done', priority: 'high' },
      { id: 'tsk-37', projectId: 'prj-8', assigneeId: 'usr-10', titleKey: 'tsk37', dueDate: isoOffsetDays(2), done: false, status: 'in_progress', priority: 'urgent' },
      { id: 'tsk-38', projectId: 'prj-8', assigneeId: 'usr-9', titleKey: 'tsk38', dueDate: isoOffsetDays(10), done: false, status: 'todo', priority: 'high' },
      { id: 'tsk-39', projectId: 'prj-8', assigneeId: 'usr-5', titleKey: 'tsk39', dueDate: isoOffsetDays(21), done: false, status: 'todo', priority: 'medium' },
      { id: 'tsk-40', projectId: 'prj-8', assigneeId: 'usr-9', titleKey: 'tsk40', dueDate: isoOffsetDays(35), done: false, status: 'todo', priority: 'low' }
    ];

    var decisions = [
      { id: 'dec-1', projectId: 'prj-1', authorId: 'usr-president', titleKey: 'dec1Title', summaryKey: 'dec1Summary', date: isoOffsetDays(-5) },
      { id: 'dec-2', projectId: 'prj-2', authorId: 'usr-manager', titleKey: 'dec2Title', summaryKey: 'dec2Summary', date: isoOffsetDays(-3) },
      { id: 'dec-3', projectId: 'prj-3', authorId: 'usr-employee', titleKey: 'dec3Title', summaryKey: 'dec3Summary', date: isoOffsetDays(-2) },
      { id: 'dec-4', projectId: 'prj-6', authorId: 'usr-5', titleKey: 'dec4Title', summaryKey: 'dec4Summary', date: isoOffsetDays(-4) }
    ];

    var notes = [
      { id: 'note-1', projectId: 'prj-1', authorId: 'usr-7', titleKey: 'note1Title', bodyKey: 'note1Body', updatedAt: isoOffsetDays(-1) },
      { id: 'note-2', projectId: 'prj-2', authorId: 'usr-manager', titleKey: 'note2Title', bodyKey: 'note2Body', updatedAt: isoOffsetDays(-2) },
      { id: 'note-3', projectId: 'prj-3', authorId: 'usr-11', titleKey: 'note3Title', bodyKey: 'note3Body', updatedAt: isoOffsetDays(-1) },
      { id: 'note-4', projectId: 'prj-8', authorId: 'usr-9', titleKey: 'note4Title', bodyKey: 'note4Body', updatedAt: isoOffsetDays(-3) }
    ];

    var monthlyFinance = [
      { monthKey: isoMonthKey(-5), companyId: 'cmp-maxone', income: 690000, expenses: 480000 },
      { monthKey: isoMonthKey(-5), companyId: 'cmp-nordic', income: 1080000, expenses: 860000 },
      { monthKey: isoMonthKey(-5), companyId: 'cmp-vistula', income: 590000, expenses: 445000 },
      { monthKey: isoMonthKey(-4), companyId: 'cmp-maxone', income: 740000, expenses: 510000 },
      { monthKey: isoMonthKey(-4), companyId: 'cmp-nordic', income: 1150000, expenses: 910000 },
      { monthKey: isoMonthKey(-4), companyId: 'cmp-vistula', income: 630000, expenses: 470000 },
      { monthKey: isoMonthKey(-3), companyId: 'cmp-maxone', income: 790000, expenses: 525000 },
      { monthKey: isoMonthKey(-3), companyId: 'cmp-nordic', income: 1290000, expenses: 950000 },
      { monthKey: isoMonthKey(-3), companyId: 'cmp-vistula', income: 645000, expenses: 495000 },
      { monthKey: isoMonthKey(-2), companyId: 'cmp-maxone', income: 830000, expenses: 540000 },
      { monthKey: isoMonthKey(-2), companyId: 'cmp-nordic', income: 1240000, expenses: 980000 },
      { monthKey: isoMonthKey(-2), companyId: 'cmp-vistula', income: 675000, expenses: 510000 },
      { monthKey: isoMonthKey(-1), companyId: 'cmp-maxone', income: 860000, expenses: 555000 },
      { monthKey: isoMonthKey(-1), companyId: 'cmp-nordic', income: 1310000, expenses: 970000 },
      { monthKey: isoMonthKey(-1), companyId: 'cmp-vistula', income: 690000, expenses: 520000 },
      { monthKey: isoMonthKey(0), companyId: 'cmp-maxone', income: 910000, expenses: 580000 },
      { monthKey: isoMonthKey(0), companyId: 'cmp-nordic', income: 1280000, expenses: 950000 },
      { monthKey: isoMonthKey(0), companyId: 'cmp-vistula', income: 710000, expenses: 540000 }
    ];

    var transactions = [
      { id: 'tx-1', ref: 'FV/2026/1042', labelKey: 'txLabel1', companyId: 'cmp-nordic', projectId: 'prj-2', categoryKey: 'finCatContract', type: 'income', amount: 420000, status: 'paid', date: isoOffsetDays(-2) },
      { id: 'tx-2', ref: 'FV/2026/1043', labelKey: 'txLabel2', companyId: 'cmp-vistula', projectId: 'prj-3', categoryKey: 'finCatContract', type: 'income', amount: 185000, status: 'pending', date: isoOffsetDays(5) },
      { id: 'tx-3', ref: 'KP/2026/0381', labelKey: 'txLabel3', companyId: 'cmp-nordic', projectId: 'prj-2', categoryKey: 'finCatMaterials', type: 'expense', amount: 128500, status: 'paid', date: isoOffsetDays(-4) },
      { id: 'tx-4', ref: 'KP/2026/0384', labelKey: 'txLabel4', companyId: 'cmp-maxone', projectId: 'prj-4', categoryKey: 'finCatServices', type: 'expense', amount: 64200, status: 'overdue', date: isoOffsetDays(-7) },
      { id: 'tx-5', ref: 'FV/2026/1039', labelKey: 'txLabel5', companyId: 'cmp-maxone', projectId: 'prj-1', categoryKey: 'finCatIntercompany', type: 'income', amount: 310000, status: 'paid', date: isoOffsetDays(-9) },
      { id: 'tx-6', ref: 'KP/2026/0389', labelKey: 'txLabel6', companyId: 'cmp-vistula', projectId: 'prj-5', categoryKey: 'finCatLease', type: 'expense', amount: 92400, status: 'pending', date: isoOffsetDays(3) },
      { id: 'tx-7', ref: 'FV/2026/1050', labelKey: 'txLabel7', companyId: 'cmp-nordic', projectId: 'prj-8', categoryKey: 'finCatAdvisory', type: 'income', amount: 245000, status: 'paid', date: isoOffsetDays(-14) },
      { id: 'tx-8', ref: 'KP/2026/0395', labelKey: 'txLabel8', companyId: 'cmp-maxone', projectId: 'prj-7', categoryKey: 'finCatPayroll', type: 'expense', amount: 78000, status: 'paid', date: isoOffsetDays(-12) }
    ];

    var documents = [
      { id: 'doc-1', titleKey: 'docTitle1', companyId: 'cmp-maxone', projectId: 'prj-1', categoryKey: 'docCatLegal', format: 'PDF', size: '2.4 MB', updatedAt: isoOffsetDays(-1), expiryDate: isoOffsetDays(18) },
      { id: 'doc-2', titleKey: 'docTitle2', companyId: 'cmp-nordic', projectId: 'prj-2', categoryKey: 'docCatFinance', format: 'XLSX', size: '840 KB', updatedAt: isoOffsetDays(-3), expiryDate: isoOffsetDays(120) },
      { id: 'doc-3', titleKey: 'docTitle3', companyId: 'cmp-vistula', projectId: 'prj-3', categoryKey: 'docCatOperations', format: 'PDF', size: '1.9 MB', updatedAt: isoOffsetDays(-5), expiryDate: isoOffsetDays(9) },
      { id: 'doc-4', titleKey: 'docTitle4', companyId: 'cmp-maxone', projectId: 'prj-7', categoryKey: 'docCatHR', format: 'DOCX', size: '410 KB', updatedAt: isoOffsetDays(-8), expiryDate: isoOffsetDays(260) },
      { id: 'doc-5', titleKey: 'docTitle5', companyId: 'cmp-nordic', projectId: 'prj-6', categoryKey: 'docCatLegal', format: 'PDF', size: '3.1 MB', updatedAt: isoOffsetDays(-12), expiryDate: isoOffsetDays(-3) },
      { id: 'doc-6', titleKey: 'docTitle6', companyId: 'cmp-vistula', projectId: 'prj-5', categoryKey: 'docCatLegal', format: 'PDF', size: '1.4 MB', updatedAt: isoOffsetDays(-4), expiryDate: isoOffsetDays(24) }
    ];

    var reports = [
      {
        id: 'rep-1',
        type: 'weekly',
        companyId: 'all',
        date: isoOffsetDays(-2),
        authorId: 'usr-president',
        commentKey: 'repSeedComment1',
        comment: '',
        snapshot: {
          income: 16110000,
          expenses: 11790000,
          netResult: 4320000,
          activeProjects: 7,
          doneTasks: 24,
          openTasks: 16,
          overdueTasks: 2,
          pendingApprovals: 4,
          expiringDocs: 3
        }
      },
      {
        id: 'rep-2',
        type: 'daily',
        companyId: 'cmp-nordic',
        date: isoOffsetDays(-1),
        authorId: 'usr-manager',
        commentKey: 'repSeedComment2',
        comment: '',
        snapshot: {
          income: 7350000,
          expenses: 5620000,
          netResult: 1730000,
          activeProjects: 3,
          doneTasks: 6,
          openTasks: 9,
          overdueTasks: 2,
          pendingApprovals: 2,
          expiringDocs: 1
        }
      }
    ];

    var approvals = [
      {
        id: 'apr-1',
        titleKey: 'apr1Title',
        metaKey: 'apr1Meta',
        companyId: 'cmp-nordic',
        projectId: 'prj-2',
        requesterId: 'usr-5',
        amount: 48500,
        date: isoOffsetDays(-1),
        status: 'pending',
        reviewerId: null,
        reviewedAt: null,
        comment: ''
      },
      {
        id: 'apr-2',
        titleKey: 'apr2Title',
        metaKey: 'apr2Meta',
        companyId: 'cmp-vistula',
        projectId: 'prj-3',
        requesterId: 'usr-6',
        amount: 22900,
        date: isoOffsetDays(0),
        status: 'pending',
        reviewerId: null,
        reviewedAt: null,
        comment: ''
      },
      {
        id: 'apr-3',
        titleKey: 'apr3Title',
        metaKey: 'apr3Meta',
        companyId: 'cmp-maxone',
        projectId: 'prj-7',
        requesterId: 'usr-8',
        amount: 0,
        date: isoOffsetDays(-2),
        status: 'pending',
        reviewerId: null,
        reviewedAt: null,
        comment: ''
      },
      {
        id: 'apr-4',
        titleKey: 'apr4Title',
        metaKey: 'apr4Meta',
        companyId: 'cmp-nordic',
        projectId: 'prj-8',
        requesterId: 'usr-9',
        amount: 115000,
        date: isoOffsetDays(-1),
        status: 'pending',
        reviewerId: null,
        reviewedAt: null,
        comment: ''
      },
      {
        id: 'apr-5',
        titleKey: 'apr5Title',
        metaKey: 'apr5Meta',
        companyId: 'cmp-maxone',
        projectId: 'prj-1',
        requesterId: 'usr-7',
        amount: 34000,
        date: isoOffsetDays(-9),
        status: 'approved',
        reviewerId: 'usr-president',
        reviewedAt: isoOffsetDays(-7),
        commentKey: 'apr5Comment'
      }
    ];

    var activity = [
      { id: 'act-1', actorId: 'usr-4', companyId: 'cmp-maxone', textKey: 'actSeed1', date: isoOffsetDays(0) },
      { id: 'act-2', actorId: 'usr-manager', companyId: 'cmp-nordic', textKey: 'actSeed2', date: isoOffsetDays(-1) },
      { id: 'act-3', actorId: 'usr-employee', companyId: 'cmp-vistula', textKey: 'actSeed3', date: isoOffsetDays(-1) },
      { id: 'act-4', actorId: 'usr-9', companyId: 'cmp-nordic', textKey: 'actSeed4', date: isoOffsetDays(-2) },
      { id: 'act-5', actorId: 'usr-8', companyId: 'cmp-maxone', textKey: 'actSeed5', date: isoOffsetDays(-3) },
      { id: 'act-6', actorId: 'usr-6', companyId: 'cmp-vistula', textKey: 'actSeed6', date: isoOffsetDays(-4) }
    ];

    var notifications = [
      { id: 'ntf-1', titleKey: 'notif1Title', metaKey: 'notif1Meta', route: 'projects', date: isoOffsetDays(0), read: false },
      { id: 'ntf-2', titleKey: 'notif2Title', metaKey: 'notif2Meta', route: 'finance', date: isoOffsetDays(-1), read: false },
      { id: 'ntf-3', titleKey: 'notif3Title', metaKey: 'notif3Meta', route: 'documents', date: isoOffsetDays(-2), read: false },
      { id: 'ntf-4', titleKey: 'notif4Title', metaKey: 'notif4Meta', route: 'team', date: isoOffsetDays(-4), read: true }
    ];

    var savedTheme = readStorage(THEME_KEY);
    return {
      version: 4,
      seededAt: new Date().toISOString(),
      companies: companies,
      users: users,
      projects: projects,
      tasks: tasks,
      decisions: decisions,
      notes: notes,
      monthlyFinance: monthlyFinance,
      transactions: transactions,
      documents: documents,
      reports: reports,
      approvals: approvals,
      activity: activity,
      notifications: notifications,
      permissions: createDefaultPermissions(),
      preferences: {
        theme: savedTheme === 'dark' ? 'dark' : 'light',
        sidebarCollapsed: false,
        emailNotifications: true,
        weeklySummary: true,
        dashboardCompanyId: 'all',
        projectsViewMode: 'grid'
      }
    };
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      // Ignore storage errors
    }
  }

  function getSyncState() {
    var raw = readStorage(SYNC_KEY);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            pendingCount: Math.max(0, Number(parsed.pendingCount) || 0),
            lastSyncedAt: parsed.lastSyncedAt || null,
            simulatedOffline: !!parsed.simulatedOffline
          };
        }
      } catch (e) {}
    }
    return { pendingCount: 0, lastSyncedAt: null, simulatedOffline: false };
  }

  function writeSyncState(next) {
    writeStorage(SYNC_KEY, JSON.stringify(next));
  }

  function isBrowserOffline() {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
  }

  function isEffectivelyOffline() {
    return isBrowserOffline() || getSyncState().simulatedOffline;
  }

  function setSimulatedOffline(flag) {
    var st = getSyncState();
    st.simulatedOffline = !!flag;
    writeSyncState(st);
    return st;
  }

  function flushPendingSync() {
    var st = getSyncState();
    var flushed = st.pendingCount;
    st.pendingCount = 0;
    st.lastSyncedAt = new Date().toISOString();
    writeSyncState(st);
    return flushed;
  }

  function ensurePermissionsShape(perms) {
    var defaults = createDefaultPermissions();
    var out = { president: {}, manager: {}, employee: {} };
    ['president', 'manager', 'employee'].forEach(function (role) {
      PERMISSION_KEYS.forEach(function (key) {
        if (role === 'president') {
          out.president[key] = true; // President always retains full control
        } else if (perms && perms[role] && typeof perms[role][key] === 'boolean') {
          out[role][key] = perms[role][key];
        } else {
          out[role][key] = defaults[role][key];
        }
      });
    });
    return out;
  }

  function load() {
    var raw = readStorage(STORAGE_KEY);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === 4 && Array.isArray(parsed.projects) && Array.isArray(parsed.tasks)) {
          if (!Array.isArray(parsed.reports)) parsed.reports = [];
          parsed.permissions = ensurePermissionsShape(parsed.permissions);
          MEMORY_FALLBACK = parsed;
          return parsed;
        }
      } catch (e) {
        // Re-seed below
      }
    }
    if (MEMORY_FALLBACK && MEMORY_FALLBACK.version === 4) {
      MEMORY_FALLBACK.permissions = ensurePermissionsShape(MEMORY_FALLBACK.permissions);
      return MEMORY_FALLBACK;
    }
    isSeeding = true;
    var seed = createSeedData();
    save(seed);
    isSeeding = false;
    return seed;
  }

  function save(data, opts) {
    MEMORY_FALLBACK = data;
    writeStorage(STORAGE_KEY, JSON.stringify(data));
    if (!isSeeding && !(opts && opts.skipSyncTrack) && isEffectivelyOffline()) {
      var st = getSyncState();
      st.pendingCount += 1;
      writeSyncState(st);
    }
  }

  function getPermissions() {
    return ensurePermissionsShape(load().permissions);
  }

  function setPermission(roleKey, permKey, value) {
    if (roleKey === 'president') return getPermissions();
    if (['manager', 'employee'].indexOf(roleKey) === -1) return getPermissions();
    if (PERMISSION_KEYS.indexOf(permKey) === -1) return getPermissions();
    var data = load();
    data.permissions = ensurePermissionsShape(data.permissions);
    data.permissions[roleKey][permKey] = !!value;
    save(data);
    return data.permissions;
  }

  function resetPermissions() {
    var data = load();
    data.permissions = createDefaultPermissions();
    save(data);
    return data.permissions;
  }

  function clearAllMemoryFiles() {
    Object.keys(MEMORY_FILES).forEach(function (k) {
      var entry = MEMORY_FILES[k];
      if (entry && entry.objectUrl && typeof URL !== 'undefined' && URL.revokeObjectURL) {
        try { URL.revokeObjectURL(entry.objectUrl); } catch (e) {}
      }
      delete MEMORY_FILES[k];
    });
  }

  function reset() {
    clearAllMemoryFiles();
    removeStorage(STORAGE_KEY);
    removeStorage('maxone_data_v3');
    removeStorage('maxone_data_v2');
    removeStorage('maxone_data_v1');
    removeStorage(SYNC_KEY);
    isSeeding = true;
    var seed = createSeedData();
    save(seed, { skipSyncTrack: true });
    isSeeding = false;
    return seed;
  }

  function generateId(prefix) {
    return prefix + '-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
  }

  function getCompanyById(id) {
    var data = load();
    for (var i = 0; i < data.companies.length; i++) {
      if (data.companies[i].id === id) return data.companies[i];
    }
    return null;
  }

  function getUserById(id) {
    var data = load();
    for (var i = 0; i < data.users.length; i++) {
      if (data.users[i].id === id) return data.users[i];
    }
    return null;
  }

  function getProjectById(id) {
    var data = load();
    for (var i = 0; i < data.projects.length; i++) {
      if (data.projects[i].id === id) return data.projects[i];
    }
    return null;
  }

  function getTaskById(id) {
    var data = load();
    for (var i = 0; i < data.tasks.length; i++) {
      if (data.tasks[i].id === id) return data.tasks[i];
    }
    return null;
  }

  function getTransactionById(id) {
    var data = load();
    for (var i = 0; i < data.transactions.length; i++) {
      if (data.transactions[i].id === id) return data.transactions[i];
    }
    return null;
  }

  function getDocumentById(id) {
    var data = load();
    for (var i = 0; i < data.documents.length; i++) {
      if (data.documents[i].id === id) return data.documents[i];
    }
    return null;
  }

  function getDemoUsers() {
    return load().users.filter(function (u) {
      return u.isDemo;
    });
  }

  function getTasksForProject(projectId) {
    return load().tasks.filter(function (tsk) {
      return tsk.projectId === projectId;
    });
  }

  function getTasksForUser(userId) {
    return load().tasks.filter(function (tsk) {
      return tsk.assigneeId === userId;
    });
  }

  function getDecisionsForProject(projectId) {
    return load().decisions.filter(function (d) {
      return d.projectId === projectId;
    });
  }

  function getNotesForProject(projectId) {
    return load().notes.filter(function (n) {
      return n.projectId === projectId;
    });
  }

  function getApprovalsForProject(projectId) {
    return load().approvals.filter(function (a) {
      return a.projectId === projectId;
    });
  }

  function getFilesForProject(projectId) {
    return load().documents.filter(function (d) {
      return d.projectId === projectId;
    });
  }

  function getProjectMetrics(project) {
    var tasks = getTasksForProject(project.id);
    var total = tasks.length;
    var done = 0;
    var overdueOpen = 0;
    var nextDeadline = project.dueDate;
    var earliestOpen = null;
    var today = todayIso();

    for (var i = 0; i < tasks.length; i++) {
      var tk = tasks[i];
      var isDone = tk.done || tk.status === 'done';
      if (isDone) {
        done++;
      } else {
        if (tk.dueDate && tk.dueDate < today) overdueOpen++;
        if (tk.dueDate && (!earliestOpen || tk.dueDate < earliestOpen)) earliestOpen = tk.dueDate;
      }
    }

    var progress = total > 0 ? Math.round((done / total) * 100) : 0;
    if (earliestOpen) nextDeadline = earliestOpen;

    var status = project.baseStatus || 'active';
    if (total > 0 && done === total) {
      status = 'completed';
    } else if (overdueOpen > 0) {
      status = 'overdue';
    } else if (status === 'overdue' && overdueOpen === 0) {
      status = 'active';
    }

    return {
      totalTasks: total,
      doneTasks: done,
      openTasks: total - done,
      overdueTasks: overdueOpen,
      progress: progress,
      status: status,
      nextDeadline: nextDeadline,
      priority: project.priority || 'medium'
    };
  }

  function getEnrichedProjects(companyId) {
    var data = load();
    return data.projects
      .filter(function (p) {
        return !companyId || companyId === 'all' || p.companyId === companyId;
      })
      .map(function (p) {
        return Object.assign({}, p, getProjectMetrics(p));
      });
  }

  function getCompanyOverview(companyId) {
    var data = load();
    var company = getCompanyById(companyId);
    if (!company) return null;
    var projects = getEnrichedProjects(companyId);
    var staff = data.users.filter(function (u) {
      return u.companyId === companyId;
    });
    var activeStaff = staff.filter(function (u) {
      return u.status !== 'inactive';
    });
    var transactions = data.transactions.filter(function (tx) {
      return tx.companyId === companyId;
    });
    var documents = data.documents.filter(function (d) {
      return d.companyId === companyId;
    });
    var incomeTx = 0;
    var expenseTx = 0;
    for (var i = 0; i < transactions.length; i++) {
      if (transactions[i].type === 'income') incomeTx += transactions[i].amount;
      else expenseTx += transactions[i].amount;
    }
    var doneTasks = 0;
    var totalTasks = 0;
    var overdueTasks = 0;
    for (var j = 0; j < projects.length; j++) {
      doneTasks += projects[j].doneTasks;
      totalTasks += projects[j].totalTasks;
      overdueTasks += projects[j].overdueTasks;
    }
    return {
      company: company,
      projects: projects,
      staff: staff,
      activeStaffCount: activeStaff.length,
      transactions: transactions,
      documents: documents,
      ledgerIncome: incomeTx,
      ledgerExpenses: expenseTx,
      doneTasks: doneTasks,
      totalTasks: totalTasks,
      overdueTasks: overdueTasks
    };
  }

  function getSummaryStats(companyId) {
    var data = load();
    var companies = data.companies.filter(function (c) {
      return !companyId || companyId === 'all' || c.id === companyId;
    });
    var totalRevenue = 0;
    var totalExpenses = 0;
    var totalEmployees = 0;
    for (var i = 0; i < companies.length; i++) {
      totalRevenue += companies[i].revenueYtd;
      totalExpenses += companies[i].expensesYtd;
      totalEmployees += companies[i].employeesCount;
    }

    var enriched = getEnrichedProjects(companyId);
    var activeProjects = 0;
    var totalTasks = 0;
    var doneTasks = 0;
    var overdueTasks = 0;
    for (var j = 0; j < enriched.length; j++) {
      if (enriched[j].status !== 'completed') activeProjects++;
      totalTasks += enriched[j].totalTasks;
      doneTasks += enriched[j].doneTasks;
      overdueTasks += enriched[j].overdueTasks;
    }

    return {
      companiesCount: companies.length,
      activeProjects: activeProjects,
      totalProjects: enriched.length,
      totalTasks: totalTasks,
      doneTasks: doneTasks,
      overdueTasks: overdueTasks,
      totalEmployees: totalEmployees,
      totalRevenue: totalRevenue,
      totalExpenses: totalExpenses,
      netResult: totalRevenue - totalExpenses
    };
  }

  function getMonthlySeries(companyId) {
    var data = load();
    var keys = [];
    for (var m = -5; m <= 0; m++) keys.push(isoMonthKey(m));
    return keys.map(function (mk) {
      var income = 0;
      var expenses = 0;
      for (var i = 0; i < data.monthlyFinance.length; i++) {
        var row = data.monthlyFinance[i];
        if (
          row.monthKey === mk &&
          (!companyId || companyId === 'all' || row.companyId === companyId)
        ) {
          income += row.income;
          expenses += row.expenses;
        }
      }
      return { monthKey: mk, income: income, expenses: expenses };
    });
  }

  function addActivity(entry) {
    var data = load();
    data.activity.unshift(Object.assign({ id: generateId('act'), date: todayIso() }, entry));
    if (data.activity.length > 40) data.activity = data.activity.slice(0, 40);
    save(data);
  }

  // Companies CRUD
  function addCompany(input, actorId) {
    var data = load();
    var name = String(input.name || '').trim();
    var code = String(input.code || name.slice(0, 2)).trim().toUpperCase().slice(0, 3) || 'CO';
    var cmp = {
      id: generateId('cmp'),
      code: code,
      name: name,
      sector: String(input.sector || '').trim(),
      sectorKey: input.sector ? '' : (input.sectorKey || 'sectorHolding'),
      city: String(input.city || '').trim(),
      nip: String(input.nip || '').trim(),
      email: String(input.email || '').trim(),
      phone: String(input.phone || '').trim(),
      employeesCount: Math.max(0, Math.round(Number(input.employeesCount) || 0)),
      revenueYtd: Math.max(0, Math.round(Number(input.revenueYtd) || 0)),
      expensesYtd: Math.max(0, Math.round(Number(input.expensesYtd) || 0)),
      status: input.status || 'active'
    };
    data.companies.push(cmp);
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: cmp.id,
      textKey: 'actCompanyCreated',
      itemName: cmp.name
    });
    return cmp;
  }

  function updateCompany(companyId, patch, actorId) {
    var data = load();
    var target = null;
    for (var i = 0; i < data.companies.length; i++) {
      if (data.companies[i].id === companyId) {
        var next = Object.assign({}, data.companies[i], patch);
        if (patch.sector !== undefined && patch.sector !== '') {
          delete next.sectorKey;
        }
        if (patch.code !== undefined) {
          next.code = String(patch.code).trim().toUpperCase().slice(0, 3) || next.code;
        }
        if (patch.employeesCount !== undefined) {
          next.employeesCount = Math.max(0, Math.round(Number(patch.employeesCount) || 0));
        }
        if (patch.revenueYtd !== undefined) {
          next.revenueYtd = Math.max(0, Math.round(Number(patch.revenueYtd) || 0));
        }
        if (patch.expensesYtd !== undefined) {
          next.expensesYtd = Math.max(0, Math.round(Number(patch.expensesYtd) || 0));
        }
        data.companies[i] = next;
        target = next;
        break;
      }
    }
    if (!target) return null;
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: target.id,
      textKey: 'actCompanyUpdated',
      itemName: target.name
    });
    return target;
  }

  // Finance delta helper (keeps company YTD + monthly series synchronized)
  function applyTxDelta(data, tx, sign) {
    var amt = Math.max(0, Math.round(Number(tx.amount) || 0)) * sign;
    for (var i = 0; i < data.companies.length; i++) {
      if (data.companies[i].id === tx.companyId) {
        if (tx.type === 'income') {
          data.companies[i].revenueYtd = Math.max(0, data.companies[i].revenueYtd + amt);
        } else {
          data.companies[i].expensesYtd = Math.max(0, data.companies[i].expensesYtd + amt);
        }
        break;
      }
    }
    var mKey = monthKeyFromIso(tx.date);
    var found = false;
    for (var j = 0; j < data.monthlyFinance.length; j++) {
      var mf = data.monthlyFinance[j];
      if (mf.monthKey === mKey && mf.companyId === tx.companyId) {
        if (tx.type === 'income') mf.income = Math.max(0, mf.income + amt);
        else mf.expenses = Math.max(0, mf.expenses + amt);
        found = true;
        break;
      }
    }
    if (!found && sign > 0) {
      data.monthlyFinance.push({
        monthKey: mKey,
        companyId: tx.companyId,
        income: tx.type === 'income' ? amt : 0,
        expenses: tx.type === 'expense' ? amt : 0
      });
    }
  }

  function addTransaction(input, actorId) {
    var data = load();
    var type = input.type === 'income' ? 'income' : 'expense';
    var amount = Math.max(0, Math.round(Number(input.amount) || 0));
    var prefix = type === 'income' ? 'FV' : 'KP';
    var tx = {
      id: generateId('tx'),
      ref: (input.ref || prefix + '/' + new Date().getFullYear() + '/' + (400 + data.transactions.length)).trim(),
      label: String(input.label || '').trim(),
      companyId: input.companyId,
      projectId: input.projectId || null,
      categoryKey: input.categoryKey || (type === 'income' ? 'finCatContract' : 'finCatServices'),
      type: type,
      amount: amount,
      status: input.status || 'pending',
      date: input.date || todayIso()
    };
    data.transactions.unshift(tx);
    applyTxDelta(data, tx, 1);
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: tx.companyId,
      textKey: type === 'income' ? 'actIncomeAdded' : 'actExpenseAdded',
      itemName: tx.label,
      amount: amount
    });
    return tx;
  }

  function updateTransaction(txId, patch, actorId) {
    var data = load();
    var target = null;
    for (var i = 0; i < data.transactions.length; i++) {
      if (data.transactions[i].id === txId) {
        var oldTx = data.transactions[i];
        applyTxDelta(data, oldTx, -1);
        var next = Object.assign({}, oldTx, patch);
        if (patch.label !== undefined) {
          next.label = String(patch.label).trim();
          delete next.labelKey;
        }
        if (patch.amount !== undefined) {
          next.amount = Math.max(0, Math.round(Number(patch.amount) || 0));
        }
        applyTxDelta(data, next, 1);
        data.transactions[i] = next;
        target = next;
        break;
      }
    }
    if (!target) return null;
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: target.companyId,
      textKey: 'actTxUpdated',
      itemName: target.label || '',
      itemNameKey: target.labelKey || ''
    });
    return target;
  }

  function deleteTransaction(txId, actorId) {
    var data = load();
    var target = null;
    data.transactions = data.transactions.filter(function (tx) {
      if (tx.id === txId) {
        target = tx;
        return false;
      }
      return true;
    });
    if (!target) return false;
    applyTxDelta(data, target, -1);
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: target.companyId,
      textKey: 'actTxDeleted',
      itemName: target.label || '',
      itemNameKey: target.labelKey || ''
    });
    return true;
  }

  function addExpense(input, actorId) {
    return addTransaction(Object.assign({}, input, { type: 'expense' }), actorId);
  }

  // Team CRUD
  function addUser(input, actorId) {
    var data = load();
    var name = String(input.name || '').trim();
    var user = {
      id: generateId('usr'),
      name: name,
      initials: computeInitials(name),
      email: String(input.email || '').trim().toLowerCase(),
      password: String(input.password || 'DemoUser123'),
      phone: String(input.phone || '').trim(),
      roleKey: input.roleKey || 'employee',
      jobTitle: String(input.jobTitle || '').trim(),
      jobTitleKey: input.jobTitle ? '' : 'titleEmployee',
      companyId: input.companyId || data.companies[0].id,
      avatarUrl: input.avatarUrl !== undefined ? input.avatarUrl : '',
      status: 'active',
      isDemo: false
    };
    data.users.push(user);
    for (var i = 0; i < data.companies.length; i++) {
      if (data.companies[i].id === user.companyId) {
        data.companies[i].employeesCount += 1;
        break;
      }
    }
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: user.companyId,
      textKey: 'actMemberAdded',
      itemName: user.name
    });
    return user;
  }

  function updateUser(userId, patch, actorId) {
    var data = load();
    var target = null;
    for (var i = 0; i < data.users.length; i++) {
      if (data.users[i].id === userId) {
        var oldUser = data.users[i];
        var next = Object.assign({}, oldUser, patch);
        if (patch.name !== undefined) {
          next.name = String(patch.name).trim();
          next.initials = computeInitials(next.name);
        }
        if (patch.jobTitle !== undefined && patch.jobTitle !== '') {
          next.jobTitle = String(patch.jobTitle).trim();
          delete next.jobTitleKey;
        }
        if (patch.companyId && patch.companyId !== oldUser.companyId) {
          for (var c = 0; c < data.companies.length; c++) {
            if (data.companies[c].id === oldUser.companyId) {
              data.companies[c].employeesCount = Math.max(0, data.companies[c].employeesCount - 1);
            } else if (data.companies[c].id === patch.companyId) {
              data.companies[c].employeesCount += 1;
            }
          }
        }
        data.users[i] = next;
        target = next;
        break;
      }
    }
    if (!target) return null;
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: target.companyId,
      textKey: 'actMemberUpdated',
      itemName: target.name
    });
    return target;
  }

  function setUserStatus(userId, status, actorId) {
    var nextStatus = status === 'inactive' ? 'inactive' : 'active';
    var data = load();
    var target = null;
    for (var i = 0; i < data.users.length; i++) {
      if (data.users[i].id === userId) {
        data.users[i].status = nextStatus;
        target = data.users[i];
        break;
      }
    }
    if (!target) return null;
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: target.companyId,
      textKey: nextStatus === 'inactive' ? 'actMemberDeactivated' : 'actMemberActivated',
      itemName: target.name
    });
    return target;
  }

  // Project CRUD
  function addProject(input, actorId) {
    var data = load();
    var coverIndex = data.projects.length % PROJECT_COVERS.length;
    var project = {
      id: generateId('prj'),
      code: (input.code || 'MO-' + (400 + data.projects.length)).trim(),
      name: input.name.trim(),
      description: (input.description || '').trim(),
      companyId: input.companyId,
      leadId: input.leadId || actorId || 'usr-president',
      coverUrl: input.coverUrl || PROJECT_COVERS[coverIndex],
      budget: Math.max(0, Number(input.budget) || 0),
      spent: Math.max(0, Number(input.spent) || 0),
      baseStatus: input.baseStatus || 'active',
      priority: input.priority || 'medium',
      dueDate: input.dueDate || isoOffsetDays(30)
    };
    data.projects.unshift(project);
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: project.companyId,
      textKey: 'actProjectCreated',
      itemName: project.name
    });
    return project;
  }

  function updateProject(projectId, patch, actorId) {
    var data = load();
    var target = null;
    for (var i = 0; i < data.projects.length; i++) {
      if (data.projects[i].id === projectId) {
        var next = Object.assign({}, data.projects[i], patch);
        if (patch.name !== undefined) {
          next.name = patch.name;
          delete next.nameKey;
        }
        if (patch.description !== undefined) {
          next.description = patch.description;
          delete next.descKey;
        }
        data.projects[i] = next;
        target = next;
        break;
      }
    }
    if (!target) return null;
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: target.companyId,
      textKey: 'actProjectUpdated',
      itemName: target.name || '',
      itemNameKey: target.nameKey || ''
    });
    return target;
  }

  function deleteProject(projectId, actorId) {
    var data = load();
    var target = null;
    data.projects = data.projects.filter(function (p) {
      if (p.id === projectId) {
        target = p;
        return false;
      }
      return true;
    });
    if (!target) return false;
    data.tasks = data.tasks.filter(function (t) { return t.projectId !== projectId; });
    data.decisions = data.decisions.filter(function (d) { return d.projectId !== projectId; });
    data.notes = data.notes.filter(function (n) { return n.projectId !== projectId; });
    data.approvals = data.approvals.filter(function (a) { return a.projectId !== projectId; });
    data.documents = data.documents.filter(function (d) {
      if (d.projectId === projectId) {
        clearMemoryFile(d.id);
        return false;
      }
      return true;
    });
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: target.companyId,
      textKey: 'actProjectDeleted',
      itemName: target.name || '',
      itemNameKey: target.nameKey || ''
    });
    return true;
  }

  // Task CRUD + Bulk Operations + Kanban status move
  function addTask(input, actorId) {
    var data = load();
    var status = input.status || 'todo';
    var task = {
      id: generateId('tsk'),
      projectId: input.projectId,
      assigneeId: input.assigneeId || actorId || 'usr-president',
      title: input.title.trim(),
      description: (input.description || '').trim(),
      dueDate: input.dueDate || isoOffsetDays(7),
      status: status,
      done: status === 'done',
      priority: input.priority || 'medium'
    };
    data.tasks.unshift(task);
    var prj = getProjectById(task.projectId);
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: prj ? prj.companyId : 'cmp-maxone',
      textKey: 'actTaskCreated',
      itemName: task.title
    });
    return task;
  }

  function updateTask(taskId, patch, actorId) {
    var data = load();
    var target = null;
    for (var i = 0; i < data.tasks.length; i++) {
      if (data.tasks[i].id === taskId) {
        var next = Object.assign({}, data.tasks[i], patch);
        if (patch.title !== undefined) {
          next.title = patch.title;
          delete next.titleKey;
        }
        if (patch.status !== undefined) {
          next.done = patch.status === 'done';
        } else if (patch.done !== undefined) {
          next.status = patch.done ? 'done' : 'todo';
        }
        data.tasks[i] = next;
        target = next;
        break;
      }
    }
    if (!target) return null;
    save(data);
    var prj = getProjectById(target.projectId);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: prj ? prj.companyId : 'cmp-maxone',
      textKey: target.done ? 'actTaskDone' : 'actTaskUpdated',
      taskTitle: target.title || '',
      taskTitleKey: target.titleKey || ''
    });
    return target;
  }

  function toggleTask(taskId, actorId) {
    var existing = getTaskById(taskId);
    if (!existing) return null;
    var nextDone = !existing.done;
    return updateTask(
      taskId,
      { done: nextDone, status: nextDone ? 'done' : 'todo' },
      actorId
    );
  }

  function moveTaskStatus(taskId, newStatus, actorId) {
    if (['todo', 'in_progress', 'review', 'done'].indexOf(newStatus) === -1) return null;
    return updateTask(taskId, { status: newStatus, done: newStatus === 'done' }, actorId);
  }

  function deleteTask(taskId, actorId) {
    var data = load();
    var target = null;
    data.tasks = data.tasks.filter(function (t) {
      if (t.id === taskId) {
        target = t;
        return false;
      }
      return true;
    });
    if (!target) return false;
    save(data);
    var prj = getProjectById(target.projectId);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: prj ? prj.companyId : 'cmp-maxone',
      textKey: 'actTaskDeleted',
      taskTitle: target.title || '',
      taskTitleKey: target.titleKey || ''
    });
    return true;
  }

  function bulkCompleteTasks(taskIds, actorId) {
    var data = load();
    var idSet = {};
    for (var k = 0; k < taskIds.length; k++) idSet[taskIds[k]] = true;
    var count = 0;
    var lastCompanyId = 'cmp-maxone';
    for (var i = 0; i < data.tasks.length; i++) {
      if (idSet[data.tasks[i].id] && !data.tasks[i].done) {
        data.tasks[i].done = true;
        data.tasks[i].status = 'done';
        var prj = getProjectById(data.tasks[i].projectId);
        if (prj) lastCompanyId = prj.companyId;
        count++;
      }
    }
    save(data);
    if (count > 0) {
      addActivity({
        actorId: actorId || 'usr-president',
        companyId: lastCompanyId,
        textKey: 'actBulkCompleted',
        count: count
      });
    }
    return count;
  }

  function bulkDeleteTasks(taskIds, actorId) {
    var data = load();
    var idSet = {};
    for (var k = 0; k < taskIds.length; k++) idSet[taskIds[k]] = true;
    var before = data.tasks.length;
    var lastCompanyId = 'cmp-maxone';
    data.tasks = data.tasks.filter(function (t) {
      if (idSet[t.id]) {
        var prj = getProjectById(t.projectId);
        if (prj) lastCompanyId = prj.companyId;
        return false;
      }
      return true;
    });
    var removed = before - data.tasks.length;
    save(data);
    if (removed > 0) {
      addActivity({
        actorId: actorId || 'usr-president',
        companyId: lastCompanyId,
        textKey: 'actBulkDeleted',
        count: removed
      });
    }
    return removed;
  }

  // Decisions CRUD
  function addDecision(input, actorId) {
    var data = load();
    var dec = {
      id: generateId('dec'),
      projectId: input.projectId,
      authorId: actorId || 'usr-president',
      title: input.title.trim(),
      summary: (input.summary || '').trim(),
      date: input.date || todayIso()
    };
    data.decisions.unshift(dec);
    save(data);
    var prj = getProjectById(dec.projectId);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: prj ? prj.companyId : 'cmp-maxone',
      textKey: 'actDecisionAdded',
      itemName: dec.title
    });
    return dec;
  }

  function deleteDecision(decisionId) {
    var data = load();
    data.decisions = data.decisions.filter(function (d) { return d.id !== decisionId; });
    save(data);
  }

  // Notes CRUD
  function addNote(input, actorId) {
    var data = load();
    var note = {
      id: generateId('note'),
      projectId: input.projectId,
      authorId: actorId || 'usr-president',
      title: input.title.trim(),
      body: (input.body || '').trim(),
      updatedAt: todayIso()
    };
    data.notes.unshift(note);
    save(data);
    return note;
  }

  function updateNote(noteId, patch) {
    var data = load();
    for (var i = 0; i < data.notes.length; i++) {
      if (data.notes[i].id === noteId) {
        var next = Object.assign({}, data.notes[i], patch, { updatedAt: todayIso() });
        if (patch.title !== undefined) delete next.titleKey;
        if (patch.body !== undefined) delete next.bodyKey;
        data.notes[i] = next;
        break;
      }
    }
    save(data);
  }

  function deleteNote(noteId) {
    var data = load();
    data.notes = data.notes.filter(function (n) { return n.id !== noteId; });
    save(data);
  }

  // Approvals Request + Resolve with comment
  function addApprovalRequest(input, actorId) {
    var data = load();
    var prj = getProjectById(input.projectId);
    var apr = {
      id: generateId('apr'),
      title: input.title.trim(),
      meta: (input.meta || '').trim(),
      companyId: prj ? prj.companyId : input.companyId || 'cmp-maxone',
      projectId: input.projectId || null,
      requesterId: actorId || 'usr-president',
      amount: Math.max(0, Math.round(Number(input.amount) || 0)),
      date: todayIso(),
      status: 'pending',
      reviewerId: null,
      reviewedAt: null,
      comment: ''
    };
    data.approvals.unshift(apr);
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: apr.companyId,
      textKey: 'actApprovalRequested',
      itemName: apr.title
    });
    return apr;
  }

  function resolveApproval(approvalId, decision, actorId, comment) {
    var data = load();
    var target = null;
    for (var i = 0; i < data.approvals.length; i++) {
      if (data.approvals[i].id === approvalId) {
        data.approvals[i].status = decision;
        data.approvals[i].reviewerId = actorId || 'usr-president';
        data.approvals[i].reviewedAt = todayIso();
        data.approvals[i].comment = String(comment || '').trim();
        delete data.approvals[i].commentKey;
        target = data.approvals[i];
        break;
      }
    }
    if (!target) return null;
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: target.companyId,
      textKey: decision === 'approved' ? 'actApproved' : 'actRejected',
      itemName: target.title || '',
      itemNameKey: target.titleKey || ''
    });
    return target;
  }

  // Documents CRUD + Expiry + In-memory file preview registry
  function getDocumentExpiryState(doc) {
    if (!doc || !doc.expiryDate) return { state: 'none', daysLeft: null };
    var diff = daysBetween(todayIso(), doc.expiryDate);
    if (diff === null) return { state: 'none', daysLeft: null };
    if (diff < 0) return { state: 'expired', daysLeft: diff };
    if (diff <= 30) return { state: 'expiring', daysLeft: diff };
    return { state: 'valid', daysLeft: diff };
  }

  function attachFileInMemory(docId, file) {
    if (!docId || !file) return null;
    clearMemoryFile(docId);
    var objectUrl = null;
    if (typeof URL !== 'undefined' && URL.createObjectURL) {
      try {
        objectUrl = URL.createObjectURL(file);
      } catch (e) {
        objectUrl = null;
      }
    }
    var entry = {
      name: file.name || 'file',
      type: file.type || '',
      size: file.size || 0,
      objectUrl: objectUrl,
      file: file
    };
    MEMORY_FILES[docId] = entry;
    return entry;
  }

  function getMemoryFile(docId) {
    return MEMORY_FILES[docId] || null;
  }

  function clearMemoryFile(docId) {
    var entry = MEMORY_FILES[docId];
    if (entry && entry.objectUrl && typeof URL !== 'undefined' && URL.revokeObjectURL) {
      try { URL.revokeObjectURL(entry.objectUrl); } catch (e) {}
    }
    delete MEMORY_FILES[docId];
  }

  function addDocument(input, actorId, fileObj) {
    var data = load();
    var doc = {
      id: generateId('doc'),
      title: String(input.title || '').trim(),
      companyId: input.companyId || data.companies[0].id,
      projectId: input.projectId || null,
      categoryKey: input.categoryKey || 'docCatOperations',
      format: (input.format || 'PDF').toUpperCase(),
      size: input.size || '1.2 MB',
      expiryDate: input.expiryDate || '',
      updatedAt: todayIso()
    };
    data.documents.unshift(doc);
    save(data);
    if (fileObj) attachFileInMemory(doc.id, fileObj);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: doc.companyId,
      textKey: 'actDocUploaded',
      itemName: doc.title
    });
    return doc;
  }

  function updateDocument(docId, patch) {
    var data = load();
    var target = null;
    for (var i = 0; i < data.documents.length; i++) {
      if (data.documents[i].id === docId) {
        var next = Object.assign({}, data.documents[i], patch, { updatedAt: todayIso() });
        if (patch.title !== undefined) {
          next.title = String(patch.title).trim();
          delete next.titleKey;
        }
        data.documents[i] = next;
        target = next;
        break;
      }
    }
    if (!target) return null;
    save(data);
    return target;
  }

  function deleteDocument(docId) {
    clearMemoryFile(docId);
    var data = load();
    data.documents = data.documents.filter(function (d) { return d.id !== docId; });
    save(data);
  }

  // Reports auto-generation & history
  function buildAutoReport(type, companyId) {
    var cid = companyId || 'all';
    var data = load();
    var stats = getSummaryStats(cid);
    var pendingApprovals = data.approvals.filter(function (a) {
      return a.status === 'pending' && (cid === 'all' || a.companyId === cid);
    }).length;
    var expiringDocs = data.documents.filter(function (d) {
      if (cid !== 'all' && d.companyId !== cid) return false;
      var st = getDocumentExpiryState(d).state;
      return st === 'expiring' || st === 'expired';
    }).length;

    return {
      type: type === 'daily' ? 'daily' : 'weekly',
      companyId: cid,
      date: todayIso(),
      snapshot: {
        income: stats.totalRevenue,
        expenses: stats.totalExpenses,
        netResult: stats.netResult,
        activeProjects: stats.activeProjects,
        doneTasks: stats.doneTasks,
        openTasks: stats.totalTasks - stats.doneTasks,
        overdueTasks: stats.overdueTasks,
        pendingApprovals: pendingApprovals,
        expiringDocs: expiringDocs
      }
    };
  }

  function saveReport(input, actorId) {
    var data = load();
    if (!Array.isArray(data.reports)) data.reports = [];
    var built = buildAutoReport(input.type, input.companyId);
    var rep = {
      id: generateId('rep'),
      type: built.type,
      companyId: built.companyId,
      date: todayIso(),
      authorId: actorId || 'usr-president',
      comment: String(input.comment || '').trim(),
      snapshot: input.snapshot || built.snapshot
    };
    data.reports.unshift(rep);
    save(data);
    addActivity({
      actorId: actorId || 'usr-president',
      companyId: rep.companyId === 'all' ? 'cmp-maxone' : rep.companyId,
      textKey: 'actReportSaved',
      itemName: rep.type === 'daily' ? 'Daily' : 'Weekly'
    });
    return rep;
  }

  function updateReportComment(reportId, comment) {
    var data = load();
    if (!Array.isArray(data.reports)) return null;
    var target = null;
    for (var i = 0; i < data.reports.length; i++) {
      if (data.reports[i].id === reportId) {
        data.reports[i].comment = String(comment || '').trim();
        delete data.reports[i].commentKey;
        target = data.reports[i];
        break;
      }
    }
    if (!target) return null;
    save(data);
    return target;
  }

  function deleteReport(reportId) {
    var data = load();
    if (!Array.isArray(data.reports)) return;
    data.reports = data.reports.filter(function (r) { return r.id !== reportId; });
    save(data);
  }

  function markNotificationRead(id) {
    var data = load();
    for (var i = 0; i < data.notifications.length; i++) {
      if (data.notifications[i].id === id) data.notifications[i].read = true;
    }
    save(data);
  }

  function markAllNotificationsRead() {
    var data = load();
    for (var i = 0; i < data.notifications.length; i++) {
      data.notifications[i].read = true;
    }
    save(data);
  }

  function updatePreferences(patch) {
    var data = load();
    data.preferences = Object.assign({}, data.preferences, patch);
    if (patch.theme === 'dark' || patch.theme === 'light') {
      writeStorage(THEME_KEY, patch.theme);
    }
    save(data);
    return data.preferences;
  }

  function getUnreadNotificationCount() {
    return load().notifications.filter(function (n) {
      return !n.read;
    }).length;
  }

  window.MaxOneData = {
    STORAGE_KEY: STORAGE_KEY,
    THEME_KEY: THEME_KEY,
    LOGIN_IMAGE_URL: LOGIN_IMAGE_URL,
    PROJECT_COVERS: PROJECT_COVERS,
    PORTRAIT_URLS: PORTRAIT_URLS,
    FINANCE_CATEGORIES: FINANCE_CATEGORIES,
    isoOffsetDays: isoOffsetDays,
    todayIso: todayIso,
    load: load,
    save: save,
    reset: reset,
    readStorage: readStorage,
    writeStorage: writeStorage,
    removeStorage: removeStorage,
    getCompanyById: getCompanyById,
    getCompanyOverview: getCompanyOverview,
    addCompany: addCompany,
    updateCompany: updateCompany,
    getUserById: getUserById,
    addUser: addUser,
    updateUser: updateUser,
    setUserStatus: setUserStatus,
    getDemoUsers: getDemoUsers,
    getProjectById: getProjectById,
    getTaskById: getTaskById,
    getTasksForProject: getTasksForProject,
    getTasksForUser: getTasksForUser,
    getDecisionsForProject: getDecisionsForProject,
    getNotesForProject: getNotesForProject,
    getApprovalsForProject: getApprovalsForProject,
    getFilesForProject: getFilesForProject,
    getProjectMetrics: getProjectMetrics,
    getEnrichedProjects: getEnrichedProjects,
    getSummaryStats: getSummaryStats,
    getMonthlySeries: getMonthlySeries,
    getTransactionById: getTransactionById,
    addTransaction: addTransaction,
    updateTransaction: updateTransaction,
    deleteTransaction: deleteTransaction,
    addExpense: addExpense,
    addProject: addProject,
    updateProject: updateProject,
    deleteProject: deleteProject,
    addTask: addTask,
    updateTask: updateTask,
    toggleTask: toggleTask,
    moveTaskStatus: moveTaskStatus,
    deleteTask: deleteTask,
    bulkCompleteTasks: bulkCompleteTasks,
    bulkDeleteTasks: bulkDeleteTasks,
    addDecision: addDecision,
    deleteDecision: deleteDecision,
    addNote: addNote,
    updateNote: updateNote,
    deleteNote: deleteNote,
    addApprovalRequest: addApprovalRequest,
    resolveApproval: resolveApproval,
    getDocumentById: getDocumentById,
    getDocumentExpiryState: getDocumentExpiryState,
    attachFileInMemory: attachFileInMemory,
    getMemoryFile: getMemoryFile,
    clearMemoryFile: clearMemoryFile,
    addDocument: addDocument,
    updateDocument: updateDocument,
    deleteDocument: deleteDocument,
    buildAutoReport: buildAutoReport,
    saveReport: saveReport,
    updateReportComment: updateReportComment,
    deleteReport: deleteReport,
    markNotificationRead: markNotificationRead,
    markAllNotificationsRead: markAllNotificationsRead,
    getUnreadNotificationCount: getUnreadNotificationCount,
    updatePreferences: updatePreferences,
    PERMISSION_KEYS: PERMISSION_KEYS,
    createDefaultPermissions: createDefaultPermissions,
    getPermissions: getPermissions,
    setPermission: setPermission,
    resetPermissions: resetPermissions,
    SYNC_KEY: SYNC_KEY,
    getSyncState: getSyncState,
    isBrowserOffline: isBrowserOffline,
    isEffectivelyOffline: isEffectivelyOffline,
    setSimulatedOffline: setSimulatedOffline,
    flushPendingSync: flushPendingSync
  };
})(window);

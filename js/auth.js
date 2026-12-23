/* MAX ONE — Client-Side Authentication, Session Persistence & Role-Based Access Control */
(function (window) {
  'use strict';

  var SESSION_KEY = 'maxone_session_v1';
  var memorySession = null;

  var ROUTE_PERM_MAP = {
    dashboard: null, // always accessible once signed in
    companies: 'viewCompanies',
    projects: 'viewProjects',
    finance: 'viewFinance',
    team: 'viewTeam',
    reports: 'viewReports',
    documents: 'viewDocuments',
    settings: null // always accessible (permissions matrix shown only to President)
  };

  function getSession() {
    var raw = window.MaxOneData.readStorage(SESSION_KEY);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.userId) {
          memorySession = parsed;
          return parsed;
        }
      } catch (e) {
        // Invalid session payload
      }
    }
    return memorySession;
  }

  function getCurrentUser() {
    var session = getSession();
    if (!session) return null;
    var user = window.MaxOneData.getUserById(session.userId);
    if (!user || user.status === 'inactive') {
      logout();
      return null;
    }
    return user;
  }

  function isAuthenticated() {
    return !!getCurrentUser();
  }

  function login(email, password) {
    var normalizedEmail = String(email || '').trim().toLowerCase();
    var pwd = String(password || '');

    if (!normalizedEmail || !pwd) {
      return { ok: false, errorKey: 'loginErrorEmpty' };
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(normalizedEmail)) {
      return { ok: false, errorKey: 'loginErrorEmail' };
    }

    var data = window.MaxOneData.load();
    var match = null;
    for (var i = 0; i < data.users.length; i++) {
      var u = data.users[i];
      if (u.email.toLowerCase() === normalizedEmail && u.password === pwd) {
        match = u;
        break;
      }
    }

    if (!match) {
      return { ok: false, errorKey: 'loginErrorInvalid' };
    }

    if (match.status === 'inactive') {
      return { ok: false, errorKey: 'loginErrorInactive' };
    }

    var session = {
      userId: match.id,
      email: match.email,
      loggedInAt: new Date().toISOString()
    };
    memorySession = session;
    window.MaxOneData.writeStorage(SESSION_KEY, JSON.stringify(session));

    return { ok: true, user: match };
  }

  function logout() {
    memorySession = null;
    window.MaxOneData.removeStorage(SESSION_KEY);
  }

  /* ===================== RBAC / PERMISSIONS ===================== */

  function resolveUser(user) {
    return user || getCurrentUser();
  }

  function isPresident(user) {
    var u = resolveUser(user);
    return !!(u && u.roleKey === 'president');
  }

  function isManager(user) {
    var u = resolveUser(user);
    return !!(u && u.roleKey === 'manager');
  }

  function isEmployee(user) {
    var u = resolveUser(user);
    return !!(u && u.roleKey === 'employee');
  }

  function can(permKey, user) {
    var u = resolveUser(user);
    if (!u) return false;
    if (u.roleKey === 'president') return true;
    var perms = window.MaxOneData.getPermissions();
    var rolePerms = perms[u.roleKey];
    if (!rolePerms) return false;
    return !!rolePerms[permKey];
  }

  function canAccessRoute(routeId, user) {
    var u = resolveUser(user);
    if (!u) return false;
    if (!Object.prototype.hasOwnProperty.call(ROUTE_PERM_MAP, routeId)) return false;
    var perm = ROUTE_PERM_MAP[routeId];
    if (!perm) return true;
    return can(perm, u);
  }

  function isAssignedToProject(projectId, user) {
    var u = resolveUser(user);
    if (!u || !projectId) return false;
    var prj = window.MaxOneData.getProjectById(projectId);
    if (!prj) return false;
    if (prj.leadId === u.id) return true;
    var tasks = window.MaxOneData.getTasksForProject(projectId);
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].assigneeId === u.id) return true;
    }
    return false;
  }

  function canAccessCompany(companyId, user) {
    var u = resolveUser(user);
    if (!u) return false;
    if (u.roleKey === 'president') return true;
    if (u.roleKey === 'manager') return !companyId || companyId === u.companyId;
    return companyId === u.companyId;
  }

  function canAccessProject(projectOrId, user) {
    var u = resolveUser(user);
    if (!u) return false;
    var prj = typeof projectOrId === 'string'
      ? window.MaxOneData.getProjectById(projectOrId)
      : projectOrId;
    if (!prj) return false;
    if (u.roleKey === 'president') return true;
    if (u.roleKey === 'manager') return prj.companyId === u.companyId;
    return isAssignedToProject(prj.id, u);
  }

  function getVisibleCompanies(user) {
    var u = resolveUser(user);
    var all = window.MaxOneData.load().companies;
    if (!u) return [];
    if (u.roleKey === 'president') return all.slice();
    return all.filter(function (c) { return c.id === u.companyId; });
  }

  function getVisibleProjects(user, companyFilter) {
    var u = resolveUser(user);
    if (!u) return [];
    var enriched = window.MaxOneData.getEnrichedProjects('all');
    return enriched.filter(function (p) {
      if (companyFilter && companyFilter !== 'all' && p.companyId !== companyFilter) return false;
      if (u.roleKey === 'president') return true;
      if (u.roleKey === 'manager') return p.companyId === u.companyId;
      return isAssignedToProject(p.id, u);
    });
  }

  function getVisibleTasks(user, companyFilter) {
    var u = resolveUser(user);
    if (!u) return [];
    var allTasks = window.MaxOneData.load().tasks;
    return allTasks.filter(function (tk) {
      var prj = window.MaxOneData.getProjectById(tk.projectId);
      if (!prj) return false;
      if (companyFilter && companyFilter !== 'all' && prj.companyId !== companyFilter) return false;
      if (u.roleKey === 'president') return true;
      if (u.roleKey === 'manager') return prj.companyId === u.companyId;
      return tk.assigneeId === u.id || prj.leadId === u.id;
    });
  }

  function getVisibleUsers(user, companyFilter) {
    var u = resolveUser(user);
    if (!u) return [];
    var all = window.MaxOneData.load().users;
    return all.filter(function (m) {
      if (companyFilter && companyFilter !== 'all' && m.companyId !== companyFilter) return false;
      if (u.roleKey === 'president') return true;
      if (u.roleKey === 'manager') return m.companyId === u.companyId;
      return m.id === u.id;
    });
  }

  function getVisibleTransactions(user, companyFilter) {
    var u = resolveUser(user);
    if (!u || !can('viewFinance', u)) return [];
    var all = window.MaxOneData.load().transactions;
    return all.filter(function (tx) {
      if (companyFilter && companyFilter !== 'all' && tx.companyId !== companyFilter) return false;
      if (u.roleKey === 'president') return true;
      return tx.companyId === u.companyId;
    });
  }

  function getVisibleDocuments(user, companyFilter) {
    var u = resolveUser(user);
    if (!u) return [];
    var all = window.MaxOneData.load().documents;
    return all.filter(function (d) {
      if (companyFilter && companyFilter !== 'all' && d.companyId !== companyFilter) return false;
      if (u.roleKey === 'president') return true;
      if (u.roleKey === 'manager') return d.companyId === u.companyId;
      return d.projectId ? isAssignedToProject(d.projectId, u) : false;
    });
  }

  function getVisibleReports(user) {
    var u = resolveUser(user);
    if (!u) return [];
    var data = window.MaxOneData.load();
    var all = Array.isArray(data.reports) ? data.reports : [];
    return all.filter(function (r) {
      if (u.roleKey === 'president') return true;
      if (u.roleKey === 'manager') return r.companyId === u.companyId;
      return r.authorId === u.id;
    });
  }

  function getVisibleApprovals(user, companyFilter) {
    var u = resolveUser(user);
    if (!u) return [];
    var all = window.MaxOneData.load().approvals;
    return all.filter(function (a) {
      if (companyFilter && companyFilter !== 'all' && a.companyId !== companyFilter) return false;
      if (u.roleKey === 'president') return true;
      if (u.roleKey === 'manager') return a.companyId === u.companyId;
      return a.requesterId === u.id || (a.projectId && isAssignedToProject(a.projectId, u));
    });
  }

  function getScopedCompanyId(requestedCompanyId, user) {
    var u = resolveUser(user);
    if (!u) return 'all';
    if (u.roleKey === 'president') return requestedCompanyId || 'all';
    return u.companyId;
  }

  window.MaxOneAuth = {
    getSession: getSession,
    getCurrentUser: getCurrentUser,
    isAuthenticated: isAuthenticated,
    login: login,
    logout: logout,
    isPresident: isPresident,
    isManager: isManager,
    isEmployee: isEmployee,
    can: can,
    canAccessRoute: canAccessRoute,
    canAccessCompany: canAccessCompany,
    canAccessProject: canAccessProject,
    isAssignedToProject: isAssignedToProject,
    getVisibleCompanies: getVisibleCompanies,
    getVisibleProjects: getVisibleProjects,
    getVisibleTasks: getVisibleTasks,
    getVisibleUsers: getVisibleUsers,
    getVisibleTransactions: getVisibleTransactions,
    getVisibleDocuments: getVisibleDocuments,
    getVisibleReports: getVisibleReports,
    getVisibleApprovals: getVisibleApprovals,
    getScopedCompanyId: getScopedCompanyId
  };
})(window);

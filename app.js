/* StaffPulse — Employee Management System Logic */
(() => {
  "use strict";

  const STORAGE_KEY = "staffpulse_employees_v1";
  const THEME_KEY = "staffpulse_theme";
  const PAGE_SIZE = 7;

  const DEPARTMENTS = [
    "Engineering",
    "Human Resources",
    "Finance",
    "Marketing",
    "Sales",
    "Operations",
    "Design",
  ];

  const DEPT_COLORS = {
    Engineering: "#4f46e5",
    "Human Resources": "#ec4899",
    Finance: "#059669",
    Marketing: "#f59e0b",
    Sales: "#0ea5e9",
    Operations: "#6366f1",
    Design: "#8b5cf6",
  };

  const STATUS_META = {
    Active: { cls: "status-active", icon: "bi-check-circle-fill", color: "success" },
    "On Leave": { cls: "status-on-leave", icon: "bi-clock-fill", color: "warning" },
    Probation: { cls: "status-probation", icon: "bi-hourglass-split", color: "primary" },
    Inactive: { cls: "status-inactive", icon: "bi-dash-circle-fill", color: "secondary" },
  };

  const SEED_EMPLOYEES = [
    {
      id: "e1",
      code: "EMP-1001",
      name: "Priya Sharma",
      email: "priya.sharma@staffpulse.io",
      phone: "+1 555-0142",
      department: "Engineering",
      role: "Staff Software Engineer",
      salary: 128000,
      joinDate: "2022-03-14",
      status: "Active",
      location: "San Francisco, CA (Hybrid)",
    },
    {
      id: "e2",
      code: "EMP-1002",
      name: "Arjun Nair",
      email: "arjun.nair@staffpulse.io",
      phone: "+1 555-0188",
      department: "Design",
      role: "Lead Product Designer",
      salary: 108000,
      joinDate: "2022-07-01",
      status: "Active",
      location: "Austin, TX (Remote)",
    },
    {
      id: "e3",
      code: "EMP-1003",
      name: "Elena Rodriguez",
      email: "elena.r@staffpulse.io",
      phone: "+1 555-0129",
      department: "Human Resources",
      role: "HR Operations Manager",
      salary: 92000,
      joinDate: "2021-11-08",
      status: "Active",
      location: "New York, NY (On-site)",
    },
    {
      id: "e4",
      code: "EMP-1004",
      name: "David Chen",
      email: "david.chen@staffpulse.io",
      phone: "+1 555-0194",
      department: "Finance",
      role: "Senior Financial Analyst",
      salary: 98500,
      joinDate: "2023-01-20",
      status: "On Leave",
      location: "Chicago, IL (Hybrid)",
    },
    {
      id: "e5",
      code: "EMP-1005",
      name: "Maya Patel",
      email: "maya.patel@staffpulse.io",
      phone: "+1 555-0156",
      department: "Marketing",
      role: "Growth Marketing Lead",
      salary: 89000,
      joinDate: "2023-06-12",
      status: "Active",
      location: "Seattle, WA (Remote)",
    },
    {
      id: "e6",
      code: "EMP-1006",
      name: "Marcus Johnson",
      email: "marcus.j@staffpulse.io",
      phone: "+1 555-0173",
      department: "Sales",
      role: "Enterprise Account Executive",
      salary: 112000,
      joinDate: "2022-09-05",
      status: "Active",
      location: "Boston, MA (Hybrid)",
    },
    {
      id: "e7",
      code: "EMP-1007",
      name: "Karthik Raja",
      email: "karthik.r@staffpulse.io",
      phone: "+1 555-0161",
      department: "Engineering",
      role: "Backend Engineer",
      salary: 96000,
      joinDate: "2025-10-01",
      status: "Probation",
      location: "San Jose, CA (Hybrid)",
    },
    {
      id: "e8",
      code: "EMP-1008",
      name: "Sofia Williams",
      email: "sofia.w@staffpulse.io",
      phone: "+1 555-0135",
      department: "Operations",
      role: "Operations Coordinator",
      salary: 71000,
      joinDate: "2024-02-19",
      status: "Active",
      location: "Denver, CO (On-site)",
    },
    {
      id: "e9",
      code: "EMP-1009",
      name: "Liam O'Connor",
      email: "liam.oc@staffpulse.io",
      phone: "+1 555-0118",
      department: "Sales",
      role: "Sales Development Rep",
      salary: 64000,
      joinDate: "2024-08-11",
      status: "Inactive",
      location: "Remote",
    },
    {
      id: "e10",
      code: "EMP-1010",
      name: "Ananya Iyer",
      email: "ananya.iyer@staffpulse.io",
      phone: "+1 555-0149",
      department: "Engineering",
      role: "QA Automation Engineer",
      salary: 88000,
      joinDate: "2024-05-06",
      status: "Active",
      location: "San Francisco, CA (Hybrid)",
    },
  ];

  // State
  let employees = [];
  let currentView = "dashboard";
  let currentPage = 1;
  let pendingDeleteId = null;
  let currentViewedId = null;

  // Bootstrap Modal instances
  const empModalEl = document.getElementById("employeeModal");
  const empModal = new bootstrap.Modal(empModalEl);
  const viewModal = new bootstrap.Modal(document.getElementById("viewEmployeeModal"));
  const deleteModal = new bootstrap.Modal(document.getElementById("deleteModal"));

  // Utility helpers
  const formatCurrency = (num) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num || 0);

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const getInitials = (name) => {
    const parts = (name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "??";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const getDeptColor = (dept) => DEPT_COLORS[dept] || "#4f46e5";

  const statusBadgeHtml = (status) => {
    const meta = STATUS_META[status] || STATUS_META.Inactive;
    return `<span class="status-badge ${meta.cls}"><i class="bi ${meta.icon} me-1"></i>${escapeHtml(status)}</span>`;
  };

  const showToast = (message, type = "success") => {
    const container = document.getElementById("toastContainer");
    const icons = { success: "bi-check-circle-fill", danger: "bi-exclamation-triangle-fill", info: "bi-info-circle-fill" };
    const el = document.createElement("div");
    el.className = `toast align-items-center text-bg-${type} border-0 shadow`;
    el.setAttribute("role", "alert");
    el.innerHTML = `
      <div class="d-flex">
        <div class="toast-body d-flex align-items-center gap-2">
          <i class="bi ${icons[type] || icons.info}"></i>
          <span>${escapeHtml(message)}</span>
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>`;
    container.appendChild(el);
    const toast = new bootstrap.Toast(el, { delay: 3200 });
    toast.show();
    el.addEventListener("hidden.bs.toast", () => el.remove());
  };

  // Persistence
  const loadEmployees = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          employees = parsed;
          return;
        }
      }
    } catch {
      // Fall back to seed data
    }
    employees = structuredClone(SEED_EMPLOYEES);
    saveEmployees();
  };

  const saveEmployees = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
  };

  // Generate next Employee ID
  const generateNextCode = () => {
    let maxNum = 1000;
    employees.forEach((e) => {
      const m = /^EMP-(\d+)$/i.exec(e.code || "");
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return `EMP-${maxNum + 1}`;
  };

  // Populate Department Filter dropdown
  const populateDeptFilter = () => {
    const sel = document.getElementById("deptFilter");
    const prev = sel.value;
    const allDepts = Array.from(new Set([...DEPARTMENTS, ...employees.map((e) => e.department)])).sort();
    sel.innerHTML =
      `<option value="">All Departments</option>` +
      allDepts.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("");
    sel.value = prev;
  };

  // Switch active view
  const switchView = (view) => {
    currentView = view;
    document.querySelectorAll(".app-view").forEach((s) => s.classList.add("d-none"));
    document.getElementById(`view-${view}`)?.classList.remove("d-none");

    document.querySelectorAll("#sideNav .nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });

    const titles = {
      dashboard: ["Dashboard", "Overview of your organization's workforce and departments"],
      employees: ["Employees Directory", "Search, filter, add, edit, and manage employee records"],
      departments: ["Departments", "Headcount and payroll distribution across departments"],
      attendance: ["Status Overview", "Employees grouped by current employment status"],
    };
    const [title, subtitle] = titles[view] || titles.dashboard;
    document.getElementById("pageTitle").textContent = title;
    document.getElementById("pageSubtitle").textContent = subtitle;

    // Close mobile sidebar if open
    const offcanvasEl = document.getElementById("sidebarMenu");
    const instance = bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (instance) instance.hide();

    renderAll();
  };

  // Filter & Sort helper
  const getFilteredEmployees = () => {
    const q = document.getElementById("searchInput").value.trim().toLowerCase();
    const dept = document.getElementById("deptFilter").value;
    const status = document.getElementById("statusFilter").value;
    const sort = document.getElementById("sortSelect").value;

    const filtered = employees.filter((e) => {
      const matchQ =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.code.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q);
      const matchDept = !dept || e.department === dept;
      const matchStatus = !status || e.status === status;
      return matchQ && matchDept && matchStatus;
    });

    filtered.sort((a, b) => {
      switch (sort) {
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        case "salary_high":
          return b.salary - a.salary;
        case "salary_low":
          return a.salary - b.salary;
        case "newest":
        default:
          return (b.joinDate || "").localeCompare(a.joinDate || "");
      }
    });

    return filtered;
  };

  // Render Dashboard
  const renderDashboard = () => {
    const total = employees.length;
    const active = employees.filter((e) => e.status === "Active").length;
    const onLeave = employees.filter((e) => e.status === "On Leave").length;
    const payroll = employees.reduce((sum, e) => sum + Number(e.salary || 0), 0);
    const avgSalary = total ? Math.round(payroll / total) : 0;

    document.getElementById("navEmpCount").textContent = total;
    document.getElementById("statTotal").textContent = total;
    document.getElementById("statActive").textContent = active;
    document.getElementById("statActivePct").textContent = `${total ? Math.round((active / total) * 100) : 0}% of workforce`;
    document.getElementById("statLeave").textContent = onLeave;
    document.getElementById("statAvgSalary").textContent = formatCurrency(avgSalary);
    document.getElementById("statPayroll").textContent = `Total payroll: ${formatCurrency(payroll)}`;

    // Department breakdown
    const counts = {};
    employees.forEach((e) => {
      counts[e.department] = (counts[e.department] || 0) + 1;
    });
    const sortedDepts = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    document.getElementById("statDeptCount").textContent = `${sortedDepts.length} depts`;

    const breakdownEl = document.getElementById("deptBreakdownList");
    if (!sortedDepts.length) {
      breakdownEl.innerHTML = `<p class="text-body-secondary small mb-0">No department data yet.</p>`;
    } else {
      breakdownEl.innerHTML = sortedDepts
        .map(([dept, count]) => {
          const pct = Math.round((count / total) * 100);
          const color = getDeptColor(dept);
          return `
            <div class="mb-3">
              <div class="d-flex justify-content-between small mb-1">
                <span class="fw-medium">${escapeHtml(dept)}</span>
                <span class="text-body-secondary">${count} (${pct}%)</span>
              </div>
              <div class="progress bg-body-secondary">
                <div class="progress-bar" role="progressbar" style="width:${pct}%; background-color:${color}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"></div>
              </div>
            </div>`;
        })
        .join("");
    }

    // Recent Employees
    const recent = [...employees].sort((a, b) => (b.joinDate || "").localeCompare(a.joinDate || "")).slice(0, 5);
    const recentBody = document.getElementById("recentEmployeesBody");
    if (!recent.length) {
      recentBody.innerHTML = `<tr><td colspan="4" class="text-center text-body-secondary py-4">No employees added yet.</td></tr>`;
    } else {
      recentBody.innerHTML = recent
        .map(
          (e) => `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-2">
                <div class="emp-avatar" style="background:${getDeptColor(e.department)}">${escapeHtml(getInitials(e.name))}</div>
                <div>
                  <div class="fw-semibold">${escapeHtml(e.name)}</div>
                  <small class="text-body-secondary">${escapeHtml(e.role)}</small>
                </div>
              </div>
            </td>
            <td><span class="badge bg-body-secondary text-body fw-normal">${escapeHtml(e.department)}</span></td>
            <td>${statusBadgeHtml(e.status)}</td>
            <td class="text-end fw-semibold">${formatCurrency(e.salary)}</td>
          </tr>`
        )
        .join("");
    }
  };

  // Render Employees Table
  const renderEmployeesTable = () => {
    const filtered = getFilteredEmployees();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    const tbody = document.getElementById("employeesTableBody");
    const emptyState = document.getElementById("emptyState");
    const tableEl = document.getElementById("employeesTable");

    if (!total) {
      tableEl.classList.add("d-none");
      emptyState.classList.remove("d-none");
      tbody.innerHTML = "";
      document.getElementById("paginationInfo").textContent = "Showing 0 employees";
      document.getElementById("paginationControls").innerHTML = "";
      return;
    }

    tableEl.classList.remove("d-none");
    emptyState.classList.add("d-none");

    tbody.innerHTML = pageItems
      .map(
        (e) => `
        <tr>
          <td class="ps-3">
            <div class="d-flex align-items-center gap-2">
              <div class="emp-avatar" style="background:${getDeptColor(e.department)}">${escapeHtml(getInitials(e.name))}</div>
              <div>
                <div class="fw-semibold">${escapeHtml(e.name)}</div>
                <small class="text-body-secondary">${escapeHtml(e.email)}</small>
              </div>
            </div>
          </td>
          <td><span class="font-monospace small fw-medium">${escapeHtml(e.code)}</span></td>
          <td><span class="badge bg-body-secondary text-body fw-medium">${escapeHtml(e.department)}</span></td>
          <td>${escapeHtml(e.role)}</td>
          <td class="small text-body-secondary">${escapeHtml(e.joinDate)}</td>
          <td class="fw-semibold">${formatCurrency(e.salary)}</td>
          <td>${statusBadgeHtml(e.status)}</td>
          <td class="text-end pe-3 text-nowrap">
            <button class="btn btn-outline-secondary btn-sm action-btn me-1" data-action="view" data-id="${escapeHtml(e.id)}" title="View Details">
              <i class="bi bi-eye"></i>
            </button>
            <button class="btn btn-outline-primary btn-sm action-btn me-1" data-action="edit" data-id="${escapeHtml(e.id)}" title="Edit Employee">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-outline-danger btn-sm action-btn" data-action="delete" data-id="${escapeHtml(e.id)}" title="Delete Employee">
              <i class="bi bi-trash3"></i>
            </button>
          </td>
        </tr>`
      )
      .join("");

    document.getElementById("paginationInfo").textContent = `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, total)} of ${total} employee${total === 1 ? "" : "s"}`;

    // Pagination buttons
    const controls = document.getElementById("paginationControls");
    let pagesHtml = `
      <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
        <button class="page-link" data-page="${currentPage - 1}" aria-label="Previous">&laquo;</button>
      </li>`;
    for (let p = 1; p <= totalPages; p++) {
      pagesHtml += `
        <li class="page-item ${p === currentPage ? "active" : ""}">
          <button class="page-link" data-page="${p}">${p}</button>
        </li>`;
    }
    pagesHtml += `
      <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
        <button class="page-link" data-page="${currentPage + 1}" aria-label="Next">&raquo;</button>
      </li>`;
    controls.innerHTML = pagesHtml;
  };

  // Render Departments View
  const renderDepartments = () => {
    const grid = document.getElementById("departmentsGrid");
    const grouped = {};
    DEPARTMENTS.forEach((d) => (grouped[d] = []));
    employees.forEach((e) => {
      if (!grouped[e.department]) grouped[e.department] = [];
      grouped[e.department].push(e);
    });

    grid.innerHTML = Object.entries(grouped)
      .map(([dept, list]) => {
        const payroll = list.reduce((s, e) => s + Number(e.salary || 0), 0);
        const activeCount = list.filter((e) => e.status === "Active").length;
        const color = getDeptColor(dept);
        return `
          <div class="col-12 col-md-6 col-xl-4">
            <div class="card border-0 shadow-sm h-100 dept-card" data-filter-dept="${escapeHtml(dept)}">
              <div class="card-body">
                <div class="d-flex align-items-center justify-content-between mb-3">
                  <div class="stat-icon text-white" style="background:${color}">
                    <i class="bi bi-building"></i>
                  </div>
                  <span class="badge bg-body-secondary text-body rounded-pill">${list.length} staff</span>
                </div>
                <h5 class="fw-bold mb-1">${escapeHtml(dept)}</h5>
                <p class="small text-body-secondary mb-3">${activeCount} active &bull; Payroll ${formatCurrency(payroll)}</p>
                <div class="d-flex align-items-center justify-content-between pt-2 border-top small">
                  <span class="text-body-secondary">Avg Salary: <strong>${formatCurrency(list.length ? payroll / list.length : 0)}</strong></span>
                  <span class="text-primary fw-medium">View team <i class="bi bi-arrow-right"></i></span>
                </div>
              </div>
            </div>
          </div>`;
      })
      .join("");
  };

  // Render Status Overview View
  const renderStatusBoard = () => {
    const board = document.getElementById("statusBoard");
    const statuses = ["Active", "On Leave", "Probation", "Inactive"];
    board.innerHTML = statuses
      .map((status) => {
        const list = employees.filter((e) => e.status === status);
        const meta = STATUS_META[status];
        const itemsHtml = list.length
          ? list
              .map(
                (e) => `
              <div class="d-flex align-items-center gap-2 py-2 border-bottom">
                <div class="emp-avatar" style="width:32px;height:32px;font-size:0.72rem;background:${getDeptColor(e.department)}">${escapeHtml(getInitials(e.name))}</div>
                <div class="min-w-0 flex-grow-1">
                  <div class="fw-semibold small text-truncate">${escapeHtml(e.name)}</div>
                  <div class="text-body-secondary text-truncate" style="font-size:0.72rem;">${escapeHtml(e.role)} &bull; ${escapeHtml(e.department)}</div>
                </div>
              </div>`
              )
              .join("")
          : `<p class="small text-body-secondary mb-0 py-3 text-center">No employees in this status.</p>`;

        return `
          <div class="col-12 col-md-6 col-xl-3">
            <div class="card border-0 shadow-sm h-100">
              <div class="card-header bg-transparent border-bottom d-flex align-items-center justify-content-between py-3">
                <span class="fw-semibold text-${meta.color}"><i class="bi ${meta.icon} me-1"></i>${status}</span>
                <span class="badge bg-${meta.color}-subtle text-${meta.color} rounded-pill">${list.length}</span>
              </div>
              <div class="card-body py-2">${itemsHtml}</div>
            </div>
          </div>`;
      })
      .join("");
  };

  const renderAll = () => {
    populateDeptFilter();
    renderDashboard();
    renderEmployeesTable();
    renderDepartments();
    renderStatusBoard();
  };

  // Modal handlers
  const openAddModal = () => {
    const form = document.getElementById("employeeForm");
    form.reset();
    form.classList.remove("was-validated");
    document.getElementById("empEditId").value = "";
    document.getElementById("empCode").value = generateNextCode();
    document.getElementById("empJoinDate").value = new Date().toISOString().split("T")[0];
    document.getElementById("employeeModalLabel").textContent = "Add New Employee";
    document.getElementById("modalIcon").className = "bi bi-person-plus-fill";
    document.getElementById("saveEmployeeBtn").innerHTML = `<i class="bi bi-check2-circle me-1"></i>Add Employee`;
    empModal.show();
  };

  const openEditModal = (id) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    const form = document.getElementById("employeeForm");
    form.classList.remove("was-validated");
    document.getElementById("empEditId").value = emp.id;
    document.getElementById("empCode").value = emp.code;
    document.getElementById("empName").value = emp.name;
    document.getElementById("empEmail").value = emp.email;
    document.getElementById("empPhone").value = emp.phone;
    document.getElementById("empDept").value = emp.department;
    document.getElementById("empRole").value = emp.role;
    document.getElementById("empSalary").value = emp.salary;
    document.getElementById("empJoinDate").value = emp.joinDate;
    document.getElementById("empStatus").value = emp.status;
    document.getElementById("empLocation").value = emp.location || "";
    document.getElementById("employeeModalLabel").textContent = "Edit Employee";
    document.getElementById("modalIcon").className = "bi bi-pencil-square";
    document.getElementById("saveEmployeeBtn").innerHTML = `<i class="bi bi-check2-circle me-1"></i>Save Changes`;
    empModal.show();
  };

  const openViewModal = (id) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    currentViewedId = id;
    document.getElementById("viewAvatar").textContent = getInitials(emp.name);
    document.getElementById("viewName").textContent = emp.name;
    document.getElementById("viewRole").textContent = emp.role;
    document.getElementById("viewCode").textContent = emp.code;
    document.getElementById("viewDept").textContent = emp.department;
    document.getElementById("viewEmail").textContent = emp.email;
    document.getElementById("viewPhone").textContent = emp.phone;
    document.getElementById("viewSalary").textContent = `${formatCurrency(emp.salary)} / yr`;
    document.getElementById("viewJoinDate").textContent = emp.joinDate;
    document.getElementById("viewLocation").textContent = emp.location || "Not specified";
    const badge = document.getElementById("viewStatusBadge");
    badge.className = `badge mt-2 bg-light text-dark`;
    badge.textContent = emp.status;
    viewModal.show();
  };

  const openDeleteModal = (id) => {
    const emp = employees.find((e) => e.id === id);
    if (!emp) return;
    pendingDeleteId = id;
    document.getElementById("deleteTargetName").textContent = emp.name;
    deleteModal.show();
  };

  // Export CSV
  const exportToCsv = () => {
    const rows = getFilteredEmployees();
    if (!rows.length) {
      showToast("No employee records to export.", "info");
      return;
    }
    const headers = ["Employee ID", "Full Name", "Email", "Phone", "Department", "Role", "Salary", "Join Date", "Status", "Location"];
    const csvLines = [
      headers.join(","),
      ...rows.map((e) =>
        [e.code, e.name, e.email, e.phone, e.department, e.role, e.salary, e.joinDate, e.status, e.location || ""]
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `employees_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} employee record(s) to CSV.`, "success");
  };

  // Theme management
  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    document.getElementById("themeIcon").className = theme === "dark" ? "bi bi-sun-fill" : "bi bi-moon-stars";
    localStorage.setItem(THEME_KEY, theme);
  };

  // Event listeners
  document.querySelectorAll("#sideNav .nav-link").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("[data-jump-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jumpView));
  });

  document.getElementById("openAddModalBtn").addEventListener("click", openAddModal);
  document.getElementById("emptyAddBtn").addEventListener("click", openAddModal);

  // Employee Form Submit (Create / Update)
  document.getElementById("employeeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const codeInput = document.getElementById("empCode");
    const editId = document.getElementById("empEditId").value;

    // Duplicate Employee ID check
    const duplicate = employees.some(
      (emp) => emp.code.toLowerCase() === codeInput.value.trim().toLowerCase() && emp.id !== editId
    );
    if (duplicate) {
      codeInput.setCustomValidity("Duplicate Employee ID");
    } else {
      codeInput.setCustomValidity("");
    }

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    const payload = {
      code: codeInput.value.trim().toUpperCase(),
      name: document.getElementById("empName").value.trim(),
      email: document.getElementById("empEmail").value.trim(),
      phone: document.getElementById("empPhone").value.trim(),
      department: document.getElementById("empDept").value,
      role: document.getElementById("empRole").value.trim(),
      salary: Number(document.getElementById("empSalary").value),
      joinDate: document.getElementById("empJoinDate").value,
      status: document.getElementById("empStatus").value,
      location: document.getElementById("empLocation").value.trim(),
    };

    if (editId) {
      const idx = employees.findIndex((emp) => emp.id === editId);
      if (idx !== -1) {
        employees[idx] = { ...employees[idx], ...payload };
        showToast(`Updated ${payload.name}'s profile.`, "success");
      }
    } else {
      employees.unshift({ id: `emp_${Date.now()}`, ...payload });
      showToast(`Added ${payload.name} to the team.`, "success");
      currentPage = 1;
    }

    saveEmployees();
    empModal.hide();
    renderAll();
  });

  // Table Row Actions (delegation)
  document.getElementById("employeesTableBody").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "view") openViewModal(id);
    if (action === "edit") openEditModal(id);
    if (action === "delete") openDeleteModal(id);
  });

  // Edit directly from View modal
  document.getElementById("viewEditBtn").addEventListener("click", () => {
    viewModal.hide();
    if (currentViewedId) openEditModal(currentViewedId);
  });

  // Confirm delete
  document.getElementById("confirmDeleteBtn").addEventListener("click", () => {
    if (!pendingDeleteId) return;
    const target = employees.find((e) => e.id === pendingDeleteId);
    employees = employees.filter((e) => e.id !== pendingDeleteId);
    pendingDeleteId = null;
    saveEmployees();
    deleteModal.hide();
    renderAll();
    showToast(`Removed ${target ? target.name : "employee"}.`, "danger");
  });

  // Pagination click
  document.getElementById("paginationControls").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-page]");
    if (!btn) return;
    const page = Number(btn.dataset.page);
    if (page >= 1) {
      currentPage = page;
      renderEmployeesTable();
    }
  });

  // Department card click -> jump to employees filtered by that department
  document.getElementById("departmentsGrid").addEventListener("click", (e) => {
    const card = e.target.closest("[data-filter-dept]");
    if (!card) return;
    document.getElementById("deptFilter").value = card.dataset.filterDept;
    currentPage = 1;
    switchView("employees");
  });

  // Search / Filter / Sort listeners
  ["searchInput", "deptFilter", "statusFilter", "sortSelect"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("input", () => {
      currentPage = 1;
      renderEmployeesTable();
    });
    el.addEventListener("change", () => {
      currentPage = 1;
      renderEmployeesTable();
    });
  });

  // Global top search bar
  document.getElementById("globalSearch").addEventListener("input", (e) => {
    document.getElementById("searchInput").value = e.target.value;
    currentPage = 1;
    if (currentView !== "employees" && e.target.value.trim()) {
      switchView("employees");
    } else {
      renderEmployeesTable();
    }
  });

  // Clear filters
  document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    document.getElementById("searchInput").value = "";
    document.getElementById("globalSearch").value = "";
    document.getElementById("deptFilter").value = "";
    document.getElementById("statusFilter").value = "";
    document.getElementById("sortSelect").value = "newest";
    currentPage = 1;
    renderEmployeesTable();
  });

  // Reset demo data
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    employees = structuredClone(SEED_EMPLOYEES);
    saveEmployees();
    currentPage = 1;
    renderAll();
    showToast("Sample employee data restored.", "info");
  });

  // Export CSV
  document.getElementById("exportCsvBtn").addEventListener("click", exportToCsv);

  // Theme toggle
  document.getElementById("themeToggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  // Clear custom validity when typing code
  document.getElementById("empCode").addEventListener("input", (e) => {
    e.target.setCustomValidity("");
  });

  // Init
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
  loadEmployees();
  renderAll();
})();

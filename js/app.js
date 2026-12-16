(() => {
  const SF_SVGS = {
    "calendar.day.timeline.right": `
      <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="4"/><path d="M8 2v4M16 2v4M3 9h18M8 13h6M8 17h4"/></svg>
    `,
    "person.crop.circle": `
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.5" r="3"/><path d="M6.5 19.2c1.4-2.1 3.3-3.2 5.5-3.2s4.1 1.1 5.5 3.2"/></svg>
    `,
    "gearshape": `
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
    `,
    "chevron.left": `<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>`,
    "chevron.right": `<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`,
    "mappin.and.ellipse": `<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>`,
    "person.fill": `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" style="fill:currentColor;stroke:none;"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" style="fill:currentColor;stroke:none;"/></svg>`,
    "person.2": `<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="3.2"/><path d="M3 19c0-2.8 2.7-4.8 6-4.8s6 2 6 4.8"/><circle cx="17" cy="10" r="2.5"/><path d="M17 14.5c2.2 0 4 1.4 4 3.5"/></svg>`,
    "person.crop.square": `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="10" r="2.8"/><path d="M7.5 18.5c1.1-1.9 2.7-2.8 4.5-2.8s3.4.9 4.5 2.8"/></svg>`,
    "cup.and.saucer": `<svg viewBox="0 0 24 24"><path d="M5 8h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8z"/><path d="M16 9h2.5a2.5 2.5 0 0 1 0 5H16"/><path d="M4 20h15"/></svg>`,
    "clock.arrow.circlepath": `<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>`,
    "number": `<svg viewBox="0 0 24 24"><path d="M10 4L7 20M17 4l-3 20M4 9h16M3 15h16"/></svg>`,
    "moon.zzz": `<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>`,
    "slider.horizontal.3": `<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" style="fill:#000;"/><circle cx="15" cy="12" r="2" style="fill:#000;"/><circle cx="10" cy="18" r="2" style="fill:#000;"/></svg>`,
    "arrow.up.right.square": `<svg viewBox="0 0 24 24"><path d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/><path d="M14 4h6v6"/><path d="M10 14L20 4"/></svg>`,
    "pencil": `<svg viewBox="0 0 24 24"><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`,
    "at": `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1"/></svg>`,
    "building.columns": `<svg viewBox="0 0 24 24"><path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/></svg>`,
  };

  const appEl = document.getElementById("app");
  const container = document.getElementById("screen-container");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  const todayIdx = Math.min(Math.max((new Date().getDay() + 6) % 7, 0), 5);

  const state = {
    activeTab: "schedule",
    weekOffset: 0,
    selectedDay: todayIdx,
    tenant: null,
    tenants: [],
    tenantName: "Uni Box",
    user: null,
    settings: { ...UniBoxAPI.defaultSettings },
    scheduleData: null,
    loadingSchedule: true,
    authError: "",
    faculties: [],
    groups: [],
    teachers: [],
    draftMode: "student",
    editingProfile: false,
    workModeEditorOpen: true,
  };

  function hydrateIcons(root = document) {
    root.querySelectorAll(".sf-icon[data-sf]").forEach((el) => {
      const name = el.getAttribute("data-sf");
      if (SF_SVGS[name] && !el.dataset.hydrated) {
        el.innerHTML = SF_SVGS[name];
        el.dataset.hydrated = "1";
      }
    });
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 1800);
  }

  function syncDockAndBackground() {
    appEl?.classList.toggle("has-dots", state.activeTab === "schedule");
    document.querySelectorAll(".ios-dock-btn[data-tab]").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-tab") === state.activeTab);
    });
  }

  async function loadCatalogForCurrentMode() {
    if (state.authError) return;
    const mode = state.draftMode || (state.settings.work_mode === "teacher" ? "teacher" : "student");
    try {
      if (mode === "teacher") {
        if (state.teachers.length === 0) {
          state.teachers = await UniBoxAPI.fetchTeachers();
        }
      } else {
        if (state.faculties.length === 0) {
          state.faculties = await UniBoxAPI.fetchFaculties();
        }
        const fac = state.settings.faculty_name || "";
        if (fac) {
          state.groups = await UniBoxAPI.fetchGroups(fac);
        } else {
          state.groups = [];
        }
      }
    } catch (_) {}
  }

  async function refreshSchedule(offset = state.weekOffset) {
    if (state.authError) {
      state.loadingSchedule = false;
      state.scheduleData = null;
      if (state.activeTab === "schedule") renderScreen();
      return;
    }

    state.loadingSchedule = true;
    if (state.activeTab === "schedule") renderScreen();
    try {
      state.scheduleData = await UniBoxAPI.fetchSchedule(offset);
    } catch (err) {
      showToast(`Ошибка загрузки расписания: ${err.message}`);
      state.scheduleData = null;
    } finally {
      state.loadingSchedule = false;
      if (state.activeTab === "schedule") renderScreen();
    }
  }

  function renderAuthErrorScreen() {
    container.innerHTML = `
      <header class="ios-top-bar">
        <div>
          <h1 class="ios-screen-title">Uni Box</h1>
          <p class="ios-screen-sub">Авторизация Telegram</p>
        </div>
      </header>
      <div class="ios-empty-card">
        <div style="font-size:18px;font-weight:700;color:#fff;margin-bottom:6px;">Не удалось войти через Telegram</div>
        <div style="font-size:13px;">${escapeHtml(state.authError || "Проверьте запуск внутри Telegram Mini App")}</div>
        <button class="ios-pill-btn" id="btn-open-native-auth" type="button">Открыть приложение Uni Box</button>
      </div>
    `;
    container.querySelector("#btn-open-native-auth")?.addEventListener("click", () => {
      UniBoxAPI.openNativeApp();
    });
  }

  function renderScreen() {
    syncDockAndBackground();

    if (state.authError && !state.loadingSchedule) {
      renderAuthErrorScreen();
      hydrateIcons(container);
      return;
    }

    if (state.activeTab === "schedule") {
      container.innerHTML = ScheduleView.render(state);
      ScheduleView.bindEvents(container, state, async (patch) => {
        const weekChanged = typeof patch.weekOffset === "number" && patch.weekOffset !== state.weekOffset;
        Object.assign(state, patch);
        if (patch.activeTab === "settings") {
          renderScreen();
          await loadCatalogForCurrentMode();
          renderScreen();
          return;
        }
        if (weekChanged) {
          await refreshSchedule(state.weekOffset);
          return;
        }
        renderScreen();
      });
    } else if (state.activeTab === "profile") {
      container.innerHTML = ProfileView.render(state);
      ProfileView.bindEvents(container, state, {
        onToggleEdit: () => {
          state.editingProfile = !state.editingProfile;
          renderScreen();
        },
        onSaved: (updatedUser) => {
          state.user = { ...state.user, ...updatedUser };
          state.editingProfile = false;
          renderScreen();
        },
        onGoSettings: async () => {
          state.activeTab = "settings";
          renderScreen();
          await loadCatalogForCurrentMode();
          renderScreen();
        },
      }, showToast);
    } else if (state.activeTab === "settings") {
      container.innerHTML = SettingsView.render(state);
      SettingsView.bindEvents(container, state, {
        onToggleEditor: async () => {
          state.workModeEditorOpen = !state.workModeEditorOpen;
          renderScreen();
          if (state.workModeEditorOpen) {
            await loadCatalogForCurrentMode();
            renderScreen();
          }
        },
        onTenantChange: async (slug) => {
          await UniBoxAPI.updateTenant(slug);
          const boot = await UniBoxAPI.fetchBootstrap();
          state.user = boot.user;
          state.tenant = boot.tenant;
          state.tenants = boot.tenants.length ? boot.tenants : state.tenants;
          state.tenantName = boot.tenant?.name || slug;
          state.settings = { ...UniBoxAPI.defaultSettings, ...boot.storage };
          state.draftMode = state.settings.work_mode === "teacher" ? "teacher" : "student";
          state.workModeEditorOpen = !(state.settings.group_name || state.settings.teacher);
          state.faculties = [];
          state.groups = [];
          state.teachers = [];
          await loadCatalogForCurrentMode();
          await refreshSchedule(state.weekOffset);
          renderScreen();
        },
        onModeDraftChange: async (mode) => {
          state.draftMode = mode;
          await loadCatalogForCurrentMode();
          renderScreen();
        },
        onFacultyChange: async (facultyName) => {
          state.settings.faculty_name = facultyName;
          state.settings.group_name = "";
          state.groups = facultyName ? await UniBoxAPI.fetchGroups(facultyName) : [];
          renderScreen();
        },
        onApplyWorkMode: async (primaryPayload) => {
          await UniBoxAPI.updateWorkMode(primaryPayload);
          state.settings = {
            ...state.settings,
            work_mode: primaryPayload.mode,
            faculty_name: primaryPayload.faculty || "",
            group_name: primaryPayload.group || "",
            teacher: primaryPayload.teacher || "",
          };
          state.workModeEditorOpen = false;
          state.weekOffset = 0;
          await refreshSchedule(0);
        },
        onDisplayToggle: (key, val) => {
          state.settings[key] = val;
        },
      }, showToast);
    }

    hydrateIcons(container);
  }

  function bindDock() {
    document.querySelectorAll(".ios-dock-btn[data-tab]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const tab = btn.getAttribute("data-tab");
        if (!tab || tab === state.activeTab) return;
        state.activeTab = tab;
        renderScreen();
        if (tab === "settings") {
          await loadCatalogForCurrentMode();
          renderScreen();
        }
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  async function boot() {
    UniBoxAPI.initTelegram();
    hydrateIcons(document);
    bindDock();
    renderScreen();

    try {
      const bootData = await UniBoxAPI.fetchBootstrap();
      state.authError = "";
      state.user = bootData.user;
      state.tenant = bootData.tenant;
      state.tenants = bootData.tenants;
      state.tenantName = bootData.tenant?.name || "Uni Box";
      state.settings = { ...UniBoxAPI.defaultSettings, ...bootData.storage };
      state.draftMode = state.settings.work_mode === "teacher" ? "teacher" : "student";
      state.workModeEditorOpen = !(state.settings.group_name || state.settings.teacher);
    } catch (err) {
      state.authError = err?.message || "Ошибка авторизации";
      state.loadingSchedule = false;
      renderScreen();
      return;
    }

    await refreshSchedule(0);
  }

  boot();
})();
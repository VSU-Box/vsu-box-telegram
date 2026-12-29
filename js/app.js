(() => {
  // Временно отключаем расписание в мини-приложении; вернуть в 1 строку.
  const SHOW_SCHEDULE = false;

  const SF_SVGS = {
    "calendar.day.timeline.right": `
      <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="4"/><path d="M8 2v4M16 2v4M3 9h18M8 13h6M8 17h4"/></svg>
    `,
    "star.fill": `
      <svg viewBox="0 0 24 24"><path d="M12 2.8l2.82 5.71 6.3.92-4.56 4.44 1.08 6.27L12 17.18 6.36 20.14l1.08-6.27L2.88 9.43l6.3-.92L12 2.8z" style="fill:currentColor;stroke:none;"/></svg>
    `,
    "checkmark.circle.fill": `
      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" style="fill:currentColor;stroke:none;"/><path d="M8 12.4l2.7 2.7L16.3 9.5" style="stroke:#000;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-linejoin:round;"/></svg>
    `,
    "rectangle.portrait.and.arrow.right": `
      <svg viewBox="0 0 24 24"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 16l4-4-4-4"/><path d="M19 12H9"/></svg>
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
  let sessionEpoch = 0;

  const todayIdx = Math.min(Math.max((new Date().getDay() + 6) % 7, 0), 5);

  const state = {
    showSchedule: SHOW_SCHEDULE,
    booting: true,
    authenticated: false,
    activeTab: SHOW_SCHEDULE ? "schedule" : "premium",
    weekOffset: 0,
    selectedDay: todayIdx,
    tenant: null,
    tenants: [],
    publicTenants: [],
    tenantName: "Uni Box",
    user: null,
    features: {},
    premiumFeatures: [],
    settings: { ...UniBoxAPI.defaultSettings },
    scheduleData: null,
    loadingSchedule: SHOW_SCHEDULE,
    authLoading: false,
    authNotice: "",
    authDraftUsername: "",
    handoffMode: null,
    billingPlans: [],
    loadingPlans: false,
    plansError: "",
    selectedPlanId: "premium_month",
    paying: false,
    pollingEntitlement: false,
    paymentMessage: "",
    paymentMessageType: "",
    promoDraft: "",
    redeemingPromo: false,
    promoMessage: "",
    promoMessageType: "",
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
    }, 2200);
  }

  function syncDockAndBackground() {
    appEl?.classList.toggle("is-auth-mode", !state.authenticated || state.booting);
    appEl?.classList.toggle("has-dots", state.authenticated && state.showSchedule && state.activeTab === "schedule");

    document.querySelectorAll(".ios-dock-btn[data-tab]").forEach((btn) => {
      const tab = btn.getAttribute("data-tab");
      if (tab === "schedule") {
        btn.classList.toggle("is-hidden", !state.showSchedule);
      }
      btn.classList.toggle("is-active", tab === state.activeTab);
    });
  }

  function applyBootstrapData(bootData) {
    state.user = bootData.user;
    state.tenant = bootData.tenant;
    state.tenants = bootData.tenants;
    state.features = bootData.features || {};
    state.premiumFeatures = bootData.premiumFeatures || [];
    state.tenantName = bootData.tenant?.name || "Uni Box";
    state.settings = { ...UniBoxAPI.defaultSettings, ...bootData.storage };
    state.draftMode = state.settings.work_mode === "teacher" ? "teacher" : "student";
    state.workModeEditorOpen = !(state.settings.group_name || state.settings.teacher);
    state.authenticated = true;
  }

  async function loadCatalogForCurrentMode() {
    if (!state.authenticated || !state.showSchedule) return;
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
    if (!state.authenticated || !state.showSchedule) {
      state.loadingSchedule = false;
      state.scheduleData = null;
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

  async function loadBillingPlans() {
    if (!state.authenticated) return;
    state.loadingPlans = true;
    state.plansError = "";
    if (state.activeTab === "premium") renderScreen();
    try {
      const plans = await UniBoxAPI.fetchBillingPlans();
      state.billingPlans = plans;
      if (plans.length > 0 && !plans.some((p) => p.id === state.selectedPlanId)) {
        state.selectedPlanId = plans[0].id;
      }
    } catch (err) {
      state.billingPlans = [];
      state.plansError = err?.message || "Не удалось загрузить тарифы";
    } finally {
      state.loadingPlans = false;
      if (state.activeTab === "premium") renderScreen();
    }
  }

  async function pollEntitlementAfterPayment(previousExpiresAt, epoch) {
    state.pollingEntitlement = true;
    state.paymentMessage = "Оплата получена. Активируем подписку...";
    state.paymentMessageType = "success";
    renderScreen();

    for (let i = 0; i < 6; i += 1) {
      await new Promise((r) => setTimeout(r, 1500));
      if (epoch !== sessionEpoch || !state.authenticated) return;
      try {
        const bootData = await UniBoxAPI.fetchBootstrap();
        if (epoch !== sessionEpoch || !state.authenticated) return;
        applyBootstrapData(bootData);
        const nextExp = Number(bootData.user?.premium_expires_at || 0);
        if (bootData.user?.is_premium && (!previousExpiresAt || nextExp > Number(previousExpiresAt))) {
          state.pollingEntitlement = false;
          state.paymentMessage = "Подписка Uni Box Premium активирована.";
          state.paymentMessageType = "success";
          showToast("Premium активирован");
          renderScreen();
          return;
        }
      } catch (_) {}
    }

    if (epoch !== sessionEpoch || !state.authenticated) return;
    state.pollingEntitlement = false;
    state.paymentMessage = "Оплата прошла. Если статус не обновился, откройте экран через пару секунд.";
    state.paymentMessageType = "success";
    renderScreen();
  }

  async function handlePayWithStars() {
    if (state.paying || state.pollingEntitlement) return;
    const planId = state.selectedPlanId || state.billingPlans[0]?.id;
    if (!planId) return;

    const epoch = sessionEpoch;
    state.paying = true;
    state.paymentMessage = "";
    renderScreen();

    try {
      const res = await UniBoxAPI.createTelegramStarsInvoice(planId);
      if (epoch !== sessionEpoch || !state.authenticated) return;
      const invoiceUrl = res?.invoice_url;
      if (!invoiceUrl) {
        throw new Error("Сервер не вернул ссылку на оплату");
      }

      const prevExpires = state.user?.premium_expires_at || null;
      const status = await UniBoxAPI.openTelegramInvoice(invoiceUrl);
      if (epoch !== sessionEpoch || !state.authenticated) return;
      state.paying = false;

      if (status === "paid") {
        await pollEntitlementAfterPayment(prevExpires, epoch);
      } else if (status === "cancelled") {
        showToast("Оплата отменена");
        renderScreen();
      } else if (status === "unsupported") {
        state.paymentMessage = "Откройте мини-приложение внутри Telegram для оплаты Stars.";
        state.paymentMessageType = "error";
        renderScreen();
      } else if (status === "pending") {
        state.paymentMessage = "Платёж обрабатывается Telegram. Проверьте статус позже.";
        state.paymentMessageType = "success";
        renderScreen();
      } else {
        state.paymentMessage = "Не удалось завершить оплату. Попробуйте ещё раз.";
        state.paymentMessageType = "error";
        renderScreen();
      }
    } catch (err) {
      if (epoch !== sessionEpoch || !state.authenticated) return;
      state.paying = false;
      let msg = err?.message || "Ошибка создания счёта";
      if (err?.code === "FEATURE_DISABLED") {
        msg = "Оплата через Telegram Stars сейчас временно отключена.";
      } else if (err?.code === "BILLING_NOT_CONFIGURED") {
        msg = "Оплата Telegram Stars ещё не настроена на сервере.";
      }
      state.paymentMessage = msg;
      state.paymentMessageType = "error";
      renderScreen();
    }
  }

  async function handleRedeemPromo(rawCode) {
    if (state.redeemingPromo) return;
    const code = String(rawCode || state.promoDraft || "").trim().toUpperCase();
    if (code.length < 4) {
      state.promoMessage = "Введите промокод (минимум 4 символа).";
      state.promoMessageType = "error";
      renderScreen();
      return;
    }

    const epoch = sessionEpoch;
    state.promoDraft = code;
    state.redeemingPromo = true;
    state.promoMessage = "";
    renderScreen();

    try {
      const res = await UniBoxAPI.redeemPromoCode(code);
      if (epoch !== sessionEpoch || !state.authenticated) return;
      state.redeemingPromo = false;
      state.promoDraft = "";
      const days = Number(res?.granted_days || 0);
      if (res?.banked) {
        state.promoMessage = `Код активирован: +${days} дн. сохранены в запасе и запустятся после окончания подписки в сторе.`;
      } else {
        state.promoMessage = `Код активирован: +${days} дн. к подписке Uni Box Premium.`;
      }
      state.promoMessageType = "success";
      showToast("Промокод активирован");

      try {
        const bootData = await UniBoxAPI.fetchBootstrap();
        if (epoch === sessionEpoch && state.authenticated) {
          applyBootstrapData(bootData);
        }
      } catch (_) {}
      renderScreen();
    } catch (err) {
      if (epoch !== sessionEpoch || !state.authenticated) return;
      state.redeemingPromo = false;
      const codeErr = err?.code || "";
      let msg = err?.message || "Не удалось активировать промокод";
      if (codeErr === "PROMO_CHANNEL_FORBIDDEN") {
        msg = "Активация промокодов недоступна в этом канале.";
      } else if (codeErr === "PROMO_ALREADY_REDEEMED") {
        msg = "Вы уже активировали этот промокод.";
      } else if (codeErr === "PROMO_EXHAUSTED") {
        msg = "Лимит активаций этого промокода исчерпан.";
      }
      state.promoMessage = msg;
      state.promoMessageType = "error";
      renderScreen();
    }
  }

  async function handleAuthenticated() {
    const epoch = ++sessionEpoch;
    state.authLoading = true;
    state.authNotice = "";
    renderScreen();
    try {
      const bootData = await UniBoxAPI.fetchBootstrap();
      if (epoch !== sessionEpoch) return;
      applyBootstrapData(bootData);
      state.activeTab = state.showSchedule ? "schedule" : "premium";
      state.paymentMessage = "";
      state.paymentMessageType = "";
      state.authLoading = false;
      renderScreen();
      await loadBillingPlans();
      if (epoch !== sessionEpoch) return;
      if (state.showSchedule) {
        await refreshSchedule(0);
      }
    } catch (err) {
      if (epoch !== sessionEpoch) return;
      state.authenticated = false;
      state.authLoading = false;
      state.authNotice = err?.message || "Не удалось загрузить профиль";
      renderScreen();
    }
  }

  async function handleLogout() {
    sessionEpoch += 1;
    await UniBoxAPI.logout();
    state.authenticated = false;
    state.user = null;
    state.tenant = null;
    state.tenants = [];
    state.tenantName = "Uni Box";
    state.features = {};
    state.premiumFeatures = [];
    state.settings = { ...UniBoxAPI.defaultSettings };
    state.scheduleData = null;
    state.loadingSchedule = false;
    state.faculties = [];
    state.groups = [];
    state.teachers = [];
    state.billingPlans = [];
    state.loadingPlans = false;
    state.plansError = "";
    state.selectedPlanId = "premium_month";
    state.paying = false;
    state.pollingEntitlement = false;
    state.paymentMessage = "";
    state.paymentMessageType = "";
    state.promoDraft = "";
    state.redeemingPromo = false;
    state.promoMessage = "";
    state.promoMessageType = "";
    state.editingProfile = false;
    state.workModeEditorOpen = true;
    state.authDraftUsername = "";
    state.authNotice = "";
    renderScreen();
    showToast("Вы вышли из аккаунта");
  }

  function renderScreen() {
    syncDockAndBackground();

    if (state.booting) {
      container.innerHTML = `
        <div class="ios-empty-card" style="margin-top:64px;">
          <div style="font-size:15px;font-weight:600;color:#fff;">Загрузка Uni Box...</div>
        </div>
      `;
      return;
    }

    if (!state.authenticated) {
      container.innerHTML = AuthView.render(state);
      AuthView.bindEvents(container, state, {
        setLoading: (loading, notice) => {
          state.authLoading = loading;
          state.authNotice = notice;
          renderScreen();
        },
        onLoadPublicTenants: async () => {
          state.publicTenants = await UniBoxAPI.fetchPublicTenants();
        },
        onAuthenticated: handleAuthenticated,
      });
      hydrateIcons(container);
      return;
    }

    if (state.activeTab === "premium") {
      container.innerHTML = PremiumView.render(state);
      PremiumView.bindEvents(container, state, {
        onSelectPlan: (planId) => {
          state.selectedPlanId = planId;
          state.paymentMessage = "";
          renderScreen();
        },
        onRetryPlans: () => {
          loadBillingPlans();
        },
        onPay: () => {
          handlePayWithStars();
        },
        onPromoInput: (val) => {
          state.promoDraft = val;
        },
        onRedeemPromo: (val) => {
          handleRedeemPromo(val);
        },
      });
    } else if (state.activeTab === "schedule" && state.showSchedule) {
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
        onGoPremium: async () => {
          state.activeTab = "premium";
          renderScreen();
          if (state.billingPlans.length === 0 && !state.loadingPlans) {
            await loadBillingPlans();
          }
        },
        onGoSettings: async () => {
          state.activeTab = "settings";
          renderScreen();
          await loadCatalogForCurrentMode();
          renderScreen();
        },
        onLogout: handleLogout,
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
          const bootData = await UniBoxAPI.fetchBootstrap();
          applyBootstrapData(bootData);
          state.faculties = [];
          state.groups = [];
          state.teachers = [];
          await loadCatalogForCurrentMode();
          if (state.showSchedule) {
            await refreshSchedule(state.weekOffset);
          }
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
        onGoPremium: async () => {
          state.activeTab = "premium";
          renderScreen();
          if (state.billingPlans.length === 0 && !state.loadingPlans) {
            await loadBillingPlans();
          }
        },
        onLogout: handleLogout,
      }, showToast);
    }

    hydrateIcons(container);
  }

  function bindDock() {
    document.querySelectorAll(".ios-dock-btn[data-tab]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const tab = btn.getAttribute("data-tab");
        if (!tab || tab === state.activeTab) return;
        if (tab === "schedule" && !state.showSchedule) return;
        state.activeTab = tab;
        renderScreen();
        if (tab === "settings") {
          await loadCatalogForCurrentMode();
          renderScreen();
        } else if (tab === "premium" && state.billingPlans.length === 0 && !state.loadingPlans) {
          await loadBillingPlans();
        }
      });
    });
  }

  async function boot() {
    UniBoxAPI.initTelegram();
    hydrateIcons(document);
    bindDock();

    const handoffParams = UniBoxAPI.getHandoffParams();
    if (handoffParams) {
      state.handoffMode = handoffParams;
      state.authenticated = false;
      state.booting = false;
      renderScreen();
      return;
    }

    renderScreen();

    if (UniBoxAPI.hasSession()) {
      try {
        const bootData = await UniBoxAPI.fetchBootstrap();
        applyBootstrapData(bootData);
        state.booting = false;
        renderScreen();
        await loadBillingPlans();
        if (state.showSchedule) {
          await refreshSchedule(0);
        }
        return;
      } catch (err) {
        if (err?.status === 401) {
          UniBoxAPI.clearTokens();
          state.authNotice = "";
        } else {
          state.authNotice = err?.message || "Нет связи с сервером. Повторите попытку.";
        }
      }
    }

    state.authenticated = false;
    state.booting = false;
    renderScreen();
  }

  boot();
})();

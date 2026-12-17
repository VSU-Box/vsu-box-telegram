const UniBoxAPI = (() => {
  const BASE_URL = "https://api.uni-box.by";
  const NATIVE_APP_URL = "https://get.uni-box.by";

  const tg = window.Telegram?.WebApp || null;
  let accessToken = localStorage.getItem("unibox_tma_access_token") || "";
  let refreshToken = localStorage.getItem("unibox_tma_refresh_token") || "";

  const defaultSettings = {
    settings__lesson_num_visible: true,
    settings__teacher_visible: true,
    settings__coffee_break: true,
    settings__change_lesson_visible: true,
    work_mode: "",
    faculty_name: "",
    group_name: "",
    teacher: "",
  };

    function syncTelegramInsets() {
    if (!tg) return;
    const rootStyle = document.documentElement.style;

    const sa = tg.safeAreaInset || {};
    const csa = tg.contentSafeAreaInset || {};

    if (typeof sa.top === "number") rootStyle.setProperty("--tg-safe-area-inset-top", `${sa.top}px`);
    if (typeof sa.bottom === "number") rootStyle.setProperty("--tg-safe-area-inset-bottom", `${sa.bottom}px`);
    if (typeof sa.left === "number") rootStyle.setProperty("--tg-safe-area-inset-left", `${sa.left}px`);
    if (typeof sa.right === "number") rootStyle.setProperty("--tg-safe-area-inset-right", `${sa.right}px`);

    if (typeof csa.top === "number") rootStyle.setProperty("--tg-content-safe-area-inset-top", `${csa.top}px`);
    if (typeof csa.bottom === "number") rootStyle.setProperty("--tg-content-safe-area-inset-bottom", `${csa.bottom}px`);
    if (typeof csa.left === "number") rootStyle.setProperty("--tg-content-safe-area-inset-left", `${csa.left}px`);
    if (typeof csa.right === "number") rootStyle.setProperty("--tg-content-safe-area-inset-right", `${csa.right}px`);
  }

  function requestFullscreenMode() {
    if (!tg) return;
    try {
      if (!tg.isExpanded && typeof tg.expand === "function") {
        tg.expand();
      }
      if (typeof tg.disableVerticalSwipes === "function") {
        tg.disableVerticalSwipes();
      }
      if (!tg.isFullscreen && typeof tg.requestFullscreen === "function") {
        tg.requestFullscreen();
      }
    } catch (_) {}
  }

  function initTelegram() {
    if (!tg) return;
    try {
      tg.ready();
      if (typeof tg.setHeaderColor === "function") {
        tg.setHeaderColor("#000000");
      }
      if (typeof tg.setBackgroundColor === "function") {
        tg.setBackgroundColor("#000000");
      }
    } catch (_) {}

    syncTelegramInsets();
    requestFullscreenMode();

    if (typeof tg.onEvent === "function") {
      tg.onEvent("safeAreaChanged", syncTelegramInsets);
      tg.onEvent("contentSafeAreaChanged", syncTelegramInsets);
      tg.onEvent("viewportChanged", syncTelegramInsets);
      tg.onEvent("fullscreenChanged", () => {
        syncTelegramInsets();
        if (!tg.isFullscreen) {
          requestFullscreenMode();
        }
      });
    }
  }


  function saveTokens(nextAccess, nextRefresh) {
    if (nextAccess) {
      accessToken = nextAccess;
      localStorage.setItem("unibox_tma_access_token", nextAccess);
    }
    if (nextRefresh) {
      refreshToken = nextRefresh;
      localStorage.setItem("unibox_tma_refresh_token", nextRefresh);
    }
  }

  function clearTokens() {
    accessToken = "";
    refreshToken = "";
    localStorage.removeItem("unibox_tma_access_token");
    localStorage.removeItem("unibox_tma_refresh_token");
  }

  async function refreshAccessToken() {
    if (!refreshToken) return false;
    try {
      const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-App-Platform": "tma",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.access_token) {
        saveTokens(data.access_token, data.refresh_token);
        return true;
      }
    } catch (_) {}
    return false;
  }

  async function request(path, options = {}, retryOn401 = true) {
    const headers = {
      "Content-Type": "application/json",
      "X-App-Platform": "tma",
      ...(options.headers || {}),
    };

    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }
    if (tg?.initData) {
      headers["X-Telegram-Init-Data"] = tg.initData;
    }

    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });

    if (res.status === 401 && retryOn401 && refreshToken) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        return request(path, options, false);
      }
    }

    if (!res.ok) {
      let errMsg = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        if (errJson.error) errMsg = errJson.error;
      } catch (_) {}
      throw new Error(errMsg);
    }

    return res.json();
  }

  async function authenticateTelegram() {
    const initData = tg?.initData || "";
    if (!initData) {
      throw new Error("Отсутствуют данные авторизации Telegram (initData)");
    }

    const tgUser = tg?.initDataUnsafe?.user || {};
    const data = await request("/api/auth/telegram", {
      method: "POST",
      body: JSON.stringify({
        init_data: initData,
        first_name: tgUser.first_name || undefined,
        last_name: tgUser.last_name || undefined,
        username: tgUser.username || undefined,
        device_name: "Telegram Mini App",
        device_type: "tma",
      }),
    }, false);

    if (!data.access_token) {
      throw new Error("Сервер не вернул токен доступа");
    }

    saveTokens(data.access_token, data.refresh_token);
    return true;
  }

  function parseBool(val, fallback = true) {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val !== 0;
    if (typeof val === "string") {
      const lower = val.trim().toLowerCase();
      if (lower === "true" || lower === "1") return true;
      if (lower === "false" || lower === "0") return false;
    }
    return fallback;
  }

  function extractStorageSettings(storage = {}) {
    return {
      settings__lesson_num_visible: parseBool(storage.settings__lesson_num_visible ?? storage.lesson_num_visible, true),
      settings__teacher_visible: parseBool(storage.settings__teacher_visible ?? storage.teacher_visible, true),
      settings__coffee_break: parseBool(storage.settings__coffee_break ?? storage.coffee_break, true),
      settings__change_lesson_visible: parseBool(storage.settings__change_lesson_visible ?? storage.change_lesson_visible, true),
      work_mode: storage.work_mode || "",
      faculty_name: storage.faculty_name || "",
      group_name: storage.group_name ? String(storage.group_name) : "",
      teacher: storage.teacher || "",
    };
  }

  async function fetchBootstrap() {
    if (!accessToken) {
      await authenticateTelegram();
    }

    try {
      const data = await request("/api/users/me/bootstrap");
      return {
        user: data.user || {},
        tenant: data.tenant || null,
        tenants: Array.isArray(data.tenants) ? data.tenants : [],
        storage: extractStorageSettings(data.storage || {}),
      };
    } catch (err) {
      clearTokens();
      throw err;
    }
  }

  async function fetchFaculties() {
    const data = await request("/api/schedule/faculties");
    return Array.isArray(data.faculties) ? data.faculties : [];
  }

  async function fetchGroups(facultyName) {
    const data = await request(`/api/schedule/groups?faculty=${encodeURIComponent(facultyName)}`);
    if (Array.isArray(data.groups)) return data.groups;
    if (Array.isArray(data.items)) return data.items;
    return [];
  }

  async function fetchTeachers(search = "") {
    const q = search ? `&search=${encodeURIComponent(search)}` : "";
    const data = await request(`/api/teachers?limit=500&offset=0${q}`);
    if (Array.isArray(data.teachers)) return data.teachers;
    if (Array.isArray(data.items)) return data.items;
    return [];
  }

  async function fetchSchedule(weekOffset = 0) {
    return request(`/api/v2/schedule/me?offset=${encodeURIComponent(weekOffset)}`);
  }

  async function updateTenant(tenantSlug) {
    return request("/api/users/me/tenant", {
      method: "PATCH",
      body: JSON.stringify({ tenantId: tenantSlug }),
    });
  }

  async function updateWorkMode(primaryPayload) {
    return request("/api/users/me/work-mode", {
      method: "PUT",
      body: JSON.stringify({ primary: primaryPayload }),
    });
  }

  async function saveProfile(payload) {
    const data = await request("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return data.user || payload;
  }

  async function saveSetting(key, value) {
    await request("/api/storage/set", {
      method: "POST",
      body: JSON.stringify({ key, value }),
    });
  }

  function openNativeApp() {
    if (tg?.openLink) {
      tg.openLink(NATIVE_APP_URL);
    } else {
      window.open(NATIVE_APP_URL, "_blank", "noopener,noreferrer");
    }
  }

  return {
    initTelegram,
    authenticateTelegram,
    fetchBootstrap,
    fetchFaculties,
    fetchGroups,
    fetchTeachers,
    fetchSchedule,
    updateTenant,
    updateWorkMode,
    saveProfile,
    saveSetting,
    openNativeApp,
    defaultSettings,
  };
})();
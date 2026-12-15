const UniBoxAPI = (() => {
  const BASE_URL = "https://api.uni-box.by";
  const NATIVE_APP_URL = "https://get.uni-box.by";

  const tg = window.Telegram?.WebApp || null;
  let accessToken = localStorage.getItem("unibox_tma_token") || "";

  const defaultSettings = {
    lesson_num_visible: true,
    teacher_visible: true,
    coffee_break: true,
    change_lesson_visible: true,
  };

  function initTelegram() {
    if (!tg) return;
    tg.ready();
    tg.expand();
    tg.setHeaderColor("#000000");
    tg.setBackgroundColor("#000000");
  }

  async function request(path, options = {}) {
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

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return res.json();
  }

  async function authenticateIfNeeded() {
    if (accessToken) return true;
    if (!tg?.initData) return false;

    try {
      const data = await request("/api/auth/telegram", {
        method: "POST",
        body: JSON.stringify({
          init_data: tg.initData,
          device_type: "tma",
          device_name: "Telegram Mini App",
        }),
      });
      if (data.access_token) {
        accessToken = data.access_token;
        localStorage.setItem("unibox_tma_token", accessToken);
        return true;
      }
    } catch (_) {
      // Fallback на локальные/демо данные при отсутствии токена
    }
    return false;
  }

  function getMockBootstrap() {
    const tgUser = tg?.initDataUnsafe?.user;
    return {
      user: {
        firstname: tgUser?.first_name || "Студент",
        lastname: tgUser?.last_name || "",
        username: tgUser?.username || "student",
        bio: "",
        avatarUrl: tgUser?.photo_url || "",
      },
      tenant: {
        name: "ВГУ им. П.М. Машерова",
        slug: "vsu",
      },
      storage: { ...defaultSettings },
    };
  }

  function getMockSchedule(weekOffset = 0) {
    const now = new Date();
    const monday = new Date(now);
    const dayOfWeek = (now.getDay() + 6) % 7;
    monday.setDate(now.getDate() - dayOfWeek + weekOffset * 7);

    const dayNames = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"];
    const days = dayNames.map((label, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const iso = d.toISOString().slice(0, 10);
      const dd = String(d.getDate()).padStart(2, "0");
      const mm = String(d.getMonth() + 1).padStart(2, "0");

      const lessons = idx < 5 ? [
        {
          id: `${iso}-1`,
          number: 1,
          time: "08:15-09:50",
          subject: "Алгоритмы и структуры данных",
          lesson_type: "Лекция",
          classroom: "Главный корпус, 304",
          teacher: "Иванов И.И.",
          teacher_photo: "",
          has_changes: false,
        },
        {
          id: `${iso}-3`,
          number: 3,
          time: "11:45-13:20",
          subject: "Разработка мобильных приложений",
          lesson_type: "Лабораторная",
          classroom: "Корпус ФМиИТ, 212",
          teacher: "Петров П.П.",
          teacher_photo: "",
          has_changes: idx === 2,
        },
      ] : [];

      return {
        day: label,
        date: iso,
        shortDate: `${dd}.${mm}`,
        lessons,
      };
    });

    return {
      configured: true,
      days,
      last_update: { global_last_update_iso: new Date().toISOString() },
    };
  }

  async function fetchBootstrap() {
    await authenticateIfNeeded();
    try {
      const data = await request("/api/users/me/bootstrap");
      return {
        user: data.user || getMockBootstrap().user,
        tenant: data.tenant || getMockBootstrap().tenant,
        storage: { ...defaultSettings, ...(data.storage || {}) },
      };
    } catch (_) {
      const cached = JSON.parse(localStorage.getItem("unibox_tma_bootstrap") || "null");
      return cached || getMockBootstrap();
    }
  }

  async function fetchSchedule(weekOffset = 0) {
    try {
      const data = await request(`/api/v2/schedule/me?offset=${weekOffset}`);
      if (data && Array.isArray(data.days) && data.days.length > 0) {
        return data;
      }
      return getMockSchedule(weekOffset);
    } catch (_) {
      return getMockSchedule(weekOffset);
    }
  }

  async function saveProfile(payload) {
    const current = JSON.parse(localStorage.getItem("unibox_tma_bootstrap") || "null") || getMockBootstrap();
    current.user = { ...current.user, ...payload };
    localStorage.setItem("unibox_tma_bootstrap", JSON.stringify(current));

    if (accessToken) {
      try {
        await request("/api/users/me", {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } catch (_) {}
    }
    return current.user;
  }

  async function saveSetting(key, value) {
    const current = JSON.parse(localStorage.getItem("unibox_tma_bootstrap") || "null") || getMockBootstrap();
    current.storage = { ...defaultSettings, ...(current.storage || {}), [key]: value };
    localStorage.setItem("unibox_tma_bootstrap", JSON.stringify(current));

    if (accessToken) {
      try {
        await request("/api/storage/set", {
          method: "POST",
          body: JSON.stringify({ key, value }),
        });
      } catch (_) {}
    }
    return current.storage;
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
    fetchBootstrap,
    fetchSchedule,
    saveProfile,
    saveSetting,
    openNativeApp,
    defaultSettings,
  };
})();
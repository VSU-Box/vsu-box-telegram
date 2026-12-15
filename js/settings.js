const SettingsView = (() => {
  const DISPLAY_TOGGLES = [
    {
      key: "lesson_num_visible",
      title: "Номер пары",
      subtitle: "Показывать порядковый номер занятия",
      icon: "number",
    },
    {
      key: "teacher_visible",
      title: "Преподаватель",
      subtitle: "Отображать ФИО и фото преподавателя",
      icon: "person.2",
    },
    {
      key: "coffee_break",
      title: "Перерыв на кофе",
      subtitle: "Отмечать большие окна между парами",
      icon: "cup.and.saucer",
    },
    {
      key: "change_lesson_visible",
      title: "Изменения в расписании",
      subtitle: "Подсвечивать изменённые занятия",
      icon: "clock.arrow.circlepath",
    },
  ];

  function normalizeGroupName(g) {
    if (typeof g === "string" || typeof g === "number") return String(g);
    return String(g?.name || g?.group_name || g?.title || "");
  }

  function normalizeTeacherName(t) {
    if (typeof t === "string") return t;
    return String(t?.name || t?.full_name || t?.teacher || "");
  }

  function render(state) {
    const s = state.settings || {};
    const tenants = state.tenants || [];
    const currentSlug = state.tenant?.slug || state.tenant?.id || state.user?.tenantId || "vsu";
    const workMode = s.work_mode === "teacher" ? "teacher" : "student";

    const tenantOptions = tenants.map((t) => {
      const slug = t.slug || t.id;
      const selected = slug === currentSlug ? "selected" : "";
      return `<option value="${escapeAttr(slug)}" ${selected}>${escapeHtml(t.name || slug)}</option>`;
    }).join("");

    const facultyOptions = (state.faculties || []).map((f) => {
      const name = typeof f === "string" ? f : (f.name || "");
      const selected = name === s.faculty_name ? "selected" : "";
      return `<option value="${escapeAttr(name)}" ${selected}>${escapeHtml(name)}</option>`;
    }).join("");

    const groupOptions = (state.groups || []).map((g) => {
      const name = normalizeGroupName(g);
      if (!name) return "";
      const selected = name === String(s.group_name || "") ? "selected" : "";
      return `<option value="${escapeAttr(name)}" ${selected}>${escapeHtml(name)}</option>`;
    }).join("");

    const teacherOptions = (state.teachers || []).map((t) => {
      const name = normalizeTeacherName(t);
      if (!name) return "";
      const selected = name === String(s.teacher || "") ? "selected" : "";
      return `<option value="${escapeAttr(name)}" ${selected}>${escapeHtml(name)}</option>`;
    }).join("");

    const togglesHtml = DISPLAY_TOGGLES.map((item) => {
      const checked = s[item.key] !== false;
      return `
        <div class="ios-row">
          <div class="ios-row-left">
            <div class="ios-row-icon">
              <span class="sf-icon" data-sf="${item.icon}" style="width:16px;height:16px;"></span>
            </div>
            <div>
              <div class="ios-row-title">${item.title}</div>
              <div class="ios-row-sub">${item.subtitle}</div>
            </div>
          </div>
          <label class="ios-switch">
            <input type="checkbox" data-setting="${item.key}" ${checked ? "checked" : ""} />
            <span class="ios-switch-slider"></span>
          </label>
        </div>
      `;
    }).join("");

    return `
      <header class="ios-header">
        <div>
          <h1 class="ios-title">Настройки</h1>
          <p class="ios-subtitle">Университет, группа и отображение</p>
        </div>
      </header>

      <div class="ios-section-title">Университет и режим расписания</div>
      <div class="ios-group">
        <div class="ios-field">
          <label for="cfg-tenant">Университет</label>
          <select id="cfg-tenant" class="ios-select">
            ${tenantOptions || `<option value="${escapeAttr(currentSlug)}">${escapeHtml(state.tenantName || currentSlug)}</option>`}
          </select>
        </div>

        <div class="ios-field">
          <label>Режим</label>
          <div class="ios-segmented">
            <button type="button" class="ios-seg-btn ${workMode === "student" ? "is-active" : ""}" data-mode="student">Студент</button>
            <button type="button" class="ios-seg-btn ${workMode === "teacher" ? "is-active" : ""}" data-mode="teacher">Преподаватель</button>
          </div>
        </div>

        ${workMode === "student" ? `
          <div class="ios-field">
            <label for="cfg-faculty">Факультет</label>
            <select id="cfg-faculty" class="ios-select">
              <option value="">Выберите факультет</option>
              ${facultyOptions}
            </select>
          </div>
          <div class="ios-field">
            <label for="cfg-group">Группа</label>
            <select id="cfg-group" class="ios-select" ${(state.groups || []).length === 0 ? "disabled" : ""}>
              <option value="">Выберите группу</option>
              ${groupOptions}
            </select>
          </div>
        ` : `
          <div class="ios-field">
            <label for="cfg-teacher">Преподаватель</label>
            <select id="cfg-teacher" class="ios-select">
              <option value="">Выберите преподавателя</option>
              ${teacherOptions}
            </select>
          </div>
        `}
      </div>

      <button class="ios-btn-primary" id="apply-workmode-btn" type="button">Применить режим расписания</button>

      <div class="ios-section-title">Отображение пар</div>
      <div class="ios-group">${togglesHtml}</div>

      <div class="ios-section-title">Нативное приложение</div>
      <div class="ios-group">
        <div class="ios-row">
          <div class="ios-row-left">
            <div class="ios-row-icon">
              <span class="sf-icon" data-sf="iphone.and.arrow.forward" style="width:16px;height:16px;"></span>
            </div>
            <div>
              <div class="ios-row-title">Открыть Uni Box для iOS / Mac</div>
              <div class="ios-row-sub">Учёба, зачётка, посещаемость, мультирасписание, экспорт и Premium</div>
            </div>
          </div>
          <button class="ios-native-link" id="open-native-settings" type="button" style="background:none;border:0;cursor:pointer;font-family:inherit;">
            <span>Открыть</span>
            <span class="sf-icon" data-sf="chevron.right" style="width:14px;height:14px;"></span>
          </button>
        </div>
      </div>
    `;
  }

  function bindEvents(container, state, handlers, showToast) {
    container.querySelector("#cfg-tenant")?.addEventListener("change", async (e) => {
      const slug = e.target.value;
      if (!slug) return;
      try {
        await handlers.onTenantChange(slug);
        showToast("Университет обновлён");
      } catch (err) {
        showToast(`Ошибка: ${err.message}`);
      }
    });

    container.querySelectorAll(".ios-seg-btn[data-mode]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const mode = btn.getAttribute("data-mode");
        await handlers.onModeDraftChange(mode);
      });
    });

    container.querySelector("#cfg-faculty")?.addEventListener("change", async (e) => {
      const faculty = e.target.value;
      try {
        await handlers.onFacultyChange(faculty);
      } catch (err) {
        showToast(`Ошибка загрузки групп: ${err.message}`);
      }
    });

    container.querySelector("#apply-workmode-btn")?.addEventListener("click", async () => {
      const btn = container.querySelector("#apply-workmode-btn");
      const mode = state.draftMode || (state.settings.work_mode === "teacher" ? "teacher" : "student");

      try {
        if (btn) btn.disabled = true;
        if (mode === "student") {
          const facultyName = container.querySelector("#cfg-faculty")?.value || "";
          const groupName = container.querySelector("#cfg-group")?.value || "";
          if (!facultyName || !groupName) {
            showToast("Выберите факультет и группу");
            return;
          }
          await handlers.onApplyWorkMode({
            mode: "student",
            faculty_name: facultyName,
            group_name: groupName,
          });
        } else {
          const teacherName = container.querySelector("#cfg-teacher")?.value || "";
          if (!teacherName) {
            showToast("Выберите преподавателя");
            return;
          }
          await handlers.onApplyWorkMode({
            mode: "teacher",
            teacher: teacherName,
          });
        }
        showToast("Расписание обновлено");
      } catch (err) {
        showToast(`Ошибка: ${err.message}`);
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    container.querySelectorAll("input[data-setting]").forEach((input) => {
      input.addEventListener("change", async () => {
        const key = input.getAttribute("data-setting");
        const val = input.checked;
        try {
          await UniBoxAPI.saveSetting(key, val);
          handlers.onDisplayToggle(key, val);
          showToast("Сохранено");
        } catch (err) {
          showToast(`Ошибка: ${err.message}`);
        }
      });
    });

    container.querySelector("#open-native-settings")?.addEventListener("click", () => {
      UniBoxAPI.openNativeApp();
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, "&quot;");
  }

  return { render, bindEvents };
})();
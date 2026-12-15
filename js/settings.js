const SettingsView = (() => {
  const TOGGLES = [
    {
      key: "lesson_num_visible",
      title: "Номер пары",
      desc: "Показывать порядковый номер занятия",
      icon: "number",
    },
    {
      key: "teacher_visible",
      title: "Преподаватель",
      desc: "Отображать ФИО и фото преподавателя",
      icon: "person.2",
    },
    {
      key: "coffee_break",
      title: "Перерыв на кофе",
      desc: "Показывать разделитель при окне больше 45 минут",
      icon: "cup.and.saucer",
    },
    {
      key: "change_lesson_visible",
      title: "Изменения в расписании",
      desc: "Отмечать изменённые пары",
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
    const mode = state.draftMode || (s.work_mode === "teacher" ? "teacher" : "student");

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

    const togglesHtml = TOGGLES.map((item) => {
      const checked = s[item.key] !== false;
      return `
        <div class="ios-list-row">
          <div class="ios-row-main">
            <div class="ios-icon-badge">
              <span class="sf-icon" data-sf="${item.icon}"></span>
            </div>
            <div>
              <div class="ios-row-title">${item.title}</div>
              <div class="ios-row-desc">${item.desc}</div>
            </div>
          </div>
          <label class="ios-toggle">
            <input type="checkbox" data-toggle="${item.key}" ${checked ? "checked" : ""} />
            <span class="ios-toggle-track"></span>
          </label>
        </div>
      `;
    }).join("");

    return `
      <header class="ios-top-bar">
        <div>
          <h1 class="ios-screen-title">Настройки</h1>
          <p class="ios-screen-sub">Университет, группа и отображение</p>
        </div>
      </header>

      <div class="ios-section-header">Университет и режим расписания</div>
      <div class="ios-card">
        <div class="ios-input-box">
          <label for="sel-tenant">Университет</label>
          <select id="sel-tenant" class="ios-control">
            ${tenantOptions || `<option value="${escapeAttr(currentSlug)}">${escapeHtml(state.tenantName || currentSlug)}</option>`}
          </select>
        </div>

        <div class="ios-input-box">
          <label>Режим работы</label>
          <div class="mode-switch">
            <button type="button" class="mode-btn ${mode === "student" ? "is-active" : ""}" data-mode="student">Студент</button>
            <button type="button" class="mode-btn ${mode === "teacher" ? "is-active" : ""}" data-mode="teacher">Преподаватель</button>
          </div>
        </div>

        ${mode === "student" ? `
          <div class="ios-input-box">
            <label for="sel-faculty">Факультет</label>
            <select id="sel-faculty" class="ios-control">
              <option value="">Выберите факультет</option>
              ${facultyOptions}
            </select>
          </div>
          <div class="ios-input-box">
            <label for="sel-group">Группа</label>
            <select id="sel-group" class="ios-control" ${(state.groups || []).length === 0 ? "disabled" : ""}>
              <option value="">Выберите группу</option>
              ${groupOptions}
            </select>
          </div>
        ` : `
          <div class="ios-input-box">
            <label for="sel-teacher">Преподаватель</label>
            <select id="sel-teacher" class="ios-control">
              <option value="">Выберите преподавателя</option>
              ${teacherOptions}
            </select>
          </div>
        `}
      </div>

      <button class="ios-pill-btn" id="btn-apply-mode" type="button">Применить режим расписания</button>

      <div class="ios-section-header">Отображение пар</div>
      <div class="ios-card">${togglesHtml}</div>

      <div class="ios-native-card">
        <div>
          <div class="ios-row-title">Нативное приложение Uni Box</div>
          <div class="ios-row-desc">Учёба, зачётка, посещаемость, мультирасписание, экспорт и Premium</div>
        </div>
        <button class="ios-link-btn" id="open-native-settings-btn" type="button">
          <span>Открыть</span>
          <span class="sf-icon" data-sf="arrow.up.right.square" style="width:16px;height:16px;"></span>
        </button>
      </div>
    `;
  }

  function bindEvents(container, state, handlers, showToast) {
    container.querySelector("#sel-tenant")?.addEventListener("change", async (e) => {
      const slug = e.target.value;
      if (!slug) return;
      try {
        await handlers.onTenantChange(slug);
        showToast("Университет обновлён");
      } catch (err) {
        showToast(`Ошибка: ${err.message}`);
      }
    });

    container.querySelectorAll(".mode-btn[data-mode]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await handlers.onModeDraftChange(btn.getAttribute("data-mode"));
      });
    });

    container.querySelector("#sel-faculty")?.addEventListener("change", async (e) => {
      try {
        await handlers.onFacultyChange(e.target.value);
      } catch (err) {
        showToast(`Ошибка загрузки групп: ${err.message}`);
      }
    });

    container.querySelector("#btn-apply-mode")?.addEventListener("click", async () => {
      const btn = container.querySelector("#btn-apply-mode");
      const mode = state.draftMode || (state.settings.work_mode === "teacher" ? "teacher" : "student");

      try {
        if (btn) btn.disabled = true;
        if (mode === "student") {
          const facultyName = container.querySelector("#sel-faculty")?.value || "";
          const groupName = container.querySelector("#sel-group")?.value || "";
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
          const teacherName = container.querySelector("#sel-teacher")?.value || "";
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

    container.querySelectorAll("input[data-toggle]").forEach((input) => {
      input.addEventListener("change", async () => {
        const key = input.getAttribute("data-toggle");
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

    container.querySelector("#open-native-settings-btn")?.addEventListener("click", () => {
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
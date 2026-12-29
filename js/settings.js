const SettingsView = (() => {
  const TOGGLES = [
    {
      key: "settings__lesson_num_visible",
      title: "Номер пары",
      icon: "number",
    },
    {
      key: "settings__teacher_visible",
      title: "Преподаватели",
      icon: "person.2",
    },
    {
      key: "settings__coffee_break",
      title: "Перерыв на кофе",
      icon: "cup.and.saucer",
    },
    {
      key: "settings__change_lesson_visible",
      title: "Изменения пар",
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
    const editorOpen = state.workModeEditorOpen !== false;
    const selectedFaculty = s.faculty_name || "";

    const summaryText = s.work_mode === "teacher"
      ? (s.teacher ? `Преподаватель: ${s.teacher}` : "Не выбран")
      : (s.group_name ? `Группа: ${s.group_name}` : "Не выбрана");

    const tenantOptions = tenants.map((t) => {
      const slug = t.slug || t.id;
      const selected = slug === currentSlug ? "selected" : "";
      return `<option value="${escapeAttr(slug)}" ${selected}>${escapeHtml(t.name || slug)}</option>`;
    }).join("");

    const facultyOptions = (state.faculties || []).map((f) => {
      const name = typeof f === "string" ? f : (f.name || "");
      const selected = name === selectedFaculty ? "selected" : "";
      return `<option value="${escapeAttr(name)}" ${selected}>${escapeHtml(name)}</option>`;
    }).join("");

    const groupOptions = selectedFaculty ? (state.groups || []).map((g) => {
      const name = normalizeGroupName(g);
      if (!name) return "";
      const selected = name === String(s.group_name || "") ? "selected" : "";
      return `<option value="${escapeAttr(name)}" ${selected}>${escapeHtml(name)}</option>`;
    }).join("") : "";

    const teacherOptions = (state.teachers || []).map((t) => {
      const name = normalizeTeacherName(t);
      if (!name) return "";
      const selected = name === String(s.teacher || "") ? "selected" : "";
      return `<option value="${escapeAttr(name)}" ${selected}>${escapeHtml(name)}</option>`;
    }).join("");

    const togglesHtml = TOGGLES.map((item) => {
      const checked = s[item.key] !== false;
      return `
        <div class="capsule-row">
          <div class="capsule-row-left">
            <span class="capsule-row-icon"><span class="sf-icon" data-sf="${item.icon}"></span></span>
            <span class="capsule-row-title">${item.title}</span>
          </div>
          <label class="ios-toggle">
            <input type="checkbox" data-toggle="${item.key}" ${checked ? "checked" : ""} />
            <span class="ios-toggle-track"></span>
          </label>
        </div>
      `;
    }).join("");

    const showSchedule = Boolean(state.showSchedule);

    return `
      <header class="ios-top-bar">
        <div>
          <h1 class="ios-screen-title">Настройки</h1>
          <p class="ios-screen-sub">${escapeHtml(state.tenantName || "Uni Box")}</p>
        </div>
      </header>

      ${showSchedule ? `
        <div class="capsule-stack">
          <button class="capsule-row capsule-row--button" id="toggle-workmode-editor" type="button">
            <div class="capsule-row-left">
              <span class="capsule-row-icon"><span class="sf-icon" data-sf="person.crop.square"></span></span>
              <div>
                <div class="capsule-row-title">Режим работы</div>
                <div class="capsule-row-sub">${escapeHtml(summaryText)}</div>
              </div>
            </div>
            <span class="capsule-chevron"><span class="sf-icon" data-sf="chevron.right" style="width:15px;height:15px;"></span></span>
          </button>

          ${editorOpen ? `
            <div class="capsule-form-card">
              <div class="capsule-field">
                <label for="sel-tenant">Университет</label>
                <select id="sel-tenant" class="ios-control">
                  ${tenantOptions || `<option value="${escapeAttr(currentSlug)}">${escapeHtml(state.tenantName || currentSlug)}</option>`}
                </select>
              </div>

              <div class="capsule-field">
                <label>Режим</label>
                <div class="mode-switch">
                  <button type="button" class="mode-btn ${mode === "student" ? "is-active" : ""}" data-mode="student">Студент</button>
                  <button type="button" class="mode-btn ${mode === "teacher" ? "is-active" : ""}" data-mode="teacher">Преподаватель</button>
                </div>
              </div>

              ${mode === "student" ? `
                <div class="capsule-field">
                  <label for="sel-faculty">Факультет</label>
                  <select id="sel-faculty" class="ios-control">
                    <option value="">Выберите факультет</option>
                    ${facultyOptions}
                  </select>
                </div>
                <div class="capsule-field">
                  <label for="sel-group">Группа</label>
                  <select id="sel-group" class="ios-control" ${(!selectedFaculty || (state.groups || []).length === 0) ? "disabled" : ""}>
                    <option value="">Выберите группу</option>
                    ${groupOptions}
                  </select>
                </div>
              ` : `
                <div class="capsule-field">
                  <label for="sel-teacher">Преподаватель</label>
                  <select id="sel-teacher" class="ios-control">
                    <option value="">Выберите преподавателя</option>
                    ${teacherOptions}
                  </select>
                </div>
              `}

              <button class="ios-pill-btn" id="btn-apply-mode" type="button" style="margin-top:2px;">Применить</button>
            </div>
          ` : ""}
        </div>

        <div class="ios-section-label">Расписание</div>
        <div class="capsule-stack">${togglesHtml}</div>
      ` : `
        <div class="capsule-form-card">
          <div class="capsule-field">
            <label for="sel-tenant">Университет</label>
            <select id="sel-tenant" class="ios-control">
              ${tenantOptions || `<option value="${escapeAttr(currentSlug)}">${escapeHtml(state.tenantName || currentSlug)}</option>`}
            </select>
          </div>
        </div>
      `}

      <div class="ios-section-label">Подписка и приложение</div>
      <div class="capsule-stack">
        <button class="capsule-row capsule-row--button" id="settings-go-premium" type="button">
          <div class="capsule-row-left">
            <span class="capsule-row-icon" style="color:var(--ios-blue);"><span class="sf-icon" data-sf="star.fill"></span></span>
            <div>
              <div class="capsule-row-title">Оформление Premium</div>
              <div class="capsule-row-sub">Оплата через Telegram Stars</div>
            </div>
          </div>
          <span class="capsule-chevron"><span class="sf-icon" data-sf="chevron.right" style="width:15px;height:15px;"></span></span>
        </button>

        <button class="capsule-row capsule-row--button" id="open-native-settings-btn" type="button">
          <div class="capsule-row-left">
            <span class="capsule-row-icon"><span class="sf-icon" data-sf="arrow.up.right.square"></span></span>
            <div>
              <div class="capsule-row-title">Открыть Uni Box</div>
              <div class="capsule-row-sub">Расписание, учёба, зачётка и виджеты</div>
            </div>
          </div>
          <span class="capsule-chevron"><span class="sf-icon" data-sf="chevron.right" style="width:15px;height:15px;"></span></span>
        </button>

        <button class="capsule-row capsule-row--button" id="settings-logout-btn" type="button">
          <div class="capsule-row-left">
            <span class="capsule-row-icon" style="color:#ff453a;"><span class="sf-icon" data-sf="rectangle.portrait.and.arrow.right"></span></span>
            <div>
              <div class="capsule-row-title" style="color:#ff453a;">Выйти из аккаунта</div>
            </div>
          </div>
        </button>
      </div>
    `;
  }

  function bindEvents(container, state, handlers, showToast) {
    container.querySelector("#toggle-workmode-editor")?.addEventListener("click", () => {
      handlers.onToggleEditor();
    });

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
            faculty: facultyName,
            group: groupName,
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

    container.querySelector("#settings-go-premium")?.addEventListener("click", () => {
      handlers.onGoPremium();
    });

    container.querySelector("#open-native-settings-btn")?.addEventListener("click", () => {
      UniBoxAPI.openNativeApp();
    });

    container.querySelector("#settings-logout-btn")?.addEventListener("click", () => {
      handlers.onLogout();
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
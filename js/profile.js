const ProfileView = (() => {
  function render(state) {
    const user = state.user || {};
    const fullName = [user.firstname, user.lastname].filter(Boolean).join(" ") || user.displayName || "Пользователь";
    const isEditing = Boolean(state.editingProfile);

    return `
      <section class="profile-hero">
        <button class="profile-edit-fab" id="toggle-edit-profile" type="button" aria-label="Редактировать профиль">
          <span class="sf-icon" data-sf="pencil" style="width:15px;height:15px;"></span>
        </button>

        <div class="profile-avatar-ring">
          ${user.avatarUrl
            ? `<img src="${escapeAttr(user.avatarUrl)}" alt="${escapeAttr(fullName)}" />`
            : `<span class="sf-icon" data-sf="person.fill" style="width:42px;height:42px;"></span>`
          }
        </div>

        <h1 class="profile-hero-name">${escapeHtml(fullName)}</h1>
        <p class="profile-hero-sub">${escapeHtml(state.tenantName || "Uni Box")}</p>
      </section>

      ${isEditing ? `
        <div class="capsule-form-card" style="margin-bottom:14px;">
          <div class="capsule-field">
            <label for="inp-firstname">Имя</label>
            <input id="inp-firstname" class="ios-control" type="text" value="${escapeAttr(user.firstname || "")}" placeholder="Имя" />
          </div>
          <div class="capsule-field">
            <label for="inp-lastname">Фамилия</label>
            <input id="inp-lastname" class="ios-control" type="text" value="${escapeAttr(user.lastname || "")}" placeholder="Фамилия" />
          </div>
          <div class="capsule-field">
            <label for="inp-username">Имя пользователя</label>
            <input id="inp-username" class="ios-control" type="text" value="${escapeAttr(user.username || "")}" placeholder="username" />
          </div>
          <div class="capsule-field">
            <label for="inp-bio">О себе</label>
            <textarea id="inp-bio" class="ios-control" placeholder="Коротко о себе">${escapeAttr(user.bio || "")}</textarea>
          </div>
          <button class="ios-pill-btn" id="btn-save-profile" type="button" style="margin-top:2px;">Сохранить профиль</button>
        </div>
      ` : ""}

      <div class="capsule-stack">
        <div class="capsule-row">
          <div class="capsule-row-left">
            <span class="capsule-row-icon"><span class="sf-icon" data-sf="at"></span></span>
            <div>
              <div class="capsule-row-title">@${escapeHtml(user.username || "не указан")}</div>
              <div class="capsule-row-sub">Имя пользователя</div>
            </div>
          </div>
        </div>

        <div class="capsule-row">
          <div class="capsule-row-left">
            <span class="capsule-row-icon"><span class="sf-icon" data-sf="building.columns"></span></span>
            <div>
              <div class="capsule-row-title">${escapeHtml(state.tenantName || "Uni Box")}</div>
              <div class="capsule-row-sub">Университет</div>
            </div>
          </div>
        </div>

        <button class="capsule-row capsule-row--button" id="profile-go-premium" type="button">
          <div class="capsule-row-left">
            <span class="capsule-row-icon" style="color:var(--ios-blue);"><span class="sf-icon" data-sf="star.fill"></span></span>
            <div>
              <div class="capsule-row-title">Uni Box Premium</div>
              <div class="capsule-row-sub">${user.is_premium ? "Подписка активна" : "Оформить через Telegram Stars"}</div>
            </div>
          </div>
          <span class="capsule-chevron"><span class="sf-icon" data-sf="chevron.right" style="width:15px;height:15px;"></span></span>
        </button>

        <button class="capsule-row capsule-row--button" id="profile-go-settings" type="button">
          <div class="capsule-row-left">
            <span class="capsule-row-icon"><span class="sf-icon" data-sf="gearshape"></span></span>
            <div>
              <div class="capsule-row-title">Настройки</div>
              <div class="capsule-row-sub">Университет и аккаунт</div>
            </div>
          </div>
          <span class="capsule-chevron"><span class="sf-icon" data-sf="chevron.right" style="width:15px;height:15px;"></span></span>
        </button>

        <button class="capsule-row capsule-row--button" id="profile-open-native" type="button">
          <div class="capsule-row-left">
            <span class="capsule-row-icon"><span class="sf-icon" data-sf="arrow.up.right.square"></span></span>
            <div>
              <div class="capsule-row-title">Нативное приложение</div>
              <div class="capsule-row-sub">Расписание, учёба, зачётка и виджеты</div>
            </div>
          </div>
          <span class="capsule-chevron"><span class="sf-icon" data-sf="chevron.right" style="width:15px;height:15px;"></span></span>
        </button>

        <button class="capsule-row capsule-row--button" id="profile-logout-btn" type="button">
          <div class="capsule-row-left">
            <span class="capsule-row-icon" style="color:#ff453a;"><span class="sf-icon" data-sf="rectangle.portrait.and.arrow.right"></span></span>
            <div>
              <div class="capsule-row-title" style="color:#ff453a;">Выйти из аккаунта</div>
              <div class="capsule-row-sub">Сменить аккаунт для оплаты или профиля</div>
            </div>
          </div>
        </button>
      </div>

      <div class="ios-footer-version">Uni Box • Telegram Mini App</div>
    `;
  }

  function bindEvents(container, state, handlers, showToast) {
    container.querySelector("#toggle-edit-profile")?.addEventListener("click", () => {
      handlers.onToggleEdit();
    });

    container.querySelector("#btn-save-profile")?.addEventListener("click", async () => {
      const btn = container.querySelector("#btn-save-profile");
      const originalUsername = String(state.user?.username || "").trim();
      const firstname = container.querySelector("#inp-firstname")?.value.trim() || "";
      const lastname = container.querySelector("#inp-lastname")?.value.trim() || "";
      const nextUsername = container.querySelector("#inp-username")?.value.trim() || "";
      const bio = container.querySelector("#inp-bio")?.value.trim() || "";

      const payload = { firstname, lastname, bio };
      if (nextUsername && nextUsername !== originalUsername) {
        payload.username = nextUsername;
      }

      try {
        if (btn) btn.disabled = true;
        const updated = await UniBoxAPI.saveProfile(payload);
        handlers.onSaved(updated);
        showToast("Профиль сохранён");
      } catch (err) {
        showToast(`Ошибка: ${err.message}`);
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    container.querySelector("#profile-go-premium")?.addEventListener("click", () => {
      handlers.onGoPremium();
    });

    container.querySelector("#profile-go-settings")?.addEventListener("click", () => {
      handlers.onGoSettings();
    });

    container.querySelector("#profile-open-native")?.addEventListener("click", () => {
      UniBoxAPI.openNativeApp();
    });

    container.querySelector("#profile-logout-btn")?.addEventListener("click", () => {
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
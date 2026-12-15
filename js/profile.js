const ProfileView = (() => {
  function render(state) {
    const user = state.user || {};
    const fullName = [user.firstname, user.lastname].filter(Boolean).join(" ") || "Пользователь";

    return `
      <header class="ios-header">
        <div>
          <h1 class="ios-title">Профиль</h1>
          <p class="ios-subtitle">${escapeHtml(state.tenantName || "Uni Box")}</p>
        </div>
      </header>

      <div class="ios-group">
        <div class="ios-row">
          <div class="ios-row-left">
            <div class="ios-row-icon">
              <span class="sf-icon" data-sf="person.fill" style="width:16px;height:16px;"></span>
            </div>
            <div>
              <div class="ios-row-title">${escapeHtml(fullName)}</div>
              <div class="ios-row-sub">@${escapeHtml(user.username || "username")}</div>
            </div>
          </div>
          <span class="ios-badge">Telegram</span>
        </div>
      </div>

      <div class="ios-section-title">Данные аккаунта</div>
      <form class="ios-group" id="profile-form">
        <div class="ios-field">
          <label for="pf-firstname">Имя</label>
          <input id="pf-firstname" class="ios-input" type="text" value="${escapeAttr(user.firstname || "")}" placeholder="Имя" />
        </div>
        <div class="ios-field">
          <label for="pf-lastname">Фамилия</label>
          <input id="pf-lastname" class="ios-input" type="text" value="${escapeAttr(user.lastname || "")}" placeholder="Фамилия" />
        </div>
        <div class="ios-field">
          <label for="pf-username">Имя пользователя</label>
          <input id="pf-username" class="ios-input" type="text" value="${escapeAttr(user.username || "")}" placeholder="username" />
        </div>
        <div class="ios-field">
          <label for="pf-bio">О себе</label>
          <textarea id="pf-bio" class="ios-textarea" placeholder="Коротко о себе">${escapeAttr(user.bio || "")}</textarea>
        </div>
      </form>

      <button class="ios-btn-primary" id="save-profile-btn" type="button">Сохранить профиль</button>
    `;
  }

  function bindEvents(container, state, onSaved, showToast) {
    container.querySelector("#save-profile-btn")?.addEventListener("click", async () => {
      const btn = container.querySelector("#save-profile-btn");
      const firstname = container.querySelector("#pf-firstname")?.value.trim() || "";
      const lastname = container.querySelector("#pf-lastname")?.value.trim() || "";
      const username = container.querySelector("#pf-username")?.value.trim() || "";
      const bio = container.querySelector("#pf-bio")?.value.trim() || "";

      try {
        if (btn) btn.disabled = true;
        const updated = await UniBoxAPI.saveProfile({ firstname, lastname, username, bio });
        onSaved(updated);
        showToast("Профиль сохранён");
      } catch (err) {
        showToast(`Ошибка: ${err.message}`);
      } finally {
        if (btn) btn.disabled = false;
      }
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
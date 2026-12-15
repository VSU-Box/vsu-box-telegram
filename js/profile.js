const ProfileView = (() => {
  function render(state) {
    const user = state.user || {};
    const fullName = [user.firstname, user.lastname].filter(Boolean).join(" ") || "Пользователь";

    return `
      <header class="ios-top-bar">
        <div>
          <h1 class="ios-screen-title">Профиль</h1>
          <p class="ios-screen-sub">${escapeHtml(state.tenantName || "Uni Box")}</p>
        </div>
      </header>

      <div class="ios-card">
        <div class="ios-list-row">
          <div class="ios-row-main">
            <div class="teacher-circle" style="width:52px;height:52px;">
              ${user.avatarUrl
                ? `<img src="${escapeAttr(user.avatarUrl)}" alt="${escapeAttr(fullName)}" />`
                : `<span class="sf-icon" data-sf="person.fill" style="width:20px;height:20px;"></span>`
              }
            </div>
            <div>
              <div class="ios-row-title">${escapeHtml(fullName)}</div>
              <div class="ios-row-desc">@${escapeHtml(user.username || "username")}</div>
            </div>
          </div>
          <span class="pill-tag">Telegram</span>
        </div>
      </div>

      <div class="ios-section-header">Личные данные</div>
      <div class="ios-card">
        <div class="ios-input-box">
          <label for="inp-firstname">Имя</label>
          <input id="inp-firstname" class="ios-control" type="text" value="${escapeAttr(user.firstname || "")}" placeholder="Имя" />
        </div>
        <div class="ios-input-box">
          <label for="inp-lastname">Фамилия</label>
          <input id="inp-lastname" class="ios-control" type="text" value="${escapeAttr(user.lastname || "")}" placeholder="Фамилия" />
        </div>
        <div class="ios-input-box">
          <label for="inp-username">Имя пользователя</label>
          <input id="inp-username" class="ios-control" type="text" value="${escapeAttr(user.username || "")}" placeholder="username" />
        </div>
        <div class="ios-input-box">
          <label for="inp-bio">О себе</label>
          <textarea id="inp-bio" class="ios-control" placeholder="Коротко о себе">${escapeAttr(user.bio || "")}</textarea>
        </div>
      </div>

      <button class="ios-pill-btn" id="btn-save-profile" type="button">Сохранить</button>
    `;
  }

  function bindEvents(container, state, onSaved, showToast) {
    container.querySelector("#btn-save-profile")?.addEventListener("click", async () => {
      const btn = container.querySelector("#btn-save-profile");
      const firstname = container.querySelector("#inp-firstname")?.value.trim() || "";
      const lastname = container.querySelector("#inp-lastname")?.value.trim() || "";
      const username = container.querySelector("#inp-username")?.value.trim() || "";
      const bio = container.querySelector("#inp-bio")?.value.trim() || "";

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
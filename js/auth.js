const AuthView = (() => {
  let googleInitialized = false;
  let gsiRetryTimer = null;
  let pendingOAuth = null; // { provider: 'google' | 'apple', payload: {...}, handoffId?: string }
  let activeHandoff = null; // { handoffId, pollToken, bridgeUrl, provider }
  let handoffEpoch = 0;
  let handoffTimer = null;
  let handoffVisHandler = null;
  let bridgeCompletedUrl = "";
  let preparedApple = null; // { rawNonce, hashedNonce }

  async function prepareAppleNonce() {
    const rawNonce = randomNonce(24);
    const hashedNonce = await sha256Hex(rawNonce);
    preparedApple = { rawNonce, hashedNonce };
    return preparedApple;
  }

  function clearGsiRetryTimer() {
    if (gsiRetryTimer) {
      clearInterval(gsiRetryTimer);
      gsiRetryTimer = null;
    }
  }

  function stopHandoffPolling() {
    handoffEpoch += 1;
    if (handoffTimer) {
      clearTimeout(handoffTimer);
      handoffTimer = null;
    }
    if (handoffVisHandler) {
      document.removeEventListener("visibilitychange", handoffVisHandler);
      handoffVisHandler = null;
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, "&quot;");
  }

  function providerLabel(provider) {
    return provider === "apple" ? "Apple" : "Google";
  }

  async function sha256Hex(input) {
    const data = new TextEncoder().encode(input);
    const hashBuf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function randomNonce(length = 32) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function renderTenantPicker(state) {
    const tenants = state.publicTenants || [];
    const options = tenants.map((t) => {
      const slug = t.slug || t.id;
      return `<option value="${escapeAttr(slug)}">${escapeHtml(t.name || slug)}</option>`;
    }).join("");

    return `
      <header class="auth-hero">
        <h1 class="auth-title">Выберите вуз</h1>
        <p class="auth-sub">Для завершения регистрации нового аккаунта укажите ваше учебное заведение.</p>
      </header>

      ${state.authNotice ? `<div class="ios-alert is-error">${escapeHtml(state.authNotice)}</div>` : ""}

      <div class="capsule-form-card">
        <div class="capsule-field">
          <label for="auth-tenant-select">Университет или колледж</label>
          <select id="auth-tenant-select" class="ios-control">
            ${options || `<option value="vsu">ВГУ им. П.М. Машерова</option>`}
          </select>
        </div>
        <button class="ios-pill-btn" id="btn-auth-tenant-continue" type="button" ${state.authLoading ? "disabled" : ""}>
          ${state.authLoading ? "Вход..." : "Продолжить"}
        </button>
        <button class="auth-link-btn" id="btn-auth-tenant-cancel" type="button">Назад</button>
      </div>
    `;
  }

  function renderBridgeMode(state) {
    const mode = state.handoffMode;
    if (bridgeCompletedUrl) {
      return `
        <header class="auth-hero">
          <div class="auth-brand-mark">
            <span class="sf-icon" data-sf="checkmark.circle.fill" style="width:28px;height:28px;"></span>
          </div>
          <h1 class="auth-title">Вход выполнен</h1>
          <p class="auth-sub">Вернитесь в Telegram — аккаунт уже подключён в мини-приложении.</p>
        </header>
        <div class="capsule-form-card">
          <a class="ios-pill-btn handoff-return-link" href="${escapeAttr(bridgeCompletedUrl)}" rel="noopener noreferrer">
            Вернуться в Telegram
          </a>
        </div>
      `;
    }

    const label = providerLabel(mode.provider);
    return `
      <header class="auth-hero">
        <div class="auth-brand-mark">
          <span class="sf-icon" data-sf="star.fill" style="width:26px;height:26px;"></span>
        </div>
        <h1 class="auth-title">Вход через ${label}</h1>
        <p class="auth-sub">Подтвердите аккаунт в браузере. После входа вернитесь в Telegram.</p>
      </header>

      ${state.authNotice ? `<div class="ios-alert is-error">${escapeHtml(state.authNotice)}</div>` : ""}

      <div class="capsule-form-card">
        ${mode.provider === "google" ? `
          <div id="google-gsi-slot" class="google-gsi-slot ${state.authLoading ? "is-disabled" : ""}"></div>
          <button class="auth-social-btn auth-social-btn--google" id="btn-auth-google" type="button" ${state.authLoading ? "disabled" : ""}>
            <span>Загрузка кнопки Google...</span>
          </button>
        ` : `
          <button class="auth-social-btn auth-social-btn--apple" id="btn-auth-apple" type="button" ${state.authLoading ? "disabled" : ""}>
            <span>${state.authLoading ? "Вход..." : "Продолжить с Apple"}</span>
          </button>
        `}
      </div>
    `;
  }

  function renderHandoffWaiting(state) {
    const label = providerLabel(activeHandoff.provider);
    return `
      <header class="auth-hero">
        <div class="auth-brand-mark">
          <span class="sf-icon" data-sf="arrow.up.right.square" style="width:26px;height:26px;"></span>
        </div>
        <h1 class="auth-title">Завершите вход в браузере</h1>
        <p class="auth-sub">Мы открыли страницу входа ${label} во внешнем браузере, чтобы обойти ограничения окна Telegram. После подтверждения вернитесь сюда.</p>
      </header>

      ${state.authNotice ? `<div class="ios-alert is-error">${escapeHtml(state.authNotice)}</div>` : ""}

      <div class="capsule-form-card">
        <button class="ios-pill-btn" id="btn-handoff-reopen" type="button">
          Открыть браузер снова
        </button>
        <button class="auth-link-btn" id="btn-handoff-cancel" type="button">Отмена</button>
      </div>
    `;
  }

  function render(state) {
    if (pendingOAuth) {
      return renderTenantPicker(state);
    }

    if (state.handoffMode) {
      return renderBridgeMode(state);
    }

    if (activeHandoff) {
      return renderHandoffWaiting(state);
    }

    const canUseTelegram = UniBoxAPI.hasTelegramInitData();

    return `
      <header class="auth-hero">
        <div class="auth-brand-mark">
          <span class="sf-icon" data-sf="star.fill" style="width:26px;height:26px;"></span>
        </div>
        <h1 class="auth-title">Uni Box</h1>
        <p class="auth-sub">Войдите в свой аккаунт, чтобы оформить Premium. Подписка сразу синхронизируется с приложением.</p>
      </header>

      ${state.authNotice ? `<div class="ios-alert is-error">${escapeHtml(state.authNotice)}</div>` : ""}

      <form id="auth-password-form" class="capsule-form-card" novalidate>
        <div class="capsule-field">
          <label for="auth-username">Логин</label>
          <input
            id="auth-username"
            class="ios-control"
            type="text"
            name="username"
            autocomplete="username"
            autocapitalize="none"
            spellcheck="false"
            placeholder="Введите логин"
            value="${escapeAttr(state.authDraftUsername || "")}"
          />
        </div>
        <div class="capsule-field">
          <label for="auth-password">Пароль</label>
          <input
            id="auth-password"
            class="ios-control"
            type="password"
            name="password"
            autocomplete="current-password"
            placeholder="Введите пароль"
          />
        </div>
        <button class="ios-pill-btn" id="btn-auth-login" type="submit" ${state.authLoading ? "disabled" : ""}>
          ${state.authLoading ? "Вход..." : "Войти"}
        </button>
      </form>

      <div class="auth-divider"><span>или</span></div>

      <div class="auth-social-stack">
        ${canUseTelegram ? "" : `<div id="google-gsi-slot" class="google-gsi-slot ${state.authLoading ? "is-disabled" : ""}"></div>`}
        <button class="auth-social-btn auth-social-btn--google" id="btn-auth-google" type="button" ${state.authLoading ? "disabled" : ""}>
          <span class="auth-social-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
          </span>
          <span>Войти через Google</span>
        </button>

        <button class="auth-social-btn auth-social-btn--apple" id="btn-auth-apple" type="button" ${state.authLoading ? "disabled" : ""}>
          <span class="auth-social-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
            </svg>
          </span>
          <span>Войти через Apple</span>
        </button>
      </div>

      <p class="auth-footnote">
        Используйте тот же способ входа, что и в приложении Uni Box на телефоне.
      </p>
    `;
  }

  async function completePendingOAuth(tenantId, handlers) {
    if (!pendingOAuth) return;
    handlers.setLoading(true, "");
    try {
      if (pendingOAuth.handoffId) {
        const res = await UniBoxAPI.completeAuthHandoff({
          handoffId: pendingOAuth.handoffId,
          provider: pendingOAuth.provider,
          ...pendingOAuth.payload,
          tenantId,
        });
        pendingOAuth = null;
        bridgeCompletedUrl = res.return_url || "https://t.me/UniBoxBYApp";
        handlers.setLoading(false, "");
        return;
      }

      if (pendingOAuth.provider === "google") {
        await UniBoxAPI.loginWithGoogle(pendingOAuth.payload.idToken, { tenantId });
      } else {
        await UniBoxAPI.loginWithApple({ ...pendingOAuth.payload, tenantId });
      }
      pendingOAuth = null;
      await handlers.onAuthenticated();
    } catch (err) {
      handlers.setLoading(false, err.message || "Не удалось завершить вход");
    }
  }

  async function handleOAuthError(provider, payload, err, handlers, handoffId = "") {
    if (err?.code === "TENANT_REQUIRED") {
      clearGsiRetryTimer();
      pendingOAuth = { provider, payload, handoffId };
      try {
        await handlers.onLoadPublicTenants();
      } catch (_) {}
      handlers.setLoading(false, "");
      return;
    }
    handlers.setLoading(false, err?.message || "Ошибка авторизации");
  }

  function startHandoffPolling(handlers) {
    stopHandoffPolling();
    const myEpoch = handoffEpoch;
    let consecutiveErrors = 0;

    const tick = async () => {
      if (!activeHandoff || myEpoch !== handoffEpoch) return;
      try {
        const res = await UniBoxAPI.pollAuthHandoff(activeHandoff.handoffId, activeHandoff.pollToken);
        consecutiveErrors = 0;
        if (myEpoch !== handoffEpoch) return;

        if (res.status === "ready") {
          stopHandoffPolling();
          activeHandoff = null;
          handlers.setLoading(true, "");
          await handlers.onAuthenticated();
          return;
        }
        if (res.status === "expired") {
          stopHandoffPolling();
          activeHandoff = null;
          handlers.setLoading(false, "Время ожидания входа истекло. Попробуйте снова.");
          return;
        }
      } catch (err) {
        consecutiveErrors += 1;
        if (consecutiveErrors >= 5) {
          stopHandoffPolling();
          activeHandoff = null;
          handlers.setLoading(false, err?.message || "Потеряна связь с сервером при ожидании входа.");
          return;
        }
      }

      if (myEpoch === handoffEpoch && activeHandoff) {
        handoffTimer = setTimeout(tick, 1500);
      }
    };

    handoffVisHandler = () => {
      if (document.visibilityState === "visible" && activeHandoff && myEpoch === handoffEpoch) {
        if (handoffTimer) {
          clearTimeout(handoffTimer);
          handoffTimer = null;
        }
        tick();
      }
    };
    document.addEventListener("visibilitychange", handoffVisHandler);
    handoffTimer = setTimeout(tick, 1500);
  }

  async function startExternalHandoff(provider, handlers) {
    handlers.setLoading(true, "");
    try {
      const data = await UniBoxAPI.initAuthHandoff(provider);
      activeHandoff = {
        handoffId: data.handoff_id,
        pollToken: data.poll_token,
        bridgeUrl: data.bridge_url,
        provider,
      };
      UniBoxAPI.openExternalUrl(data.bridge_url);
      handlers.setLoading(false, "");
      startHandoffPolling(handlers);
    } catch (err) {
      handlers.setLoading(false, err?.message || "Не удалось начать вход через браузер.");
    }
  }

  function setupGoogleSignIn(container, state, handlers) {
    clearGsiRetryTimer();
    const clientId = UniBoxAPI.AUTH_CONFIG.googleClientId;
    const gsiSlot = container.querySelector("#google-gsi-slot");
    const fallbackBtn = container.querySelector("#btn-auth-google");
    const handoffId = state.handoffMode?.handoffId || "";

    if (!clientId) {
      fallbackBtn?.addEventListener("click", () => {
        handlers.setLoading(false, "Google Client ID не настроен.");
      });
      return;
    }

    const mountGsi = () => {
      const googleAccounts = window.google?.accounts?.id;
      if (!googleAccounts || !gsiSlot || !gsiSlot.isConnected) return false;

      if (!googleInitialized) {
        googleAccounts.initialize({
          client_id: clientId,
          callback: async (response) => {
            const idToken = response?.credential;
            if (!idToken) {
              handlers.setLoading(false, "Google не вернул токен входа.");
              return;
            }
            clearGsiRetryTimer();
            handlers.setLoading(true, "");
            try {
              if (handoffId) {
                const res = await UniBoxAPI.completeAuthHandoff({
                  handoffId,
                  provider: "google",
                  idToken,
                });
                bridgeCompletedUrl = res.return_url || "https://t.me/UniBoxBYApp";
                handlers.setLoading(false, "");
              } else {
                await UniBoxAPI.loginWithGoogle(idToken);
                await handlers.onAuthenticated();
              }
            } catch (err) {
              await handleOAuthError("google", { idToken }, err, handlers, handoffId);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        googleInitialized = true;
      }

      gsiSlot.innerHTML = "";
      const width = Math.min(Math.max(gsiSlot.parentElement?.clientWidth || 320, 240), 400);
      googleAccounts.renderButton(gsiSlot, {
        type: "standard",
        theme: "filled_blue",
        size: "large",
        shape: "pill",
        text: "signin_with",
        locale: "ru",
        width,
      });
      if (fallbackBtn) {
        fallbackBtn.classList.add("is-hidden");
      }
      return true;
    };

    if (!mountGsi()) {
      let attempts = 0;
      gsiRetryTimer = setInterval(() => {
        attempts += 1;
        if (!gsiSlot?.isConnected || mountGsi() || attempts >= 10) {
          clearGsiRetryTimer();
        }
      }, 300);

      fallbackBtn?.addEventListener("click", () => {
        if (!mountGsi()) {
          handlers.setLoading(
            false,
            "Не удалось загрузить окно Google. Попробуйте ещё раз или войдите по логину и паролю.",
          );
        }
      });
    }
  }

  async function triggerAppleSignIn(state, handlers) {
    const clientId = UniBoxAPI.AUTH_CONFIG.appleClientId;
    const handoffId = state.handoffMode?.handoffId || "";
    if (!clientId) {
      handlers.setLoading(
        false,
        "Вход через Apple ещё не активирован: нужно указать Services ID в настройках бота и APPLE_CLIENT_IDS на сервере.",
      );
      return;
    }

    const appleAuth = window.AppleID?.auth;
    if (!appleAuth) {
      handlers.setLoading(false, "Не удалось загрузить Apple Sign-In SDK. Попробуйте позже или войдите по логину и паролю.");
      return;
    }

    // В iOS Safari popup блокируется, если до appleAuth.signIn() был await или DOM re-render.
    // Используем заранее вычисленный nonce и вызываем signIn() синхронно в клике.
    if (!preparedApple) {
      try {
        await prepareAppleNonce();
      } catch (_) {}
      handlers.setLoading(false, "Подготовка входа через Apple... Нажмите кнопку ещё раз.");
      return;
    }

    const { rawNonce, hashedNonce } = preparedApple;
    preparedApple = null;

    try {
      appleAuth.init({
        clientId,
        scope: "name email",
        redirectURI: UniBoxAPI.AUTH_CONFIG.appleRedirectUri,
        usePopup: true,
        nonce: hashedNonce,
      });

      const response = await appleAuth.signIn();
      const idToken = response?.authorization?.id_token;
      if (!idToken) {
        throw new Error("Apple не вернул id_token");
      }

      handlers.setLoading(true, "");

      const payload = {
        idToken,
        rawNonce,
        firstName: response?.user?.name?.firstName || undefined,
        lastName: response?.user?.name?.lastName || undefined,
      };

      try {
        if (handoffId) {
          const res = await UniBoxAPI.completeAuthHandoff({
            handoffId,
            provider: "apple",
            ...payload,
          });
          bridgeCompletedUrl = res.return_url || "https://t.me/UniBoxBYApp";
          handlers.setLoading(false, "");
        } else {
          await UniBoxAPI.loginWithApple(payload);
          await handlers.onAuthenticated();
        }
      } catch (err) {
        await handleOAuthError("apple", payload, err, handlers, handoffId);
      }
    } catch (err) {
      prepareAppleNonce().catch(() => {});
      if (err?.error === "popup_closed_by_user") {
        handlers.setLoading(false, "");
        return;
      }
      const detail = err?.message || (err?.error ? `Ошибка Apple Sign-In: ${err.error}` : "");
      handlers.setLoading(false, detail || "Вход через Apple отменён или недоступен.");
    }
  }

  function bindEvents(container, state, handlers) {
    if (pendingOAuth) {
      container.querySelector("#btn-auth-tenant-continue")?.addEventListener("click", () => {
        const tenantId = container.querySelector("#auth-tenant-select")?.value || "vsu";
        completePendingOAuth(tenantId, handlers);
      });
      container.querySelector("#btn-auth-tenant-cancel")?.addEventListener("click", () => {
        pendingOAuth = null;
        handlers.setLoading(false, "");
      });
      return;
    }

    if (state.handoffMode) {
      if (bridgeCompletedUrl) return;
      if (state.handoffMode.provider === "google") {
        setupGoogleSignIn(container, state, handlers);
      } else {
        if (!preparedApple) prepareAppleNonce().catch(() => {});
        container.querySelector("#btn-auth-apple")?.addEventListener("click", () => {
          triggerAppleSignIn(state, handlers);
        });
      }
      return;
    }

    if (activeHandoff) {
      container.querySelector("#btn-handoff-reopen")?.addEventListener("click", () => {
        if (activeHandoff?.bridgeUrl) {
          UniBoxAPI.openExternalUrl(activeHandoff.bridgeUrl);
        }
      });
      container.querySelector("#btn-handoff-cancel")?.addEventListener("click", async () => {
        const cur = activeHandoff;
        stopHandoffPolling();
        activeHandoff = null;
        handlers.setLoading(false, "");
        if (cur) {
          await UniBoxAPI.cancelAuthHandoff(cur.handoffId, cur.pollToken);
        }
      });
      return;
    }

    const canUseTelegram = UniBoxAPI.hasTelegramInitData();

    const form = container.querySelector("#auth-password-form");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = container.querySelector("#auth-username")?.value.trim() || "";
      const password = container.querySelector("#auth-password")?.value || "";
      state.authDraftUsername = username;

      if (!username || !password) {
        handlers.setLoading(false, "Введите логин и пароль.");
        return;
      }

      handlers.setLoading(true, "");
      try {
        await UniBoxAPI.loginWithPassword(username, password);
        await handlers.onAuthenticated();
      } catch (err) {
        handlers.setLoading(false, err?.message || "Неверный логин или пароль");
      }
    });

    if (canUseTelegram) {
      container.querySelector("#btn-auth-google")?.addEventListener("click", () => {
        startExternalHandoff("google", handlers);
      });
      container.querySelector("#btn-auth-apple")?.addEventListener("click", () => {
        startExternalHandoff("apple", handlers);
      });
    } else {
      setupGoogleSignIn(container, state, handlers);
      if (!preparedApple) prepareAppleNonce().catch(() => {});
      container.querySelector("#btn-auth-apple")?.addEventListener("click", () => {
        triggerAppleSignIn(state, handlers);
      });
    }
  }

  return { render, bindEvents };
})();

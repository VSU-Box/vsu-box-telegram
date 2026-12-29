const PremiumView = (() => {
  const SOURCE_LABELS = {
    tg_stars: "Telegram Stars",
    telegram_stars: "Telegram Stars",
    google_play: "Google Play",
    apple_iap: "App Store",
    bepaid_erip: "bePaid / ЕРИП",
    bepaid: "bePaid / ЕРИП",
    promo: "Промокод",
    gift_code: "Подарочный код",
    bonus_escrow: "Бонусные дни",
    referral: "Реферальный бонус",
    admin_manual: "Выдано вручную",
    admin_grant: "Выдано вручную",
    admin_bypass: "Админ-доступ",
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function formatDateRu(unixSec) {
    if (!unixSec) return "";
    try {
      return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Europe/Minsk",
      }).format(new Date(Number(unixSec) * 1000));
    } catch (_) {
      return "";
    }
  }

  function formatDurationLabel(days) {
    const d = Number(days) || 0;
    if (d === 30) return "1 месяц";
    if (d === 150) return "5 месяцев";
    if (d === 365) return "1 год";
    return `${d} дн.`;
  }

  function formatPerMonth(stars, days) {
    const s = Number(stars) || 0;
    const d = Number(days) || 0;
    if (s <= 0 || d <= 30) return "";
    const months = d / 30;
    const perMonth = Math.round(s / months);
    return `~${perMonth} Stars / мес.`;
  }

  function formatBankedDays(seconds) {
    const days = Math.floor(Number(seconds || 0) / 86400);
    if (days <= 0) return "";
    return `В запасе: ${days} дн. (запустятся после окончания подписки в сторе)`;
  }

  function renderStatusCard(user) {
    const isPremium = Boolean(user?.is_premium);
    const ent = user?.entitlement || {};
    const expiresLabel = formatDateRu(user?.premium_expires_at);
    const bankedLabel = formatBankedDays(ent.bonus_banked_seconds);
    const sources = Array.isArray(ent.sources)
      ? ent.sources.map((s) => SOURCE_LABELS[s] || s).filter(Boolean)
      : [];

    if (isPremium && ent.admin_bypass) {
      return `
        <div class="premium-status-card is-active">
          <div class="premium-status-top">
            <span class="premium-badge is-active">Активен</span>
            <span class="premium-status-source">Админ-доступ</span>
          </div>
          <div class="premium-status-title">Uni Box Premium</div>
          <div class="premium-status-sub">Бессрочный доступ для вашего аккаунта</div>
          ${bankedLabel ? `<div class="premium-status-banked">${escapeHtml(bankedLabel)}</div>` : ""}
        </div>
      `;
    }

    if (isPremium) {
      return `
        <div class="premium-status-card is-active">
          <div class="premium-status-top">
            <span class="premium-badge is-active">Активен</span>
            ${sources.length ? `<span class="premium-status-source">${escapeHtml(sources.join(", "))}</span>` : ""}
          </div>
          <div class="premium-status-title">Uni Box Premium</div>
          <div class="premium-status-sub">${expiresLabel ? `Действует до ${escapeHtml(expiresLabel)}` : "Подписка активна"}</div>
          ${bankedLabel ? `<div class="premium-status-banked">${escapeHtml(bankedLabel)}</div>` : ""}
        </div>
      `;
    }

    const expiredText = ent.state === "expired" && expiresLabel
      ? `Срок действия истёк ${escapeHtml(expiresLabel)}`
      : "Оформите подписку на нужный срок через Telegram Stars";

    return `
      <div class="premium-status-card">
        <div class="premium-status-top">
          <span class="premium-badge">${ent.state === "expired" ? "Истекла" : "Не активна"}</span>
        </div>
        <div class="premium-status-title">Uni Box Premium</div>
        <div class="premium-status-sub">${expiredText}</div>
      </div>
    `;
  }

  function renderPlans(state) {
    if (state.loadingPlans) {
      return `<div class="ios-empty-card" style="padding:26px 16px;">Загрузка тарифов...</div>`;
    }

    if (state.plansError) {
      return `
        <div class="ios-empty-card" style="padding:24px 16px;">
          <div style="font-size:14px;color:#fff;font-weight:600;margin-bottom:6px;">Не удалось загрузить тарифы</div>
          <div style="font-size:12px;margin-bottom:12px;">${escapeHtml(state.plansError)}</div>
          <button class="ios-pill-btn" id="btn-retry-plans" type="button" style="margin-top:0;">Повторить</button>
        </div>
      `;
    }

    const plans = Array.isArray(state.billingPlans) ? state.billingPlans : [];
    if (plans.length === 0) {
      return `<div class="ios-empty-card" style="padding:24px 16px;">Тарифы временно недоступны</div>`;
    }

    const selectedId = state.selectedPlanId || plans[0]?.id;

    return `
      <div class="plan-list">
        ${plans.map((plan) => {
          const isSelected = plan.id === selectedId;
          const stars = Number(plan.starsAmount || 0);
          const days = Number(plan.durationDays || 0);
          const perMonth = formatPerMonth(stars, days);
          const isYearly = plan.id === "premium_year";

          return `
            <button
              type="button"
              class="plan-card ${isSelected ? "is-selected" : ""}"
              data-plan-id="${escapeAttr(plan.id)}"
            >
              <div class="plan-card-left">
                <div class="plan-card-title-row">
                  <span class="plan-card-title">${escapeHtml(formatDurationLabel(days))}</span>
                  ${isYearly ? `<span class="plan-save-tag">Выгодно</span>` : ""}
                </div>
                <div class="plan-card-sub">
                  ${perMonth ? escapeHtml(perMonth) : `${days} дн. доступа ко всем функциям`}
                </div>
              </div>
              <div class="plan-card-price">
                <span class="plan-stars-num">${stars}</span>
                <span class="plan-stars-unit">Stars</span>
              </div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderBenefits(state) {
    const items = (state.premiumFeatures || []).filter((f) => f && f.is_active !== false);
    const list = items.length > 0
      ? items.slice(0, 8)
      : [
          { title: "Заметки к парам", description: "Личные пометки с оффлайн-сохранением и синхронизацией." },
          { title: "Прогресс семестра", description: "Учёт посещённых занятий и лимитов пропусков." },
          { title: "Мульти-расписание", description: "Одновременный просмотр нескольких групп или преподавателей." },
          { title: "Зачётка и посещаемость", description: "Учёт оценок, экзаменов и пропусков по семестрам." },
          { title: "Без промобаннеров", description: "Чистый главный экран в мобильном приложении." },
        ];

    return `
      <div class="ios-section-label">Что входит</div>
      <div class="capsule-stack">
        ${list.map((feat) => `
          <div class="capsule-row" style="padding:12px 14px;">
            <div class="capsule-row-left">
              <span class="capsule-row-icon" style="color:var(--ios-blue);"><span class="sf-icon" data-sf="checkmark.circle.fill"></span></span>
              <div>
                <div class="capsule-row-title">${escapeHtml(feat.title || "")}</div>
                ${feat.description ? `<div class="capsule-row-sub">${escapeHtml(feat.description)}</div>` : ""}
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderPromoSection(state) {
    if (!state.features?.premium_promo_codes) return "";
    const draft = escapeAttr(state.promoDraft || "");
    const busy = Boolean(state.redeemingPromo);

    return `
      <div class="ios-section-label">Промокод</div>
      <form class="promo-redeem-card" id="form-promo-redeem" autocomplete="off">
        <input
          type="text"
          id="input-promo-code"
          class="ios-control promo-input"
          placeholder="Введите код"
          value="${draft}"
          maxlength="64"
          autocapitalize="characters"
          spellcheck="false"
          ${busy ? "disabled" : ""}
        />
        <button
          type="submit"
          class="ios-pill-btn promo-apply-btn"
          id="btn-promo-redeem"
          ${busy ? "disabled" : ""}
        >${busy ? "..." : "Применить"}</button>
      </form>
      ${state.promoMessage ? `<div class="ios-alert ${state.promoMessageType === "success" ? "is-success" : "is-error"}" style="margin-top:8px;">${escapeHtml(state.promoMessage)}</div>` : ""}
    `;
  }

  function render(state) {
    const user = state.user || {};
    const plans = Array.isArray(state.billingPlans) ? state.billingPlans : [];
    const selectedPlan = plans.find((p) => p.id === state.selectedPlanId) || plans[0] || null;
    const tgBillingEnabled = Boolean(state.features?.premium_billing_telegram);
    const canPayInTelegram = UniBoxAPI.canOpenTelegramInvoice();
    const canCheckout = Boolean(selectedPlan && tgBillingEnabled && canPayInTelegram && !state.paying && !state.pollingEntitlement);

    let ctaHint = "";
    if (!tgBillingEnabled && !state.loadingPlans) {
      ctaHint = "Оплата через Telegram Stars сейчас отключена на сервере.";
    } else if (!canPayInTelegram) {
      ctaHint = "Для оплаты Stars откройте это мини-приложение внутри Telegram.";
    }

    return `
      <header class="ios-top-bar">
        <div>
          <h1 class="ios-screen-title">Premium</h1>
          <p class="ios-screen-sub">${escapeHtml(user.username ? `@${user.username}` : (user.email || "Uni Box"))}</p>
        </div>
      </header>

      ${renderStatusCard(user)}

      ${state.paymentMessage ? `<div class="ios-alert ${state.paymentMessageType === "success" ? "is-success" : "is-error"}">${escapeHtml(state.paymentMessage)}</div>` : ""}

      <div class="ios-section-label">Тарифы</div>
      ${renderPlans(state)}

      ${ctaHint ? `<div class="ios-alert" style="margin-top:12px;">${escapeHtml(ctaHint)}</div>` : ""}

      <button
        class="ios-pill-btn premium-pay-btn"
        id="btn-pay-stars"
        type="button"
        ${canCheckout ? "" : "disabled"}
      >
        ${state.paying
          ? "Создание счёта..."
          : state.pollingEntitlement
            ? "Проверка оплаты..."
            : selectedPlan
              ? `${user.is_premium ? "Продлить за" : "Оплатить"} ${Number(selectedPlan.starsAmount || 0)} Stars`
              : "Оплатить Stars"}
      </button>

      <p class="auth-footnote" style="margin-top:10px;">
        Подписка разовая (без автосписаний). После оплаты активируется автоматически на вашем аккаунте Uni Box.
      </p>

      ${renderPromoSection(state)}

      ${renderBenefits(state)}

      <div class="ios-footer-version">
        <button type="button" class="auth-link-btn" id="btn-premium-terms">Условия подписки Uni Box Premium</button>
      </div>
    `;
  }

  function bindEvents(container, state, handlers) {
    container.querySelectorAll(".plan-card[data-plan-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const planId = btn.getAttribute("data-plan-id");
        if (planId) {
          handlers.onSelectPlan(planId);
        }
      });
    });

    container.querySelector("#btn-retry-plans")?.addEventListener("click", () => {
      handlers.onRetryPlans();
    });

    container.querySelector("#btn-pay-stars")?.addEventListener("click", () => {
      handlers.onPay();
    });

    const promoInput = container.querySelector("#input-promo-code");
    promoInput?.addEventListener("input", () => {
      handlers.onPromoInput?.(promoInput.value);
    });

    container.querySelector("#form-promo-redeem")?.addEventListener("submit", (e) => {
      e.preventDefault();
      handlers.onRedeemPromo?.(promoInput?.value || "");
    });

    container.querySelector("#btn-premium-terms")?.addEventListener("click", () => {
      UniBoxAPI.openExternalUrl(UniBoxAPI.PREMIUM_TERMS_URL);
    });
  }

  return { render, bindEvents };
})();

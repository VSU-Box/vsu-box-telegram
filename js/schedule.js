const ScheduleView = (() => {
  const DAY_LABELS = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"];

  function parseMinutes(timeStr) {
    if (!timeStr || !timeStr.includes("-")) return null;
    const [startRaw, endRaw] = timeStr.split("-");
    const [sh, sm] = startRaw.trim().split(":").map(Number);
    const [eh, em] = endRaw.trim().split(":").map(Number);
    if ([sh, sm, eh, em].some(Number.isNaN)) return null;
    return {
      startStr: startRaw.trim(),
      endStr: endRaw.trim(),
      startMin: sh * 60 + sm,
      endMin: eh * 60 + em,
    };
  }

  function isLessonNow(dayDateISO, parsedTime) {
    if (!dayDateISO || !parsedTime) return false;
    const now = new Date();
    const todayISO = now.toISOString().slice(0, 10);
    if (dayDateISO !== todayISO) return false;
    const curMin = now.getHours() * 60 + now.getMinutes();
    return curMin >= parsedTime.startMin && curMin <= parsedTime.endMin;
  }

  function flattenLessons(dayObj) {
    if (!dayObj) return [];
    const list = [];
    if (Array.isArray(dayObj.slots)) {
      dayObj.slots.forEach((slot) => {
        (slot.lessons || []).forEach((l) => {
          if (!l.is_removed) {
            list.push({ ...l, time: l.time || slot.time });
          }
        });
      });
    } else if (Array.isArray(dayObj.lessons)) {
      dayObj.lessons.forEach((l) => {
        if (!l.is_removed) list.push(l);
      });
    }
    return list.sort((a, b) => {
      const ma = parseMinutes(a.time);
      const mb = parseMinutes(b.time);
      if (ma && mb) return ma.startMin - mb.startMin;
      return (a.number || 0) - (b.number || 0);
    });
  }

  function getWeekRangeLabels(weekOffset, days) {
    if (Array.isArray(days) && days.length >= 6 && days[0].date && days[5].date) {
      const start = new Date(days[0].date);
      const end = new Date(days[5].date);
      const sDay = String(start.getDate()).padStart(2, "0");
      const sMon = String(start.getMonth() + 1).padStart(2, "0");
      const eDay = String(end.getDate()).padStart(2, "0");
      const eMon = String(end.getMonth() + 1).padStart(2, "0");
      return {
        main: `${sDay}.${sMon} – ${eDay}.${eMon}`,
        sub: weekOffset === 0 ? "Текущая неделя" : `Неделя ${weekOffset > 0 ? "+" + weekOffset : weekOffset}`,
      };
    }
    return {
      main: weekOffset === 0 ? "Эта неделя" : `Неделя ${weekOffset > 0 ? "+" + weekOffset : weekOffset}`,
      sub: "Расписание",
    };
  }

  function renderNotConfigured(state) {
    const s = state.settings || {};
    const targetLabel = s.work_mode === "teacher"
      ? (s.teacher || "Преподаватель не выбран")
      : ([s.faculty_name, s.group_name].filter(Boolean).join(" • ") || "Группа не выбрана");

    return `
      <header class="ios-header">
        <div>
          <h1 class="ios-title">Расписание</h1>
          <p class="ios-subtitle">${escapeHtml(state.tenantName || "Uni Box")}</p>
        </div>
      </header>

      <div class="ios-empty">
        <div class="sf-icon" data-sf="slider.horizontal.3" style="width:32px;height:32px;margin:0 auto 10px;color:var(--ios-blue);"></div>
        <div style="font-size:18px;font-weight:700;color:#fff;margin-bottom:6px;">Режим не настроен</div>
        <div style="font-size:13px;margin-bottom:14px;">
          Текущий выбор: ${escapeHtml(targetLabel)}. Откройте настройки, чтобы выбрать вуз, факультет, группу или преподавателя.
        </div>
        <button class="ios-btn-primary" id="go-schedule-settings" type="button">Настроить расписание</button>
      </div>
    `;
  }

  function render(state) {
    const { weekOffset, selectedDay, scheduleData, settings } = state;

    if (state.loadingSchedule) {
      return `
        <header class="ios-header">
          <div>
            <h1 class="ios-title">Расписание</h1>
            <p class="ios-subtitle">${escapeHtml(state.tenantName || "Uni Box")}</p>
          </div>
        </header>
        <div class="ios-empty">Загрузка расписания...</div>
      `;
    }

    if (scheduleData && scheduleData.configured === false) {
      return renderNotConfigured(state);
    }

    const days = scheduleData?.days || [];
    const activeDay = days[selectedDay] || days[0] || { lessons: [], date: "" };
    const lessons = flattenLessons(activeDay);
    const weekLabels = getWeekRangeLabels(weekOffset, days);

    const numVisible = settings.lesson_num_visible !== false;
    const teacherVisible = settings.teacher_visible !== false;
    const coffeeBreakEnabled = settings.coffee_break !== false;
    const changeVisible = settings.change_lesson_visible !== false;

    const currentTarget = settings.work_mode === "teacher"
      ? settings.teacher
      : [settings.faculty_name, settings.group_name].filter(Boolean).join(" · ");

    const daysHtml = DAY_LABELS.map((label, idx) => {
      const dayItem = days[idx];
      let shortDate = dayItem?.shortDate || "";
      if (!shortDate && dayItem?.date) {
        const parts = dayItem.date.split("-");
        if (parts.length === 3) shortDate = `${parts[2]}.${parts[1]}`;
      }
      return `
        <button class="day-pill ${idx === selectedDay ? "is-active" : ""}" data-day="${idx}" type="button">
          <span class="day-pill-name">${label}</span>
          <span class="day-pill-date">${shortDate}</span>
        </button>
      `;
    }).join("");

    let cardsHtml = "";
    if (lessons.length === 0) {
      cardsHtml = `
        <div class="ios-empty">
          <div class="sf-icon" data-sf="moon.zzz" style="width:32px;height:32px;margin:0 auto 10px;color:var(--ios-blue);"></div>
          <div style="font-size:17px;font-weight:700;color:#fff;margin-bottom:4px;">Пар нет</div>
          <div style="font-size:13px;">На выбранный день занятий не запланировано</div>
        </div>
      `;
    } else {
      lessons.forEach((lesson, idx) => {
        if (idx > 0 && coffeeBreakEnabled) {
          const prevParsed = parseMinutes(lessons[idx - 1].time);
          const currParsed = parseMinutes(lesson.time);
          if (prevParsed && currParsed && currParsed.startMin - prevParsed.endMin > 45) {
            cardsHtml += `<div class="coffee-break">Перерыв на кофе</div>`;
          }
        }

        const parsed = parseMinutes(lesson.time);
        const nowActive = isLessonNow(activeDay.date, parsed);
        const subject = lesson.subject || lesson.clean_subject || "Занятие";
        const typeText = lesson.lesson_type || lesson.type || "";
        const classroom = lesson.classroom || "";
        const teacher = lesson.teacher || "";
        const photoUrl = lesson.teacher_photo || "";
        const hasChanges = Boolean(lesson.has_changes || lesson.change);

        cardsHtml += `
          <article class="lesson-card ${nowActive ? "is-now" : ""}">
            <div class="lesson-main">
              <div class="lesson-time-row">
                <span class="lesson-start">${parsed ? parsed.startStr : (lesson.time || "")}</span>
                ${parsed?.endStr ? `<span class="lesson-end">${parsed.endStr}</span>` : ""}
              </div>
              <h3 class="lesson-subject">${escapeHtml(subject)}</h3>
              ${classroom ? `
                <div class="lesson-meta">
                  <span class="sf-icon" data-sf="mappin.and.ellipse" style="width:14px;height:14px;"></span>
                  <span>${escapeHtml(classroom)}</span>
                </div>
              ` : ""}
              <div class="badges-row">
                ${nowActive ? `<span class="ios-badge">Сейчас</span>` : ""}
                ${numVisible && lesson.number ? `<span class="ios-badge">${lesson.number} пара</span>` : ""}
                ${typeText ? `<span class="ios-badge is-purple">${escapeHtml(typeText)}</span>` : ""}
                ${changeVisible && hasChanges ? `<span class="ios-badge is-orange">Изменено</span>` : ""}
              </div>
            </div>
            ${teacherVisible && teacher ? `
              <div class="lesson-teacher-col">
                <div class="lesson-avatar">
                  ${photoUrl
                    ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(teacher)}" />`
                    : `<span class="sf-icon" data-sf="person"></span>`
                  }
                </div>
                <span class="lesson-teacher-name">${escapeHtml(teacher)}</span>
              </div>
            ` : ""}
          </article>
        `;
      });
    }

    return `
      <header class="ios-header">
        <div>
          <h1 class="ios-title">Расписание</h1>
          <p class="ios-subtitle">${escapeHtml(currentTarget || state.tenantName || "Uni Box")}</p>
        </div>
        <div class="week-switcher">
          <button class="week-btn" id="prev-week" type="button" aria-label="Предыдущая неделя">
            <span class="sf-icon" data-sf="chevron.left" style="width:15px;height:15px;color:var(--ios-blue);"></span>
          </button>
          <div class="week-dates" id="reset-week" title="Вернуться на текущую неделю">
            <span class="week-dates-main">${weekLabels.main}</span>
            <span class="week-dates-sub">${weekLabels.sub}</span>
          </div>
          <button class="week-btn" id="next-week" type="button" aria-label="Следующая неделя">
            <span class="sf-icon" data-sf="chevron.right" style="width:15px;height:15px;color:var(--ios-blue);"></span>
          </button>
        </div>
      </header>

      <div class="days-strip">${daysHtml}</div>
      <div class="lessons-list">${cardsHtml}</div>

      <div class="ios-native-banner">
        <div>
          <div style="font-size:14px;font-weight:600;">Учёба, мультирасписание и заметки</div>
          <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">
            Доступны в нативном приложении Uni Box
          </div>
        </div>
        <button class="ios-native-link" id="open-native-schedule" type="button" style="background:none;border:0;cursor:pointer;font-family:inherit;">
          <span>Открыть</span>
          <span class="sf-icon" data-sf="arrow.up.right.square" style="width:16px;height:16px;"></span>
        </button>
      </div>
    `;
  }

  function bindEvents(container, state, onChange) {
    container.querySelector("#go-schedule-settings")?.addEventListener("click", () => {
      onChange({ activeTab: "settings" });
    });
    container.querySelector("#prev-week")?.addEventListener("click", () => {
      onChange({ weekOffset: state.weekOffset - 1 });
    });
    container.querySelector("#next-week")?.addEventListener("click", () => {
      onChange({ weekOffset: state.weekOffset + 1 });
    });
    container.querySelector("#reset-week")?.addEventListener("click", () => {
      if (state.weekOffset !== 0) onChange({ weekOffset: 0 });
    });
    container.querySelectorAll(".day-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-day"));
        onChange({ selectedDay: idx });
      });
    });
    container.querySelector("#open-native-schedule")?.addEventListener("click", () => {
      UniBoxAPI.openNativeApp();
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  return { render, bindEvents };
})();
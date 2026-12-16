const ScheduleView = (() => {
  const DAY_LABELS = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"];
  const TIME_ZONE = "Europe/Minsk";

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

  function getMinskNowParts(date = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);

    const map = {};
    for (const p of parts) {
      if (p.type !== "literal") map[p.type] = p.value;
    }

    const hour = Number(map.hour === "24" ? "0" : map.hour);
    const minute = Number(map.minute);
    return {
      isoDate: `${map.year}-${map.month}-${map.day}`,
      minutes: hour * 60 + minute,
    };
  }

  function isLessonNow(dayDateISO, parsedTime) {
    if (!dayDateISO || !parsedTime) return false;
    const minskNow = getMinskNowParts();
    if (dayDateISO !== minskNow.isoDate) return false;
    return minskNow.minutes >= parsedTime.startMin && minskNow.minutes <= parsedTime.endMin;
  }

  function isLessonRemoved(lesson) {
    return Boolean(lesson?.is_removed) || lesson?.change?.type === "removed";
  }

  function flattenLessons(dayObj) {
    if (!dayObj) return [];
    const list = [];
    if (Array.isArray(dayObj.slots)) {
      dayObj.slots.forEach((slot) => {
        (slot.lessons || []).forEach((l) => {
          if (!isLessonRemoved(l)) {
            list.push({ ...l, time: l.time || slot.time });
          }
        });
      });
    } else if (Array.isArray(dayObj.lessons)) {
      dayObj.lessons.forEach((l) => {
        if (!isLessonRemoved(l)) list.push(l);
      });
    }
    return list.sort((a, b) => {
      const ma = parseMinutes(a.time);
      const mb = parseMinutes(b.time);
      if (ma && mb) return ma.startMin - mb.startMin;
      return (a.number || 0) - (b.number || 0);
    });
  }

  function parseIsoParts(dateStr) {
    if (!dateStr || typeof dateStr !== "string") return null;
    const [y, m, d] = dateStr.split("-").map(Number);
    if (!y || !m || !d) return null;
    return {
      year: y,
      month: String(m).padStart(2, "0"),
      day: String(d).padStart(2, "0"),
    };
  }

  function getWeekRangeLabels(weekOffset, days) {
    if (Array.isArray(days) && days.length >= 6) {
      const first = parseIsoParts(days[0].date);
      const last = parseIsoParts(days[5].date);
      if (first && last) {
        return {
          top: `${first.day}.${first.month}`,
          bottom: `${last.day}.${last.month}.${last.year}`,
        };
      }
    }
    return {
      top: weekOffset === 0 ? "Эта неделя" : `${weekOffset > 0 ? "+" + weekOffset : weekOffset} нед.`,
      bottom: weekOffset === 0 ? "Текущая" : "Смещение",
    };
  }

  function formatLessonGroups(lesson) {
    if (Array.isArray(lesson.groups) && lesson.groups.length > 0) {
      return lesson.groups
        .map((g) => (typeof g === "string" ? g : (g?.name || g?.group_name || "")))
        .filter(Boolean)
        .join(", ");
    }
    return lesson.group_name || lesson.groups_text || "";
  }

  function render(state) {
    const { weekOffset, selectedDay, scheduleData, settings } = state;
    const range = getWeekRangeLabels(weekOffset, scheduleData?.days);

    if (state.loadingSchedule) {
      return `
        <header class="ios-top-bar">
          <div>
            <h1 class="ios-screen-title">Расписание</h1>
            <p class="ios-screen-sub">${escapeHtml(state.tenantName || "Uni Box")}</p>
          </div>
        </header>
        <div class="ios-empty-card">Загрузка расписания...</div>
      `;
    }

    if (scheduleData && scheduleData.configured === false) {
      return `
        <header class="ios-top-bar">
          <div>
            <h1 class="ios-screen-title">Расписание</h1>
            <p class="ios-screen-sub">${escapeHtml(state.tenantName || "Uni Box")}</p>
          </div>
        </header>
        <div class="ios-empty-card">
          <div class="sf-icon" data-sf="slider.horizontal.3" style="width:36px;height:36px;margin:0 auto 10px;color:var(--ios-blue);"></div>
          <div style="font-size:18px;font-weight:700;color:#fff;margin-bottom:6px;">Требуется настройка</div>
          <div style="font-size:13px;">Выберите вуз, факультет и группу или преподавателя в настройках.</div>
          <button class="ios-pill-btn" id="open-settings-from-empty" type="button">Открыть настройки</button>
        </div>
      `;
    }

    const days = scheduleData?.days || [];
    const activeDay = days[selectedDay] || days[0] || { lessons: [], date: "" };
    const lessons = flattenLessons(activeDay);

    const numVisible = settings.settings__lesson_num_visible !== false;
    const teacherVisible = settings.settings__teacher_visible !== false;
    const coffeeBreakEnabled = settings.settings__coffee_break !== false;
    const changeVisible = settings.settings__change_lesson_visible !== false;
    const isTeacherMode = settings.work_mode === "teacher";

    const subtitleText = isTeacherMode
      ? (settings.teacher || state.tenantName || "Uni Box")
      : ([settings.faculty_name, settings.group_name].filter(Boolean).join(" • ") || state.tenantName || "Uni Box");

    const daysHtml = DAY_LABELS.map((label, idx) => {
      const dayItem = days[idx];
      let shortDate = dayItem?.shortDate || "";
      if (!shortDate && dayItem?.date) {
        const parsedDate = parseIsoParts(dayItem.date);
        if (parsedDate) shortDate = `${parsedDate.day}.${parsedDate.month}`;
      }
      return `
        <button class="day-seg ${idx === selectedDay ? "is-selected" : ""}" data-day="${idx}" type="button">
          <span class="day-seg-title">${label}</span>
          <span class="day-seg-date">${shortDate}</span>
        </button>
      `;
    }).join("");

    let listHtml = "";
    if (lessons.length === 0) {
      listHtml = `
        <div class="ios-empty-card">
          <div class="sf-icon" data-sf="moon.zzz" style="width:40px;height:40px;margin:0 auto 10px;color:var(--ios-blue);"></div>
          <div style="font-size:20px;font-weight:800;color:#fff;margin-bottom:6px;">Здесь пусто</div>
          <div style="font-size:14px;">Пар на этот день нет. Отдыхайте!</div>
        </div>
      `;
    } else {
      lessons.forEach((lesson, idx) => {
        if (idx > 0 && coffeeBreakEnabled) {
          const prevParsed = parseMinutes(lessons[idx - 1].time);
          const currParsed = parseMinutes(lesson.time);
          if (prevParsed && currParsed && currParsed.startMin - prevParsed.endMin > 45) {
            listHtml += `
              <div class="coffee-divider">
                <span class="coffee-line"></span>
                <span class="coffee-capsule">
                  <span class="sf-icon" data-sf="cup.and.saucer" style="width:13px;height:13px;"></span>
                  <span>Перерыв на кофе</span>
                </span>
                <span class="coffee-line"></span>
              </div>
            `;
          }
        }

        const parsed = parseMinutes(lesson.time);
        const isNow = isLessonNow(activeDay.date, parsed);
        const subject = lesson.subject || lesson.clean_subject || "Занятие";
        const lessonTypeText = lesson.lesson_type_name || lesson.lesson_type || lesson.type || "";
        const classroom = lesson.classroom || "";
        const groupsText = isTeacherMode ? formatLessonGroups(lesson) : "";
        const metaLine = [classroom, groupsText].filter(Boolean).join(" • ");
        const teacher = lesson.teacher || "";
        const photoUrl = lesson.teacher_photo || "";
        const hasChanges = Boolean(lesson.has_changes || lesson.change);

        const targetBadge = lesson.target === "secondary"
          ? (scheduleData?.secondary?.title || "Доп.")
          : (lesson.target === "both" ? "Оба" : "");

        listHtml += `
          <article class="lesson-row-card">
            <div class="lesson-left">
              <div class="lesson-times">
                <span class="lesson-time-start">${parsed ? parsed.startStr : (lesson.time || "")}</span>
                ${parsed?.endStr ? `<span class="lesson-time-end">${parsed.endStr}</span>` : ""}
              </div>
              <h3 class="lesson-title">${escapeHtml(subject)}</h3>
              ${metaLine ? `<div class="lesson-room">${escapeHtml(metaLine)}</div>` : ""}
              <div class="pill-list">
                ${isNow ? `<span class="pill-tag">Сейчас</span>` : ""}
                ${numVisible && lesson.number ? `<span class="pill-tag">${lesson.number} пара</span>` : ""}
                ${lessonTypeText ? `<span class="pill-tag is-purple">${escapeHtml(lessonTypeText)}</span>` : ""}
                ${targetBadge ? `<span class="pill-tag">${escapeHtml(targetBadge)}</span>` : ""}
                ${changeVisible && hasChanges ? `<span class="pill-tag is-orange">Изменено</span>` : ""}
              </div>
            </div>

            ${teacherVisible && teacher ? `
              <div class="lesson-right">
                <div class="teacher-circle">
                  ${photoUrl
                    ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(teacher)}" />`
                    : `<span class="sf-icon" data-sf="person.fill" style="width:20px;height:20px;"></span>`
                  }
                </div>
                <span class="teacher-label">${escapeHtml(teacher)}</span>
              </div>
            ` : ""}
          </article>
        `;
      });
    }

    return `
      <header class="ios-top-bar">
        <div>
          <h1 class="ios-screen-title">Расписание</h1>
          <p class="ios-screen-sub">${escapeHtml(subtitleText)}</p>
        </div>
        <div class="week-controls">
          <button class="chevron-square-btn" id="week-prev" type="button" aria-label="Предыдущая неделя">
            <span class="sf-icon" data-sf="chevron.left" style="width:14px;height:14px;"></span>
          </button>
          <div class="week-range-box" id="week-reset" title="Вернуться на текущую неделю">
            <span class="week-range-top">${range.top}</span>
            <span class="week-range-bottom">${range.bottom}</span>
          </div>
          <button class="chevron-square-btn" id="week-next" type="button" aria-label="Следующая неделя">
            <span class="sf-icon" data-sf="chevron.right" style="width:14px;height:14px;"></span>
          </button>
        </div>
      </header>

      <div class="day-selector">${daysHtml}</div>
      <div class="schedule-stack">${listHtml}</div>

      <div class="ios-native-card">
        <div>
          <div class="ios-row-title">Учёба, мультирасписание и заметки</div>
          <div class="ios-row-desc">Доступны в приложении Uni Box для iOS и Mac</div>
        </div>
        <button class="ios-link-btn" id="open-native-btn" type="button">
          <span>Открыть</span>
          <span class="sf-icon" data-sf="arrow.up.right.square" style="width:16px;height:16px;"></span>
        </button>
      </div>
    `;
  }

  function bindEvents(container, state, onChange) {
    container.querySelector("#open-settings-from-empty")?.addEventListener("click", () => {
      onChange({ activeTab: "settings" });
    });
    container.querySelector("#week-prev")?.addEventListener("click", () => {
      onChange({ weekOffset: state.weekOffset - 1 });
    });
    container.querySelector("#week-next")?.addEventListener("click", () => {
      onChange({ weekOffset: state.weekOffset + 1 });
    });
    container.querySelector("#week-reset")?.addEventListener("click", () => {
      if (state.weekOffset !== 0) onChange({ weekOffset: 0 });
    });
    container.querySelectorAll(".day-seg").forEach((btn) => {
      btn.addEventListener("click", () => {
        onChange({ selectedDay: Number(btn.getAttribute("data-day")) });
      });
    });
    container.querySelector("#open-native-btn")?.addEventListener("click", () => {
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
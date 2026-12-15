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
      const year = end.getFullYear();
      return {
        top: `${sDay}.${sMon}–${eDay}.${eMon}`,
        bottom: `${year}`, }; } return { top: weekOffset === 0 ? "Эта неделя" : `${weekOffset > 0 ? "+" + weekOffset : weekOffset} нед.`,
      bottom: weekOffset === 0 ? "Текущая" : "Смещение",
    };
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
          <div class="sf-icon" data-sf="slider.horizontal.3" style="width:34px;height:34px;margin:0 auto 10px;color:var(--ios-blue);"></div>
          <div style="font-size:18px;font-weight:700;color:#fff;margin-bottom:6px;">Требуется настройка</div>
          <div style="font-size:13px;">Выберите вуз, факультет и группу или преподавателя в настройках.</div>
          <button class="ios-pill-btn" id="open-settings-from-empty" type="button">Открыть настройки</button>
        </div>
      `;
    }

    const days = scheduleData?.days || [];
    const activeDay = days[selectedDay] || days[0] || { lessons: [], date: "" };
    const lessons = flattenLessons(activeDay);

    const numVisible = settings.lesson_num_visible !== false;
    const teacherVisible = settings.teacher_visible !== false;
    const coffeeBreakEnabled = settings.coffee_break !== false;
    const changeVisible = settings.change_lesson_visible !== false;

    const subtitleText = settings.work_mode === "teacher"
      ? (settings.teacher || state.tenantName || "Uni Box")
      : ([settings.faculty_name, settings.group_name].filter(Boolean).join(" • ") || state.tenantName || "Uni Box");

    const daysHtml = DAY_LABELS.map((label, idx) => {
      const dayItem = days[idx];
      let shortDate = dayItem?.shortDate || "";
      if (!shortDate && dayItem?.date) {
        const parts = dayItem.date.split("-");
        if (parts.length === 3) shortDate = `${parts[2]}.${parts[1]}`;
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
          <div class="sf-icon" data-sf="moon.zzz" style="width:36px;height:36px;margin:0 auto 10px;color:var(--ios-blue);"></div>
          <div style="font-size:18px;font-weight:700;color:#fff;margin-bottom:4px;">Здесь пусто</div>
          <div style="font-size:13px;">Пар на этот день нет. Отдыхайте!</div>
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
        const lessonType = lesson.lesson_type || lesson.type || "";
        const classroom = lesson.classroom || "";
        const teacher = lesson.teacher || "";
        const photoUrl = lesson.teacher_photo || "";
        const hasChanges = Boolean(lesson.has_changes || lesson.change);

        listHtml += `
          <article class="lesson-row-card ${isNow ? "is-current" : ""}">
            <div class="lesson-left">
              <div class="lesson-times">
                <span class="lesson-time-start">${parsed ? parsed.startStr : (lesson.time || "")}</span>
                ${parsed?.endStr ? `<span class="lesson-time-end">${parsed.endStr}</span>` : ""}
              </div>
              <h3 class="lesson-title">${escapeHtml(subject)}</h3>${classroom ? `
                <div class="lesson-room">
                  <span class="sf-icon" data-sf="mappin.and.ellipse" style="width:14px;height:14px;color:var(--ios-blue);"></span>
                  <span>${escapeHtml(classroom)}</span>
                </div>
              ` : ""}
              <div class="pill-list">
                ${isNow ? `<span class="pill-tag">Сейчас</span>` : ""}
                ${numVisible && lesson.number ? `<span class="pill-tag">${lesson.number} пара</span>` : ""}
                ${lessonType ? `<span class="pill-tag is-purple">${escapeHtml(lessonType)}</span>` : ""}
                ${changeVisible && hasChanges ? `<span class="pill-tag is-orange">Изменено</span>` : ""}
              </div>
            </div>

            ${teacherVisible && teacher ? `
              <div class="lesson-right">
                <div class="teacher-circle">
                  ${photoUrl
                    ? `<img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(teacher)}" />`
                    : `<span class="sf-icon" data-sf="person.fill" style="width:22px;height:22px;"></span>`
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
          <div class="ios-row-desc">Полный функционал доступен в приложении Uni Box для iOS и Mac</div>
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
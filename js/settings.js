const SettingsView = (() => {
  const TOGGLES = [
    {
      key: "lesson_num_visible",
      title: "Номер пары",
      subtitle: "Показывать порядковый номер занятия",
      icon: "number",
    },
    {
      key: "teacher_visible",
      title: "Преподаватель",
      subtitle: "Отображать ФИО и фото преподавателя",
      icon: "person.2",
    },
    {
      key: "coffee_break",
      title: "Перерыв на кофе",
      subtitle: "Отмечать большие окна между парами",
      icon: "cup.and.saucer",
    },
    {
      key: "change_lesson_visible",
      title: "Изменения в расписании",
      subtitle: "Подсвечивать изменённые занятия",
      icon: "clock.arrow.circlepath",
    },
  ];

  function render(state) {
    const settings = state.settings || {};

    const rowsHtml = TOGGLES.map((item) => {
      const checked = settings[item.key] !== false;
      return `
        <div class="ios-row">
          <div class="ios-row-left">
            <div class="ios-row-icon">
              <span class="sf-icon" data-sf="${item.icon}" style="width:16px;height:16px;"></span>
            </div>
            <div>
              <div class="ios-row-title">${item.title}</div>
              <div class="ios-row-sub">${item.subtitle}</div>
            </div>
          </div>
          <label class="ios-switch">
            <input type="checkbox" data-setting="${item.key}" ${checked ? "checked" : ""} />
            <span class="ios-switch-slider"></span>
          </label>
        </div>
      `;
    }).join("");

    return `
      <header class="ios-header">
        <div>
          <h1 class="ios-title">Настройки</h1>
          <p class="ios-subtitle">Отображение в Telegram Mini App</p>
        </div>
      </header>

      <div class="ios-section-title">Расписание</div>
      <div class="ios-group">${rowsHtml}</div>

      <div class="ios-section-title">Полная версия</div>
      <div class="ios-group">
        <div class="ios-row">
          <div class="ios-row-left">
            <div class="ios-row-icon">
              <span class="sf-icon" data-sf="iphone.and.arrow.forward" style="width:16px;height:16px;"></span>
            </div>
            <div>
              <div class="ios-row-title">Нативное приложение Uni Box</div>
              <div class="ios-row-sub">Учёба, зачётка, посещаемость, мультирасписание, экспорт и Premium</div>
            </div>
          </div>
          <button class="ios-native-link" id="open-native-settings" type="button" style="background:none;border:0;cursor:pointer;font-family:inherit;">
            <span>Открыть</span>
            <span class="sf-icon" data-sf="chevron.right" style="width:14px;height:14px;"></span>
          </button>
        </div>
      </div>
    `;
  }

  function bindEvents(container, state, onSettingChanged, showToast) {
    container.querySelectorAll("input[data-setting]").forEach((input) => {
      input.addEventListener("change", async () => {
        const key = input.getAttribute("data-setting");
        const val = input.checked;
        const nextSettings = await UniBoxAPI.saveSetting(key, val);
        onSettingChanged(nextSettings);
        showToast("Сохранено");
      });
    });

    container.querySelector("#open-native-settings")?.addEventListener("click", () => {
      UniBoxAPI.openNativeApp();
    });
  }

  return { render, bindEvents };
})();
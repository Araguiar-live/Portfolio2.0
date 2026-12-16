function initSettingsList(root) {
  root.querySelectorAll('[role="switch"]').forEach((control) => {
    control.addEventListener("click", () => {
      const on = control.getAttribute("aria-checked") === "true";
      control.setAttribute("aria-checked", on ? "false" : "true");
    });
  });
}

document.querySelectorAll(".settings-list").forEach(initSettingsList);

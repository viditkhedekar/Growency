const copyStatus = document.querySelector("#copy-status");

document.querySelector(".commands").addEventListener("click", async (event) => {
  const button = event.target.closest(".copy-command");
  if (!button) return;
  const command = button.closest(".command-content").querySelector("code");
  const label = button.dataset.originalLabel ?? button.textContent;
  button.dataset.originalLabel = label;
  try {
    await navigator.clipboard.writeText(command.textContent);
    button.textContent = "Copied";
    copyStatus.textContent = "Copied to clipboard.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(command);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    button.textContent = "Text selected";
    copyStatus.textContent = "Command selected. Use your keyboard to copy it.";
  }
  clearTimeout(button.restoreLabel);
  button.restoreLabel = setTimeout(() => { button.textContent = label; }, 2400);
});

const tabs = [...document.querySelectorAll(".command-tabs [role=tab]")];

function selectTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.tabIndex = active ? 0 : -1;
    tab.setAttribute("aria-selected", active);
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", event => {
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const destination = tabs[destinations[event.key]];
    selectTab(destination);
    destination.focus();
  });
}

document.querySelector(".hero-agent-links").addEventListener("click", event => {
  const link = event.target.closest("[data-agent-tab]");
  if (link) selectTab(document.getElementById(link.dataset.agentTab));
});

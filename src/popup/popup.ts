const tabList = document.querySelector<HTMLUListElement>("#tab-list");
const tabCount = document.querySelector<HTMLParagraphElement>("#tab-count");
const selectAll = document.querySelector<HTMLInputElement>("#select-all");
const suspendButton =
    document.querySelector<HTMLButtonElement>("#suspend-button");

const selectedTabIds = new Set<number>();

async function showTabs() {
    if (!tabList || !tabCount || !selectAll || !suspendButton) {
        return;
    }

    const tabs = await chrome.tabs.query({ currentWindow: true });
    const suspendableTabs = tabs.filter(
        (tab) => tab.id !== undefined && !tab.active && !tab.discarded
    );

    tabCount.textContent = `${tabs.length} tabs in this window`;
    tabList.replaceChildren();

    for (const tab of tabs) {
        if (tab.id === undefined) {
            continue;
        }

        const item = document.createElement("li");
        const checkbox = document.createElement("input");
        const details = document.createElement("div");
        const title = document.createElement("strong");
        const address = document.createElement("span");

        checkbox.type = "checkbox";
        checkbox.checked = selectedTabIds.has(tab.id);
        checkbox.disabled = Boolean(tab.active || tab.discarded);
        checkbox.setAttribute("aria-label", `Select ${tab.title || "untitled tab"}`);

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                selectedTabIds.add(tab.id!);
            } else {
                selectedTabIds.delete(tab.id!);
            }

            updateControls(suspendableTabs);
        });

        title.textContent = tab.title || "Untitled tab";
        address.textContent = getHostname(tab.url);

        details.append(title, address);
        item.append(checkbox, details);

        if (tab.active) {
            const label = document.createElement("em");
            label.textContent = "Current tab";
            item.append(label);
        } else if (tab.discarded) {
            const label = document.createElement("em");
            label.textContent = "Already suspended";
            item.append(label);
        }

        tabList.append(item);
    }

    updateControls(suspendableTabs);
}

function updateControls(
    suspendableTabs: chrome.tabs.Tab[]
) {
    if (!selectAll || !suspendButton) {
        return;
    }

    selectAll.checked =
        suspendableTabs.length > 0 &&
        suspendableTabs.every(
            (tab) => tab.id !== undefined && selectedTabIds.has(tab.id)
        );

    suspendButton.disabled = selectedTabIds.size === 0;
}

function getHostname(url?: string): string {
    if (!url) {
        return "";
    }

    try {
        return new URL(url).hostname;
    } catch {
        return "";
    }
}

selectAll?.addEventListener("change", () => {
    if (!selectAll) {
        return;
    }

    void chrome.tabs.query({ currentWindow: true }).then((tabs) => {
        for (const tab of tabs) {
            if (tab.id === undefined || tab.active || tab.discarded) {
                continue;
            }

            if (selectAll.checked) {
                selectedTabIds.add(tab.id);
            } else {
                selectedTabIds.delete(tab.id);
            }
        }

        void showTabs();
    });
});

suspendButton?.addEventListener("click", async () => {
    if (!suspendButton) {
        return;
    }

    suspendButton.disabled = true;
    let suspendedCount = 0;

    for (const tabId of selectedTabIds) {
        try {
            const discardedTab = await chrome.tabs.discard(tabId);

            if (discardedTab) {
                suspendedCount += 1;
            }
        } catch {
            // The tab may have closed or become active before it could be suspended.
        }
    }

    selectedTabIds.clear();

    if (tabCount) {
        tabCount.textContent = `${suspendedCount} tabs suspended`;
    }

    await showTabs();
});

void showTabs();
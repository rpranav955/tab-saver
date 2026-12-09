# Tab Saver

Tab Saver is a browser extension for freeing memory by suspending tabs you choose. Suspended tabs stay visible in the tab strip and reload when opened.

## Features

- View and search tabs in the current window.
- Select inactive tabs individually or select all eligible tabs.
- Suspend selected tabs while keeping them in the tab strip.
- Pinned and active tabs are excluded from suspension.

> Suspending a tab reloads its page when reopened. Unsaved page state may be lost.

## Build and install

```bash
npm install
npm run build
```

Then load the `dist` folder as an unpacked extension:

1. Open `chrome://extensions` in Chrome or `brave://extensions` in Brave.
2. Turn on **Developer mode**.
3. Choose **Load unpacked** and select this project's `dist` folder.

## Screenshot

![Tab Saver popup screenshot](docs/screenshots/popup.png)

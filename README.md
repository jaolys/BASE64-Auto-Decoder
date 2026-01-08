# Auto Base64 Decoder & Link Detector 🔓

A lightweight extension for Chromium-based browsers (Chrome, Edge, Brave) that automatically detects, decodes, and interacts with Base64 strings on web pages.

Designed to streamline browsing on forums and communities like Reddit, where links are frequently shared in encoded formats to avoid automated filters.

## 🚀 Features

- **Automatic Detection:** Scans the page for Base64 strings without requiring user interaction.
- **Smart Decoding:** Displays the decoded text immediately next to the original code.
- **Link Detector:** If the decoded string is a URL (`http/https`), it generates a clickable `🔗` button that opens the link in a new tab.
- **Easy Copy:** If the output is plain text, it generates a `🔓` button that copies the content to your clipboard upon clicking.
- **Anti-Freeze Performance:** Optimized with `MutationObserver` logic to function smoothly on dynamic SPAs (Single Page Applications) like Reddit and Twitter without causing infinite loops or page lags.
- **Toggle Switch:** Includes an ON/OFF button in the extension menu to globally enable or disable functionality.

## 📦 How to Install (Manual)

Since this extension is not currently available on the Chrome Web Store, you can install it manually in developer mode (It takes about 30 seconds):

1. **Download** this repository as a ZIP file and extract it (or `git clone` it).
2. Open your browser and navigate to `chrome://extensions`.
3. In the top right corner, enable **Developer mode**.
4. Click the **Load unpacked** button.
5. Select the folder where you extracted the project files.
6. Done! The extension is now active.

## 🛠️ Technologies

- JavaScript (Vanilla)
- CSS3
- Chrome Extensions API (Manifest V3)

## 📝 License

This project is licensed under the MIT License. Feel free to use, modify, and distribute it.
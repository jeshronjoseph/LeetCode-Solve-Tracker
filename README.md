<p align="center">
  <img src="icons/icon128.png" alt="LeetCode Solve Tracker icon" width="96">
</p>

# LeetCode Solve Tracker

A Chrome and Edge extension that counts the unique LeetCode problems you got **Accepted** on between any two dates.

<img src="screenshots/calendar.png" alt="Date selection" width="320">

## Features

- Counts each problem once, however many times you submitted it
- Custom calendar in dd-mm-yyyy format, with future dates disabled
- Live progress showing how far back it has searched
- Clickable list of the solved problems
- Remembers your last selected dates

## Installation

### 1. Download

1. On this GitHub page, click the green **Code** button.
2. Click **Download ZIP**.
3. Right-click the downloaded file, choose **Extract All**, then **Extract**.

Do not load the ZIP itself. The browser needs the extracted folder.

### 2. Load the extension

1. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge).
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Select the extracted folder that directly contains `manifest.json`.

### 3. Choose where it appears

Open `manifest.json` and set `matches`:

- All LeetCode pages: `"https://leetcode.com/*"`
- Only your profile: `"https://leetcode.com/u/YOUR_USERNAME/"`

After any change, click the reload icon on the extension and refresh LeetCode.

## Usage

1. Log in to [LeetCode](https://leetcode.com).
2. Click the calendar icon in the bottom-right corner.
3. Pick the **From** and **To** dates.
4. Click **Count Unique Solved**.

<img src="screenshots/results.png" alt="Results" width="320">

## How it works

1. The extension requests your submission history from LeetCode's GraphQL endpoint, using your existing login.
2. LeetCode returns submissions **newest first**, 20 per request.
3. It reads backwards, page by page, until it passes your **From** date or runs out of history.
4. It keeps `Accepted` submissions within your range and removes duplicate problems.

It waits 900 ms between requests to avoid rate limits. Older ranges take longer, even short ones, because all newer submissions must be read first.

## Privacy

The extension talks only to LeetCode. It stores your two selected dates in your browser and sends nothing to any other server.

## Troubleshooting

| Problem | Fix |
|---|---|
| Icon does not appear | Check `matches` in `manifest.json`, reload the extension, refresh the page |
| HTTP 403 or 429 | Wait a few minutes, then retry |

## Disclaimer

This is an unofficial project, not affiliated with LeetCode. It may stop working if LeetCode changes its API.

## License

Released under the [MIT License](LICENSE).
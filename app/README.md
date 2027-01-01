# M.O.R.T.A.L.-42 Campaign Console

The console includes a character sheet, Artificer choices, a Unit 13 tracker, a searchable D&D session journal, and six illustrated story chapters.

[Open the private hosted console](https://mortal-42-campaign-console.pointyloom32.chatgpt.site).

## Install on your phone or iPad

- **iPhone or iPad:** Open the hosted console in Safari, then choose **Share → Add to Home Screen**. Enable **Open as Web App** if shown, and tap **Add**.
- **Android:** Open the hosted console in Chrome and choose **Install app** or **Add to Home screen**.

In **Story mode**, pick a chapter and tap **Read aloud** to hear it in your device's English voice. Each chapter also includes a transcript.

## Run locally

From this folder, start a static server with Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000). The app has no build step.

The level 3 starter build is editable. Set your table's ruleset and approved stats before play. The sheet and journal are stored in your browser. Use **Export backup** and **Import backup** to move them between the local and hosted versions or between devices.

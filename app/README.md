# M.O.R.T.A.L.-42 Campaign Console

The console includes a character sheet, Artificer choices, a Unit 13 tracker, and a searchable D&D session journal.

[Open the private hosted console](https://mortal-42-campaign-console.pointyloom32.chatgpt.site).

## Run locally

From this folder, start a static server with Python 3:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Then open [http://127.0.0.1:8000](http://127.0.0.1:8000). The app has no build step.

The level 3 starter build is editable. Set your table's ruleset and approved stats before play. The sheet and journal are stored in your browser. Use **Export backup** and **Import backup** to move them between the local and hosted versions or between devices.

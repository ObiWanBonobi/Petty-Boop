# Petty Boop

Compares your Instagram followers with the accounts you follow, and shows:

- who follows you, but you don't follow them
- who you follow, but they don't follow you

It works on computers and phones. There is no backend: the browser reads the
files itself, so they never leave your device.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install     # download the packages the app needs (once)
npm run dev     # start the app and open the address it prints
```

To try it on your phone, connect the phone to the same Wi-Fi, run
`npm run dev -- --host`, and open the "Network" address on the phone.

No export at hand? Use the made-up files in [`samples`](samples).

| Command         | What it does                                       |
| --------------- | -------------------------------------------------- |
| `npm test`      | Runs the automated tests                           |
| `npm run lint`  | Looks for common mistakes in the code              |
| `npm run build` | Checks the types and builds the site into `dist/`  |

## Which files it reads

In Instagram, request a download of your information. Choose **JSON** as the
format and **All time** as the date range. With a shorter range, older followers
are missing from the file and wrongly show up as not following you.

| File                | Shape                              | Where the name is           |
| ------------------- | ---------------------------------- | --------------------------- |
| `followers_1.json`  | a list                             | `string_list_data[0].value` |
| `following.json`    | `{ "relationships_following": [] }` | `title`                     |

If you have several followers files (`followers_2.json` and so on), select them
all at once. Simple lists such as `["anna", "ben"]` or `[{ "username": "anna" }]`
work too.

Only names are compared. Capitals, dates and links are ignored.

## Where things are

```
src/
  App.tsx                    the page: remembers the files and the result
  index.css                  all styling
  components/FileCircle.tsx  one circle where you add a file
  components/ResultList.tsx  one list of names
  lib/readListFiles.ts       reads the chosen files and joins them
  lib/parseAccounts.ts       finds the names in the JSON
  lib/compareAccounts.ts     compares the two lists
```

The files in `lib` don't use React, so they can be tested without a browser.

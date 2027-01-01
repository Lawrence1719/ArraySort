# ArraySort

Open [index.html](index.html) in a browser. There is no application build or server.

Enter comma-separated values and press **Enter** or **Add Element**. Choose the direction, then select **Sort Now**. Try `item10, 1e2, item2, 2, -2.5`. Ascending order is `-2.5, 2, 1e2, item2, item10`.

Finite numbers sort by value, retaining the spelling you entered. Text follows numbers in ascending order and uses the browser's locale with numeric comparison, so `item2` comes before `item10`. Descending reverses the two groups and their sort direction. Changing direction or editing the list clears the previous result.

## Browser checks

With Node.js 24 and npm, run from the repository root:

```sh
npm install --no-save --package-lock=false playwright@1.65.2
npx playwright install chromium
node --test tests/sorting.test.cjs
```

The tests use the local HTML file and check mixed ordering, stale results, keyboard removal and empty-list feedback.

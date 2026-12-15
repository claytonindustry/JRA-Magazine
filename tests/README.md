# Tests

Playwright, driving the real `index.html` in a real browser. Nothing is
asserted that was not measured: a test opens the page, does what a
person would do, and prints what it found.

    tests/run.sh              build and run everything
    tests/run.sh paste        only the tests whose name matches
    node tests/paste.js tests/t.html      one, with its full output

`build.py` makes `tests/t.html` from `index.html`, changing three
things and nothing else: the database becomes an in-memory tree the
test can read and write, `restoreSession` comes up signed in as a
listed owner with a proved address, and a hook at the end of the script
hands the test the functions it needs by name. `t.html` is a build
artifact and is not committed.

If `build.py` stops finding what it swaps it says so and stops, rather
than silently testing a page that was never changed.

| test | what it is about |
|---|---|
| `boot` | the page comes up signed in, with nothing thrown |
| `paste` | paragraphs out of a PDF and out of a layout program |
| `htmlpaste` | the HTML the clipboard carries, `<br>`s and all |
| `roundtrip` | an article published and read back keeps its fields |
| `curation` | the gallery and icons survive a change of host |
| `publish` | publishing writes what a reader needs |
| `unpublish` | and taking it down removes all of it, translations too |
| `reader` | the shelf, an issue, an article, the photographs |
| `settings` | settings is a tab; the plumbing folds away |
| `magsettings` | page design folds in the magazine's window |
| `gallerysize` | a tile asks for a file the size it is drawn |
| `spaces` | a space somebody typed reaches the page |
| `capwords` | captions, credits and gallery lines carry markup, marks and a size |
| `capfields` | every box where words are written has the marks above it |
| `linebreak` | Shift+Enter, typed for real, and still there after a redraw |
| `blocks` | an empty block is a space; Enter in a photograph makes a paragraph |

`pdf-sample.txt` is a real column of the magazine, copied out of the
PDF exactly as a reader's PDF viewer hands it over. It is the thing the
paragraph splitter was built against.

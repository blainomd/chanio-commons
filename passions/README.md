# Passions

One folder for each passion. Everything given on a passion sits in its folder, one file per checked answer, so the
people who follow it build one place together.

- **Read** any folder. Your own chanio matches the answers to your notes on your own device. Which passions you follow
  never leaves it.
- **Add** an answer: `node tools/propose.mjs … --passion <key>` writes `passions/<key>/<id>.json`. In the browser, open
  the folder on GitHub and choose Add file: GitHub makes your own copy and offers to open the pull request. No invite is
  needed, only a GitHub account.
- **Start** a passion: the same command with a new key makes the folder and its README. Or add a folder with a
  `README.md` that says what the passion is. A key is lower-case words joined by hyphens, up to four, and never a name,
  health, a price or a venture. Add its Wikidata item where one exists: `--passion open-data@Q309901`.
- **Copy it and go your own way.** The answers are CC0, so anyone may take a folder anywhere, with no permission and no
  credit needed. `git subtree split --prefix passions/<key> -b <key>` gives you a branch with only that folder's history.

What the check holds, on every pull request (`node tools/check.mjs`):

- an answer about a passion sits in that passion's folder and nowhere else;
- a folder holds its README and its own passion's answers, nothing else;
- the folder's name passes the same passion-key rule as the answers;
- every answer passes the same rules as any other, and no answer appears twice anywhere in the repo.

Nothing is ranked here: no folder is bigger, better or first. A passion with one answer is as much a passion as one with
a thousand.

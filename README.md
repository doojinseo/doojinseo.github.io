# Jinseo Doo

[Open the blog](https://doojinseo.github.io/) · [Journal](https://doojinseo.github.io/#dex) · [About](https://doojinseo.github.io/#profile) · [Changelog](https://doojinseo.github.io/#logs)

A personal journal for writing, photos and music. Browse by clicking a folder or typing a command at the prompt.

## Explore

| Command | What it opens |
| --- | --- |
| `cd journal` | Posts, search, tags and mobile reading mode |
| `cat 0` | The oldest journal entry |
| `cd music` | Tracks collected from public posts |
| `cd guestbook` | The guestbook |
| `cd dontpress` | A shared timer with one reset per browser every 24 hours |
| `cat about.md` | Profile and a year of writing activity |
| `cat changelog.txt` | Site updates, the first public post and every tenth post |
| `theme` | Switch between Modern, Light, Classic and Ubuntu |
| `help` | Available commands and keyboard shortcuts |

## Publishing

The owner signs in with GitHub and opens the editor with `vim`. The editor supports Markdown, live previews, focus mode, image uploads, cover cropping and music embeds. Browser drafts are local. Published posts and attachments use the connected database and storage.

Readers can leave comments with a nickname and password. The owner can moderate comments and manage posts, notifications and visitor statistics. Database permissions enforce owner access.

## Repository

- `index.html` contains the views, navigation, journal logic and release log.
- `bash.js`, `bash.css` and `term.css` provide the terminal interface.
- `writing.*`, `reading.*` and `press.*` handle the editor, mobile reading mode and shared timer.
- `_posts/` contains legacy Jekyll pages. The current journal loads published entries from the database.

GitHub Pages builds the repository root on `main` with Jekyll. Revert a deployment commit to roll back the interface. Database content and storage have a separate lifecycle.

## Credits

[JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), [D2Coding](https://github.com/naver/d2codingfont), [DungGeunMo](https://github.com/Dalgona/DungGeunMo), [Marked](https://github.com/markedjs/marked) and [DOMPurify](https://github.com/cure53/DOMPurify).

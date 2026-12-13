# Abdullah Muhammad Aslam — Portfolio

A single-page personal portfolio built with HTML5, CSS3 and vanilla JavaScript (ES6).
No frameworks, no build step. Any static host can serve the folder as it is.

Live site: <https://abdullahmuhammadaslam.vercel.app>
Repository: <https://github.com/abdullah-muhammad-aslam/portfolio>

## Structure

```
index.html
css/style.css
js/script.js
assets/images/        photo.jpeg and project placeholders
assets/icons/         favicon
assets/resume/        Abdullah_Resume.pdf
README.md
```

## Preview locally

Open `index.html` in a browser, or from this folder run:

```
php -S 127.0.0.1:8099
```

Then open <http://127.0.0.1:8099/>.

## Link and image config

All external links, project URLs, statuses and image paths live in one object at the
top of `js/script.js`: `CONFIG`. Set a value only when the real link or file exists.
An empty string keeps the visible "coming soon" placeholder.

| Key | Current value | Notes |
| --- | --- | --- |
| `CONFIG.links.email` | `officalabdullahdev@gmail.com` | Becomes a `mailto:` link. |
| `CONFIG.links.whatsapp` | `923321745604` | Becomes `https://wa.me/923321745604`. The page shows `0332 174 5604`. |
| `CONFIG.links.linkedin` | `https://www.linkedin.com/in/abdullah-muhammad-aslam1` | Opens in a new tab. |
| `CONFIG.links.github` | `https://github.com/abdullah-muhammad-aslam` | Opens in a new tab. |
| `CONFIG.links.instagram` | `https://www.instagram.com/officialabdullah.dev/` | Opens in a new tab. |
| `CONFIG.links.resume` | `assets/resume/Abdullah_Resume.pdf` | Downloads from the hero. |
| `CONFIG.images.profile` | `assets/images/photo.jpeg` | Square photo, cropped to a 4:5 frame. |
| `CONFIG.images.projects[1-5]` | empty | Placeholders show until set. 16:10 screenshots work best. |
| `CONFIG.projects[1-5].live` | empty | "View Project" stays disabled until set. |
| `CONFIG.projects[1-5].repo` | empty | "GitHub" stays disabled until set. |
| `CONFIG.projects[1-5].status` | empty | Hidden by default. |
| `FORM_ENDPOINT` | `https://formsubmit.co/ajax/officalabdullahdev@gmail.com` | Empty means "form not connected". |

## Contact form

The form sends its message with FormSubmit, a form service that needs no server code.
This is why it works on Vercel, which cannot run PHP.

- `js/script.js` posts the fields to
  `https://formsubmit.co/ajax/officalabdullahdev@gmail.com` as JSON, with the
  `Content-Type: application/json` and `Accept: application/json` headers.
- The body holds `name`, `email`, `subject`, `message`, an email subject in
  `_subject`, and the hidden `_honey` spam field. The field is invisible and has
  `tabindex="-1"`, so people never fill it. A bot that does fill it is dropped.
- The form checks all four fields before sending. The typed text stays if sending
  fails, and the button is disabled while a send is in progress, so a double click
  cannot send twice.
- Success shows only when FormSubmit answers with `"success": "true"`. FormSubmit
  answers `"success": "false"` with HTTP 200 for most problems, so the code compares
  the string and does not trust the status code alone.
- If the reply says the form needs activation, the message is not sent. The visitor
  sees the error text and the email address instead.

To point the form at another inbox, change the address in two places: `FORM_ENDPOINT`
in `js/script.js`, and the form `action` in `index.html` (the no-JavaScript fallback).
Keep the spelling exact and use the same address in both.

### First-time setup (one time only)

1. Submit one message on the live site, or send any test message through the form.
2. FormSubmit sends an email to `officalabdullahdev@gmail.com` with an activation
   link.
3. Open that email and click the link. Until you do, every message is refused, and
   the page says "The form is not active yet".
4. Send one real message and check the inbox and the spam folder.

FormSubmit keeps no account login and needs no API key. The address in the endpoint
receives the messages, so treat it as public.

## Placeholders left to replace

- Project screenshots: `assets/images/project-1.jpg` … `project-5.jpg`, then set
  `CONFIG.images.projects`
- Project live URLs, repository URLs and optional status labels
- Learning journey years: each year field shows "Year" and is editable in the page
- Canonical URL, `og:url` and `og:image` in `index.html`: commented out until known
- `assets/images/profile-placeholder.svg` and the project SVGs are now unused by the
  site and can be deleted once screenshots exist

## Notes

- Skill and UI icons are neutral line icons, drawn as one inline SVG sprite in
  `index.html`. This keeps the page working from any host with no extra requests.
- Section colours, type and spacing follow the CSS variables at the top of `css/style.css`.
- Content is visible without JavaScript. The mobile menu, smooth scrolling, reveal
  animation, back-to-top button, active link, the real links and the form checks
  need JavaScript.
- Without JavaScript the form posts to FormSubmit's normal URL and shows FormSubmit's
  own page.

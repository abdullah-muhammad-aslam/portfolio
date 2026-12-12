# Abdullah Muhammad Aslam — Portfolio

A single-page personal portfolio built with HTML5, CSS3 and vanilla JavaScript (ES6).
No frameworks, no build step. Open `index.html` or serve the folder from any static host.

## Structure

```
index.html
css/style.css
js/script.js
contact.php           contact form endpoint
mail-config.example.php  template for the private mail settings
mail-config.php       your real mail settings (create it, not committed)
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
| `FORM_ENDPOINT` | `contact.php` | Empty means "form not connected". |

## Contact form

The form posts to `contact.php`, a small PHP script in this folder. It needs PHP, so
open the site from a PHP server (XAMPP, or any PHP host), not by double-clicking
`index.html`.

What `contact.php` does:

- Accepts `POST` only.
- Checks all four fields again on the server.
- Ignores bots that fill the hidden `website` field.
- Sends the message to `RECIPIENT_EMAIL` at the top of the file (currently
  `officalabdullahdev@gmail.com`) and sets `Reply-To` to the visitor.
- Answers with JSON: `ok`, field `errors`, or a plain `message` in English.

`js/script.js` shows "Sending…", then the success message, or the server's field
errors with focus on the first one. The typed text stays when sending fails.

### Two ways to send

**1. Host mail (default).** With no `mail-config.php`, the script uses PHP `mail()`.
On most PHP hosting (cPanel, Plesk, many VPS) this works out of the box. On XAMPP for
Windows it does not, because no mail server runs on the machine.

**2. Your own mailbox (works everywhere).** The mail password does not go in
`contact.php`. It goes in a separate file, `mail-config.php`, in this folder:

1. Copy `mail-config.example.php` and name the copy `mail-config.php`.
2. Fill in your mailbox details:

```php
return array(
    'host' => 'smtp.gmail.com',
    'port' => 587,
    'secure' => 'tls',  // 'tls' = STARTTLS on 587, 'ssl' = direct TLS on 465
    'user' => 'your.address@gmail.com',
    'pass' => 'the 16 character app password',
    'from' => ''        // empty = 'user'
);
```

3. Send one real message from the site. Check the inbox and the spam folder.

`mail-config.php` is listed in `.gitignore`, so git never takes it. Keep it off any
shared copy of the site. The file prints nothing when opened in a browser, and the
password is only used inside `contact.php`.

Without `mail-config.php`, nothing breaks: the form uses `mail()` again. If your
host already sends mail, use method 1 and do not create the file.

For Gmail: turn on 2-Step Verification, create an App Password, and use that as
`pass` (not the normal account password). Many hosts also accept port 465 with
`'secure' => 'ssl'`.

If sending fails, the visitor sees "The message could not be sent" with your email
address, and the server log gets the mail server's reason. The form never says it
succeeded unless the mail server accepted the message.

No secret keys are used by the page itself. The form blocks double submission, and
validation still works in the browser when the server is not available.

## Placeholders left to replace

- The inbox in `contact.php` (`RECIPIENT_EMAIL`), if it changes
- `mail-config.php` (copy of `mail-config.example.php`) if you send through your own
  mailbox instead of the host's own mail. Never commit this file.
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

# Tivya (An idiot in motion) — CMS-enabled website

This version keeps the retro blue design and adds a private content dashboard at `/admin/` using Decap CMS.

## Important: how publishing works

For the dashboard to save changes, the site must be connected to a GitHub repository and deployed from that repository through Netlify. A one-time drag-and-drop deploy by itself is not enough for this editing workflow.

## One-time setup

1. Create or sign in to a GitHub account.
2. Create a **new private repository** named `tivya-in-motion` (or another name).
3. Upload the contents of this folder to the repository. Make sure `index.html`, `admin/`, `content/`, `style.css`, `script.js`, and `netlify.toml` are at the repository's top level.
4. In Netlify, choose **Add new project / Import from Git**, connect GitHub, select the repository, and deploy. Use `.` as the publish directory if Netlify asks for one; there is no build command.
5. In your Netlify project, open **Integrations** or **Project configuration → Identity** (the wording may vary), enable Netlify Identity, and set registration to **Invite only**.
6. In the Identity area, invite the email address you want to use to log in. Accept the invitation and set up your login.
7. In the same Identity settings, enable **Git Gateway**.
8. Visit `https://YOUR-SITE.netlify.app/admin/` and log in.

Netlify and Decap CMS menus can change. If the dashboard labels differ, use the official Decap CMS Netlify authentication guide:
https://decapcms.org/docs/choosing-a-backend/

## How you'll use it

- Open `https://YOUR-SITE.netlify.app/admin/`
- Log in.
- Choose **STEM Projects**, **Learning Journal**, **Random Thoughts**, or **About & Now Page**.
- Add or edit entries, then click **Publish**.
- Netlify will automatically redeploy the public website after the saved content change.

## Privacy notes

- The `/admin/` address is not secret; access is protected by the login service.
- Keep Identity registration set to **Invite only**. Do not share your login details.
- Anything you publish in the public website is visible to anyone.
- Do not publish your home address, private phone number, school timetable, personal documents, or other information you want to keep private.
- The contact email field is optional and starts blank.

## Files

- `index.html`, `style.css`, `script.js` — public website.
- `admin/` — Decap CMS dashboard and its configuration.
- `content/` — the content the dashboard edits.
- `images/uploads/` — images uploaded through the dashboard.


## Changing colours and fonts

In `/admin/`, open **About & Now Page → Site details → Design settings**.
You can change the background, text, accent and highlight colours using six-digit
hex codes (for example `#DDEBFA`) and choose display/body fonts from the dropdowns.
Save and publish; the public website applies the settings automatically.

The design settings change the main page background, text and heading/body fonts.
A full layout redesign, new animations or moving sections still requires changing
the website files.


## Latest content updates

- Removed the "Ideas for a better world" project card.
- Replaced random thoughts with exactly two quotes.

- The project card is titled **Other Projects**; the separate 'Ideas for a better world' card has been removed.
- No resume is included in this version. A new resume can be added when supplied.

- Added a separate **Leadership & Experiences** section, beginning with the Kennedy-Lugar Youth Exchange and Study (YES) Program entry. Add more experiences through the matching dashboard collection.

# Opening this site from NotesHub

After you sign in on NotesHub, the chat can send you straight here ("Our World") with no second login.
You and her each use your own NotesHub account. NotesHub decides who is the admin (you) and who is her.

## How it works (so you can trust it)
1. NotesHub makes a signed note that lasts 60 seconds and works once.
2. The browser carries it after the # in the address (so it is never sent to a server or saved in logs).
3. This site's `/api/auth/sso` checks the note with the shared `SSO_SECRET` and hands back its normal login.

## Settings
Backend (Render / Railway) - add `SSO_SECRET`: a long random string (24+ characters). It must be EXACTLY the same
value as `SSO_SECRET` on the NotesHub server. Do not reuse JWT_SECRET.

Frontend (Vercel) - optional `VITE_CHAT_URL`: your NotesHub address (no trailing slash). It adds a "Chat" link
back to NotesHub in the menu.

NotesHub server (Render) - add:
| Name | Value |
|---|---|
| LOVE_SITE_URL | this site's address, e.g. https://our-world.vercel.app (no trailing slash) |
| SSO_SECRET | the same value as above |
| LOVE_ADMIN_ID | the NotesHub login ID that is YOU (admin). The other NotesHub account becomes her. |

## Safety changes made in this version
- Admin password now comes only from `ADMIN_PASSWORD` (it used to be written in the code). Fewer than 8 characters = password login is off.
- Her two answers must be set in the settings; no defaults are kept in the code.
- Wrong passwords / answers lock guessing out for 15 minutes.
- CORS only allows your exact website address.
- Books need a login (adding / deleting needs admin). "Delete forever" needs a login.

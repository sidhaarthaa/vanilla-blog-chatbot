# Chatbot -> Google Sheets Setup

## 1. Create the Google Sheet
1. Open Google Sheets and create a new sheet.
2. Rename the tab to `Leads` (or update `SHEET_NAME` in script).

## 2. Add Apps Script
1. In the sheet, go to `Extensions > Apps Script`.
2. Replace default code with content from:
   - `vanilla/google-sheets-apps-script.gs`
3. Save.

## 3. Deploy as Web App
1. Click `Deploy > New deployment`.
2. Type: `Web app`.
3. Execute as: `Me`.
4. Who has access: `Anyone`.
5. Deploy and copy the Web app URL.

## 4. Add URL to site pages
Update the meta tag in these files:
- `vanilla/blog.html`
- `vanilla/post.html`
- `vanilla/about.html`

Find:
```html
<meta name="chatbot-sheets-webhook" content="PASTE_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE" />
```

Replace `PASTE_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE` with your deployed Apps Script URL.

## 5. Test
1. Open site.
2. Open chatbot (bottom-right `Chat`).
3. Submit name, email, phone.
4. Verify row appears in your `Leads` sheet.

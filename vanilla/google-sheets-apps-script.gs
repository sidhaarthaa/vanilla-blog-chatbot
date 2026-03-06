const SHEET_NAME = "Leads";

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Timestamp", "Name", "Email", "Phone", "Page", "User Agent"]);
  }

  const params = e && e.parameter ? e.parameter : {};
  const timestamp = params.timestamp || new Date().toISOString();
  const name = params.name || "";
  const email = params.email || "";
  const phone = params.phone || "";
  const page = params.page || "";
  const userAgent = params.userAgent || "";

  sheet.appendRow([timestamp, name, email, phone, page, userAgent]);

  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

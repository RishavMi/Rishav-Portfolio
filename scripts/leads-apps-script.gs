/**
 * Google Apps Script web app for rishavmishra.com leads.
 *
 * Setup:
 * 1. Create a Google Sheet with a tab named Leads.
 * 2. Extensions → Apps Script, paste this file, save.
 * 3. Project Settings → Script properties:
 *      LEADS_SHEET_SECRET = a long random string
 * 4. Deploy → New deployment → Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 5. Copy the web app URL into Vercel as LEADS_SHEET_WEBHOOK_URL.
 * 6. Put the same secret into Vercel as LEADS_SHEET_SECRET.
 *
 * The site POSTs JSON. This script checks the shared secret, writes a header
 * row if needed, then appends one row per submission. Follow-up form steps
 * append a second row linked by the lead ID in the message column.
 */

const HEADERS = [
  'timestamp',
  'source',
  'name',
  'email',
  'phone',
  'company',
  'website',
  'timezone',
  'meeting window',
  'service interest',
  'message',
  'quiz answers',
  'top opportunities',
  'UTM source',
  'UTM medium',
  'UTM campaign',
  'referrer',
  'page',
]

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  )
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  return spreadsheet.getSheetByName('Leads') || spreadsheet.getSheets()[0]
}

function ensureHeaders_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS)
    sheet.setFrozenRows(1)
  }
}

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}')
    const expected = PropertiesService.getScriptProperties().getProperty('LEADS_SHEET_SECRET') || ''
    if (!expected || data.secret !== expected) {
      return jsonResponse({ ok: false, error: 'unauthorized' })
    }

    const sheet = getSheet_()
    ensureHeaders_(sheet)
    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.source || '',
      data.name || '',
      data.email || '',
      data.phone || '',
      data.company || '',
      data.website || '',
      data.timezone || '',
      data.meetingWindow || '',
      data.serviceInterest || '',
      data.message || '',
      data.quizAnswers || '',
      data.topOpportunities || '',
      data.utmSource || '',
      data.utmMedium || '',
      data.utmCampaign || '',
      data.referrer || '',
      data.page || '',
    ])

    return jsonResponse({ ok: true })
  } catch (error) {
    return jsonResponse({ ok: false, error: String(error) })
  }
}

function doGet() {
  return jsonResponse({ ok: true, service: 'rishavmishra-leads' })
}

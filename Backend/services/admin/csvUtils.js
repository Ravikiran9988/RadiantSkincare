/**
 * Escapes CSV fields and protects against spreadsheet formula injection
 * (OWASP: prefix values beginning with =, +, -, @, tab, or CR).
 */
function sanitizeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildSafeCsv(headers = [], rows = []) {
  const headLine = headers.map(sanitizeCsvCell).join(',');
  const bodyLines = rows.map((row) =>
    headers.map((h) => sanitizeCsvCell(row[h])).join(',')
  );
  return [headLine, ...bodyLines].join('\n');
}

module.exports = {
  sanitizeCsvCell,
  buildSafeCsv,
};

export function cleanString(value, maxLength = 200) {
  if (typeof value !== 'string') {
    return '';
  }
  // Remove ASCII control characters except standard space, then collapse excessive whitespace
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function cleanMultilineString(value, maxLength = 500) {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

export function stripHeaderInjection(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function escapeHtml(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

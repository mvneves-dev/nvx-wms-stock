export function downloadCsv(filename: string, headers: readonly string[], rows: readonly (readonly (string | number | boolean | null | undefined)[])[]): void {
  const escapeCell = (value: string | number | boolean | null | undefined): string => {
    const text = value == null ? '' : String(value)
    return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  const content = `\uFEFF${[headers, ...rows].map(row => row.map(escapeCell).join(';')).join('\r\n')}`
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob)
  const link = document.createElement('a'); link.href = url; link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`; link.click(); URL.revokeObjectURL(url)
}

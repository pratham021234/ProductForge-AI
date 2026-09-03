export function exportToJson(data: any, filename: string) {
  const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
    JSON.stringify(data, null, 2)
  )}`;
  const link = document.createElement('a');
  link.href = jsonString;
  link.download = `${filename}.json`;
  link.click();
}

export function exportToCsv(headers: string[], rows: any[][], filename: string) {
  const csvContent =
    'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const link = document.createElement('a');
  link.href = encodeURI(csvContent);
  link.download = `${filename}.csv`;
  link.click();
}

export function printToPdf() {
  window.print();
}

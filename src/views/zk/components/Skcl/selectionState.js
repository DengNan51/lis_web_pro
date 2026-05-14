export const findRowById = (rows, rowId) => {
  if (!Array.isArray(rows) || rowId === null || rowId === undefined || rowId === "") {
    return null;
  }

  return rows.find((row) => String(row?.id) === String(rowId)) || null;
};

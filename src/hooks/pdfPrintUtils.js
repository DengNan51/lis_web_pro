export const getPrintCopies = (printNum) => {
    const copies = Number(printNum)
    return Number.isInteger(copies) && copies > 0 ? copies : 1
}

export const expandRowsByPrintNum = (rows = []) => {
    return rows.flatMap(row => Array.from({ length: getPrintCopies(row?.printNum) }, () => row))
}

export const createPrintBatchesByPrintNum = (rows = []) => {
    const maxCopies = rows.reduce((max, row) => Math.max(max, getPrintCopies(row?.printNum)), 0)

    return Array.from({ length: maxCopies }, (_, index) => {
        return rows.filter(row => getPrintCopies(row?.printNum) > index)
    })
}

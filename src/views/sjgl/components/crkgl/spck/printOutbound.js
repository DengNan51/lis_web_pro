/** 将确认出库后的单据输出到浏览器打印窗口。 */
export const printOutbound = (target, detail, orderNo) => {
  const doc = target.document;
  doc.title = `出库单 ${orderNo}`;
  doc.body.replaceChildren();
  const heading = doc.createElement("h2");
  heading.textContent = `领用出库单 ${orderNo}`;
  doc.body.append(heading);
  const description = doc.createElement("p");
  description.textContent = `申领人：${detail.applyUserName || ""}  审批人：${detail.reviewUserName || ""}  出库时间：${detail.outboundTime || ""}`;
  doc.body.append(description);
  const table = doc.createElement("table");
  table.style.cssText = "border-collapse:collapse;width:100%";
  const appendRow = values => {
    const row = table.insertRow();
    values.forEach(value => {
      const cell = row.insertCell();
      cell.textContent = String(value ?? "");
      cell.style.cssText = "border:1px solid #666;padding:8px";
    });
  };
  appendRow(["商品", "批号", "数量", "单位", "有效期", "仪器"]);
  (detail.items || []).forEach(item => appendRow([item.productName, item.batchNo, item.quantity, item.packageUnit, item.expiryDate, item.instrumentName]));
  doc.body.append(table);
  target.focus();
  target.print();
};

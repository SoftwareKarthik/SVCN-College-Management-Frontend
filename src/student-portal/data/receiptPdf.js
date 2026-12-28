// Builds a one-page A4 receipt PDF in the browser, with no extra library.
const clean = (text) => String(text).replace(/[^\x20-\x7E]/g, "-").replace(/[\\()]/g, "\\$&");

export function downloadReceipt(receipt, student) {
  const line = (text, x, y, size = 11, bold = false) =>
    `BT /${bold ? "F2" : "F1"} ${size} Tf ${x} ${y} Td (${clean(text)}) Tj ET`;

  const rows = [
    ["Receipt No", receipt.receiptNo],
    ["Date", receipt.date],
    ["Student Name", student.name],
    ["USN", student.usn],
    ["Department", student.department],
    ["Description", receipt.description],
    ["Payment Mode", receipt.mode],
    ["UTR / Txn ID", receipt.txId || "-"],
    ["Amount Paid", `Rs. ${receipt.amount.toLocaleString("en-IN")}`],
  ];

  const content = [
    line("Sree Venkateswara College of Engineering", 60, 780, 18, true),
    line("Nellore", 60, 762),
    line("Fee Receipt", 60, 726, 14, true),
    "60 712 m 535 712 l S",
    ...rows.flatMap(([label, value], i) => {
      const y = 688 - i * 28;
      return [line(label, 60, y, 11, true), line(value, 200, y), `60 ${y - 10} m 535 ${y - 10} l S`];
    }),
    line(receipt.mode?.includes("Demo") ? "Demo record. Not proof of a real payment." : "Payment verified by the college accounts administrator.", 60, 430, 9),
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((body, i) => {
    const offset = pdf.length;
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  const url = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${receipt.receiptNo.replace(/\//g, "-")}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

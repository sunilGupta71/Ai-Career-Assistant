import PDFDocument from "pdfkit";

/**
 * Streams a simple, clean, ATS-friendly resume PDF directly to the HTTP response.
 * @param {import('express').Response} res
 * @param {string} content - Markdown/plain-text resume content
 * @param {string} filename
 */
export const streamResumePdf = (res, content, filename = "resume.pdf") => {
  const doc = new PDFDocument({ margin: 50, size: "A4" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

  doc.pipe(res);

  const lines = content.split("\n");

  lines.forEach((line) => {
    const trimmed = line.trim();

    if (!trimmed) {
      doc.moveDown(0.5);
      return;
    }

    if (trimmed.startsWith("### ")) {
      doc.fontSize(12).font("Helvetica-Bold").text(trimmed.replace("### ", ""));
    } else if (trimmed.startsWith("## ")) {
      doc.moveDown(0.3).fontSize(14).font("Helvetica-Bold").text(trimmed.replace("## ", ""));
      doc.moveDown(0.2);
    } else if (trimmed.startsWith("# ")) {
      doc.fontSize(18).font("Helvetica-Bold").text(trimmed.replace("# ", ""));
      doc.moveDown(0.3);
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      doc.fontSize(10).font("Helvetica").text(`•  ${trimmed.slice(2)}`, { indent: 10 });
    } else {
      doc.fontSize(10).font("Helvetica").text(trimmed);
    }
  });

  doc.end();
};

import pdfParse from "pdf-parse";

/**
 * Extracts raw text from an uploaded PDF buffer.
 * @param {Buffer} buffer
 * @returns {Promise<string>}
 */
export const extractTextFromPdf = async (buffer) => {
  const data = await pdfParse(buffer);
  return data.text.trim();
};

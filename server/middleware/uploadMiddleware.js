const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const maxMb = Number(process.env.MAX_RESUME_MB) || 10;

// Files are held in memory so the PDF text is parsed from the exact bytes that
// arrived, then written to disk only when the upload is valid.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxMb * 1024 * 1024, files: 1 },
  fileFilter(req, file, cb) {
    const looksLikePdf =
      file.mimetype === "application/pdf" || file.originalname.toLowerCase().endsWith(".pdf");
    if (!looksLikePdf) {
      const error = new Error("Only PDF files are accepted. Upload a .pdf resume.");
      error.status = 400;
      return cb(error);
    }
    return cb(null, true);
  },
});

/** Check the PDF magic bytes so a renamed file cannot pass as a PDF. */
function isPdfBuffer(buffer) {
  return Boolean(buffer) && buffer.subarray(0, 5).toString("latin1") === "%PDF-";
}

/** Write a validated PDF buffer to the uploads folder. */
function savePdfBuffer(buffer) {
  const storedName = `resume-${Date.now()}-${crypto.randomBytes(6).toString("hex")}.pdf`;
  const filePath = path.join(UPLOAD_DIR, storedName);
  fs.writeFileSync(filePath, buffer);
  return { storedName, filePath };
}

function removeFile(filePath) {
  if (!filePath) return;
  fs.unlink(filePath, () => {});
}

module.exports = { upload, isPdfBuffer, savePdfBuffer, removeFile, UPLOAD_DIR, maxMb };

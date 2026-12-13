/**
 * Build a small, valid PDF with real text so the upload test exercises the
 * actual PDF parser. No external library is used.
 */
function escapeText(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildPdf(lines) {
  const content = [
    "BT",
    "/F1 11 Tf",
    "14 TL",
    "50 750 Td",
    ...lines.map((line) => `(${escapeText(line)}) Tj T*`),
    "ET",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(content, "latin1")} >>\nstream\n${content}\nendstream`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((body, index) => {
    offsets[index + 1] = Buffer.byteLength(pdf, "latin1");
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let index = 1; index <= objects.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "latin1");
}

const SAMPLE_RESUME = [
  "Aarav Sharma",
  "aarav.sharma@example.com | github.com/aarav | linkedin.com/in/aarav",
  "Education: B.Tech in Computer Science, VIT Vellore, 2027",
  "Technical Skills: JavaScript, React, Node.js, Express, MongoDB, SQL, Git, HTML/CSS",
  "Experience: Software Engineering Intern for 6 months.",
  "Built REST APIs with Node.js and Express, and wrote unit tests with Jest.",
  "Projects: Built a React dashboard used by 120 students. Reduced load time by 35%.",
  "Deployed the project with Docker on a cloud host.",
  "Presented the project to a group of 30 students.",
];

module.exports = { buildPdf, SAMPLE_RESUME };

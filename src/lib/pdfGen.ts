import { jsPDF } from "jspdf";

interface ReceiptData {
  studentName: string;
  email: string;
  courseTitle: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  enrollmentId: string;
  date: string;
  companyName?: string;
}

export const generateReceipt = (d: ReceiptData) => {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const company = d.companyName || "Hottered";

  // Header
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, W, 90, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text(company, 40, 50);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Payment Receipt", 40, 72);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(`Receipt #${d.enrollmentId.slice(0, 8).toUpperCase()}`, 40, 130);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  doc.text(`Date: ${d.date}`, 40, 150);

  // Row helper
  let y = 200;
  const row = (label: string, value: string) => {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(80, 80, 80);
    doc.text(label, 40, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(value, 200, y);
    y += 26;
  };

  row("Student Name:", d.studentName);
  row("Email:", d.email);
  row("Course:", d.courseTitle);
  row("Payment Method:", d.paymentMethod || "—");
  row("Transaction ID:", d.transactionId || "—");

  // Total
  y += 14;
  doc.setDrawColor(220, 220, 220);
  doc.line(40, y, W - 40, y);
  y += 30;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text("Total Paid", 40, y);
  doc.setTextColor(59, 130, 246);
  doc.setFontSize(20);
  doc.text(`BDT ${d.amount.toLocaleString()}`, W - 40, y, { align: "right" });

  // Footer
  doc.setFont("helvetica", "italic");
  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  doc.text(`Thank you for enrolling with ${company}.`, W / 2, 760, { align: "center" });
  doc.text("This is a computer-generated receipt.", W / 2, 776, { align: "center" });

  doc.save(`receipt-${d.enrollmentId.slice(0, 8)}.pdf`);
};

interface CertificateData {
  studentName: string;
  courseTitle: string;
  date: string;
  companyName?: string;
  certificateId: string;
}

export const generateCertificate = (d: CertificateData) => {
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "landscape" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const company = d.companyName || "Hottered";

  // Border
  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(8);
  doc.rect(20, 20, W - 40, H - 40);
  doc.setLineWidth(1);
  doc.rect(34, 34, W - 68, H - 68);

  // Header band
  doc.setFillColor(15, 23, 42);
  doc.rect(34, 34, W - 68, 70, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(company, W / 2, 80, { align: "center" });

  // Title
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(40);
  doc.text("Certificate of Completion", W / 2, 180, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.setTextColor(80, 80, 80);
  doc.text("This is proudly presented to", W / 2, 230, { align: "center" });

  // Student name
  doc.setFont("times", "bolditalic");
  doc.setFontSize(44);
  doc.setTextColor(59, 130, 246);
  doc.text(d.studentName, W / 2, 300, { align: "center" });

  doc.setDrawColor(150, 150, 150);
  doc.line(W / 2 - 200, 320, W / 2 + 200, 320);

  // Course
  doc.setFont("helvetica", "normal");
  doc.setFontSize(14);
  doc.setTextColor(80, 80, 80);
  doc.text("for successfully completing the course", W / 2, 360, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text(d.courseTitle, W / 2, 400, { align: "center" });

  // Footer / sign
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(80, 80, 80);
  doc.text(`Date: ${d.date}`, 100, H - 90);
  doc.text(`Certificate ID: ${d.certificateId.slice(0, 12).toUpperCase()}`, 100, H - 70);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("________________________", W - 100, H - 90, { align: "right" });
  doc.text(`${company} Authority`, W - 100, H - 70, { align: "right" });

  doc.save(`certificate-${d.courseTitle.replace(/\s+/g, "-")}.pdf`);
};

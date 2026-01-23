import jsPDF from "jspdf";

interface AgreementData {
  customerName: string;
  freelancerName: string;
  assignmentTitle: string;
  assignmentDescription: string;
  finalAmount: number;
  customerSignature: string | null;
  freelancerSignature: string | null;
  signedAt: string;
  agreementId: string;
}

export const generateAgreementPdf = (data: AgreementData): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Header with gold accent
  doc.setFillColor(212, 164, 24); // Gold color
  doc.rect(0, 0, pageWidth, 10, "F");

  // Logo/Title
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(33, 33, 33);
  y += 20;
  doc.text("FRILANSHEM", pageWidth / 2, y, { align: "center" });

  // Subtitle
  y += 10;
  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text("Bindande Avtal", pageWidth / 2, y, { align: "center" });

  // Agreement ID
  y += 8;
  doc.setFontSize(8);
  doc.text(`Avtal-ID: ${data.agreementId}`, pageWidth / 2, y, { align: "center" });

  // Divider
  y += 10;
  doc.setDrawColor(212, 164, 24);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);

  // Date
  y += 15;
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`Datum: ${new Date(data.signedAt).toLocaleDateString("sv-SE", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  })}`, margin, y);

  // Parties Section
  y += 15;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(33, 33, 33);
  doc.text("PARTER", margin, y);

  y += 10;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  doc.text(`Uppdragsgivare: ${data.customerName}`, margin, y);
  y += 6;
  doc.text(`Frilansare: ${data.freelancerName}`, margin, y);

  // Assignment Section
  y += 15;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(33, 33, 33);
  doc.text("UPPDRAG", margin, y);

  y += 10;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(data.assignmentTitle, margin, y);

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  
  // Word wrap description
  const splitDescription = doc.splitTextToSize(data.assignmentDescription, contentWidth);
  doc.text(splitDescription, margin, y);
  y += splitDescription.length * 5 + 5;

  // Amount Section
  y += 10;
  doc.setFillColor(245, 240, 220);
  doc.roundedRect(margin, y - 5, contentWidth, 25, 3, 3, "F");
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(33, 33, 33);
  doc.text("ÖVERENSKOMMET BELOPP", margin + 5, y + 5);
  
  doc.setFontSize(18);
  doc.setTextColor(212, 164, 24);
  doc.text(`${data.finalAmount.toLocaleString("sv-SE")} SEK`, margin + 5, y + 16);

  // Terms Section
  y += 35;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(33, 33, 33);
  doc.text("VILLKOR", margin, y);

  y += 8;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  
  const terms = [
    "1. Detta avtal är juridiskt bindande för båda parter.",
    "2. Betalning sker enligt överenskommelse mellan parterna.",
    "3. Uppdraget ska utföras enligt beskrivningen ovan.",
    "4. Eventuella ändringar måste godkännas av båda parter skriftligen.",
    "5. Vid tvist gäller svensk lag och tvisten avgörs i svensk domstol."
  ];

  terms.forEach((term) => {
    const splitTerm = doc.splitTextToSize(term, contentWidth);
    doc.text(splitTerm, margin, y);
    y += splitTerm.length * 4 + 3;
  });

  // Signatures Section
  y += 10;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(33, 33, 33);
  doc.text("SIGNATURER", margin, y);

  y += 10;
  const signatureWidth = (contentWidth - 10) / 2;
  const signatureHeight = 40;

  // Customer signature box
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.rect(margin, y, signatureWidth, signatureHeight);
  
  if (data.customerSignature) {
    try {
      doc.addImage(data.customerSignature, "PNG", margin + 5, y + 5, signatureWidth - 10, signatureHeight - 15);
    } catch (e) {
      console.error("Error adding customer signature:", e);
    }
  }
  
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text(data.customerName, margin + signatureWidth / 2, y + signatureHeight + 5, { align: "center" });
  doc.text("Uppdragsgivare", margin + signatureWidth / 2, y + signatureHeight + 10, { align: "center" });

  // Freelancer signature box
  const freelancerX = margin + signatureWidth + 10;
  doc.rect(freelancerX, y, signatureWidth, signatureHeight);
  
  if (data.freelancerSignature) {
    try {
      doc.addImage(data.freelancerSignature, "PNG", freelancerX + 5, y + 5, signatureWidth - 10, signatureHeight - 15);
    } catch (e) {
      console.error("Error adding freelancer signature:", e);
    }
  }
  
  doc.text(data.freelancerName, freelancerX + signatureWidth / 2, y + signatureHeight + 5, { align: "center" });
  doc.text("Frilansare", freelancerX + signatureWidth / 2, y + signatureHeight + 10, { align: "center" });

  // Footer
  y = doc.internal.pageSize.getHeight() - 20;
  doc.setDrawColor(212, 164, 24);
  doc.setLineWidth(0.5);
  doc.line(margin, y - 10, pageWidth - margin, y - 10);
  
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text("Frilanshem - Kopplar samman företag med Sveriges bästa frilansare", pageWidth / 2, y, { align: "center" });
  doc.text("www.frilanshem.se", pageWidth / 2, y + 5, { align: "center" });

  // Save the PDF
  const fileName = `Avtal_${data.assignmentTitle.replace(/[^a-zA-ZåäöÅÄÖ0-9]/g, "_").slice(0, 30)}_${new Date().toISOString().split("T")[0]}.pdf`;
  doc.save(fileName);
};

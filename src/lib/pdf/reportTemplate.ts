type RGB = [
    number,
    number,
    number
];
type AnyDoc = any;
type ReportTemplateOptions = {
    title: string;
    subtitle?: string;
    metaLine?: string;
    primaryColor?: RGB;
    companyName?: string;
    tagline?: string;
};
type ReportTemplate = {
    margin: number;
    headerHeight: number;
    footerHeight: number;
    tableStartY: number;
    tableDefaults: any;
    drawPage: (pageNumber: number, totalPages?: number) => void;
    finalize: () => void;
};
let cachedLogoDataUrl: string | null | undefined;
async function blobToDataUrl(blob: Blob): Promise<string> {
    return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('No se pudo leer imagen'));
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(blob);
    });
}
async function getLogoDataUrl(): Promise<string | null> {
    if (cachedLogoDataUrl !== undefined)
        return cachedLogoDataUrl;
    try {
        const res = await fetch('/assets/logo.png', { cache: 'force-cache' });
        if (!res.ok) {
            cachedLogoDataUrl = null;
            return null;
        }
        const blob = await res.blob();
        cachedLogoDataUrl = await blobToDataUrl(blob);
        return cachedLogoDataUrl;
    }
    catch {
        cachedLogoDataUrl = null;
        return null;
    }
}
function fmtDateTime(d: Date) {
    return d.toLocaleString();
}
function safeText(doc: AnyDoc, text: string, x: number, y: number, maxWidth: number) {
    const clipped = doc.splitTextToSize(text, maxWidth);
    doc.text(clipped, x, y);
}
export async function createReportTemplate(doc: AnyDoc, opts: ReportTemplateOptions): Promise<ReportTemplate> {
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const primary: RGB = opts.primaryColor ?? [13, 110, 253];
    const companyName = opts.companyName ?? 'COMPUTEC';
    const tagline = opts.tagline ?? 'Inventario y Logística';
    const margin = 32;
    const headerHeight = 92;
    const footerHeight = 44;
    const metaY = margin + headerHeight + 18;
    const tableStartY = metaY + (opts.metaLine ? 14 : 0);
    const logoDataUrl = await getLogoDataUrl();
    const tableDefaults = {
        theme: 'grid',
        styles: {
            font: 'helvetica',
            fontSize: 9,
            cellPadding: 4,
            valign: 'middle',
            textColor: [17, 24, 39],
            lineColor: [220, 225, 235],
            lineWidth: 0.6,
        },
        headStyles: {
            fillColor: primary,
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            lineColor: [220, 225, 235],
            lineWidth: 0.6,
        },
        alternateRowStyles: {
            fillColor: [248, 250, 252],
        },
    };
    const drawPage = (pageNumber: number, totalPages?: number) => {
        const innerW = pageW - margin * 2;
        const innerH = pageH - margin * 2;
        doc.setDrawColor(180, 188, 198);
        doc.setLineWidth(0.9);
        if (typeof doc.roundedRect === 'function') {
            doc.roundedRect(margin, margin, innerW, innerH, 10, 10, 'S');
        }
        else {
            doc.rect(margin, margin, innerW, innerH);
        }
        doc.setFillColor(245, 247, 255);
        doc.rect(margin + 1, margin + 1, innerW - 2, headerHeight, 'F');
        doc.setDrawColor(primary[0], primary[1], primary[2]);
        doc.setLineWidth(2);
        doc.line(margin + 1, margin + headerHeight + 1, margin + innerW - 1, margin + headerHeight + 1);
        const logoBox = { x: margin + 14, y: margin + 14, size: 42 };
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(220, 225, 235);
        doc.setLineWidth(1);
        if (typeof doc.roundedRect === 'function') {
            doc.roundedRect(logoBox.x - 2, logoBox.y - 2, logoBox.size + 4, logoBox.size + 4, 10, 10, 'FD');
        }
        else {
            doc.rect(logoBox.x - 2, logoBox.y - 2, logoBox.size + 4, logoBox.size + 4, 'FD');
        }
        if (logoDataUrl) {
            try {
                doc.addImage(logoDataUrl, 'PNG', logoBox.x, logoBox.y, logoBox.size, logoBox.size);
            }
            catch {
            }
        }
        const textX = margin + 14 + 52;
        const textMaxW = innerW - 14 - 52 - 14 - 170;
        doc.setTextColor(17, 24, 39);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text(companyName, textX, margin + 30);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(90, 99, 112);
        doc.text(tagline, textX, margin + 48);
        doc.setTextColor(17, 24, 39);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        safeText(doc, opts.title, textX, margin + 68, textMaxW);
        if (opts.subtitle) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            doc.setTextColor(90, 99, 112);
            safeText(doc, opts.subtitle, textX, margin + 84, textMaxW);
        }
        const rightX = margin + innerW - 14;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(90, 99, 112);
        doc.text(`Generado: ${fmtDateTime(new Date())}`, rightX, margin + 28, { align: 'right' });
        const pageLabel = totalPages ? `Página ${pageNumber} de ${totalPages}` : `Página ${pageNumber}`;
        doc.text(pageLabel, rightX, margin + 44, { align: 'right' });
        if (opts.metaLine) {
            doc.setFontSize(8);
            doc.setTextColor(90, 99, 112);
            safeText(doc, opts.metaLine, margin + 14, metaY, innerW - 28);
        }
        const footerYTop = pageH - margin - footerHeight;
        doc.setFillColor(255, 255, 255);
        doc.rect(margin + 1, footerYTop, innerW - 2, footerHeight, 'F');
        doc.setDrawColor(220, 225, 235);
        doc.setLineWidth(1);
        doc.line(margin + 1, footerYTop, margin + innerW - 1, footerYTop);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(90, 99, 112);
        doc.text('Reporte generado por COMPUTEC', margin + 14, footerYTop + 26);
        doc.text(fmtDateTime(new Date()), margin + innerW - 14, footerYTop + 26, { align: 'right' });
    };
    const finalize = () => {
        const total = doc.getNumberOfPages();
        for (let p = 1; p <= total; p += 1) {
            doc.setPage(p);
            drawPage(p, total);
        }
    };
    drawPage(1);
    return { margin, headerHeight, footerHeight, tableStartY, tableDefaults, drawPage, finalize };
}

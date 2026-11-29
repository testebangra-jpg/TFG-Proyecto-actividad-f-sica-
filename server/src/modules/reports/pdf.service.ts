import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';

import { IndividualReport } from './dto';

const BAND_COLOR: Record<string, string> = { baja: '#2b6cb0', central: '#2f855a', alta: '#b7791f' };

@Injectable()
export class PdfService {
  /** Devuelve el documento PDF (stream legible) del informe individual. */
  individualReport(report: IndividualReport): InstanceType<typeof PDFDocument> {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    doc.fontSize(20).fillColor('#111').text('ARAFIT · Informe individual');
    doc
      .moveDown(0.3)
      .fontSize(12)
      .fillColor('#444')
      .text(`${report.escolar}${report.grupo ? ` · ${report.grupo}` : ''} · ${report.centro}`);
    doc.text(report.fecha ? `Medición del ${report.fecha}` : 'Aún no hay mediciones');
    doc.moveDown();

    for (const p of report.pruebas) {
      const y = doc.y;
      doc
        .fontSize(13)
        .fillColor('#111')
        .text(`${p.nombre}: ${p.valor} ${p.unidad ?? ''}`, 50, y);
      if (p.percentil != null) {
        doc
          .fontSize(10)
          .fillColor('#444')
          .text(`Percentil ${Math.round(p.percentil)} · franja ${p.franja} para su edad`, 50, doc.y);
        const barY = doc.y + 4;
        doc.rect(50, barY, 400, 8).fill('#e2e8f0');
        doc.rect(50 + (400 * p.percentil) / 100 - 3, barY - 3, 6, 14).fill(BAND_COLOR[p.franja ?? 'central']);
        doc.y = barY + 16;
      }
      doc.fontSize(10).fillColor('#222').text(p.mensaje, 50, doc.y).moveDown(0.8);
    }

    if (report.historialAcademico.length > 1) {
      doc.moveDown().fontSize(13).fillColor('#111').text('Historial académico');
      doc.moveDown(0.3);
      for (const h of report.historialAcademico) {
        const estado = h.fechaBaja ? '' : ' (actual)';
        doc.fontSize(10).fillColor('#444').text(`${h.cursoEscolar} · ${h.grupo} · ${h.centro}${estado}`);
      }
    }

    doc
      .fontSize(8)
      .fillColor('#777')
      .text(
        `Referencia: ${report.referencia?.nombre ?? '—'} (${report.referencia?.version ?? '—'}). Datos sintéticos de demostración.`,
        50,
        780,
      );
    doc.end();
    return doc;
  }
}

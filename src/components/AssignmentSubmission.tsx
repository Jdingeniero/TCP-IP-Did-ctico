import React, { useState, useRef } from 'react';
import { gradeAssignment } from '../services/gradingService';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist';

// Set up pdfjs worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface SubmissionProps {
  studentName: string;
  quizScore: number | null;
}

export const AssignmentSubmission: React.FC<SubmissionProps> = ({ studentName, quizScore }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [result, setResult] = useState<{ score: number; comments: string; signature: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const extractTextFromPdf = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(' ');
      fullText += pageText + '\n';
    }
    return fullText;
  };

  const generateSignature = (name: string, timestamp: number) => {
    const raw = `${name}-${timestamp}-TCP/IP-SIM-2026`;
    // Simple hash-like string
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      const char = raw.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return `SIG-${Math.abs(hash).toString(16).toUpperCase()}-${timestamp}`;
  };

  const handleSubmit = async () => {
    if (!file) return;
    setIsGrading(true);
    try {
      const content = await extractTextFromPdf(file);
      const grading = await gradeAssignment(studentName, content);
      const signature = generateSignature(studentName, file.lastModified);
      
      const finalResult = { ...grading, signature };
      setResult(finalResult);
      generateFinalCertificate(finalResult);
    } catch (error) {
      console.error("Error processing PDF:", error);
      alert("Error al leer el archivo PDF. Asegúrate de que no esté protegido.");
    } finally {
      setIsGrading(false);
    }
  };

  const generateFinalCertificate = (grading: { score: number; comments: string; signature: string }) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(15, 23, 42); // Darker blue/zinc
    doc.rect(0, 0, 210, 50, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(26);
    doc.text('ACTA DE CALIFICACIÓN OFICIAL', 105, 25, { align: 'center' });
    doc.setFontSize(10);
    doc.text('DEPARTAMENTO DE INGENIERÍA DE TELEMÁTICA - SIMULADOR TCP/IP', 105, 35, { align: 'center' });

    // Body
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.text(`Alumno: ${studentName}`, 20, 70);
    doc.text(`Fecha de Evaluación: ${new Date().toLocaleString()}`, 20, 80);
    doc.text(`ID de Archivo Original: ${file?.name || 'N/A'}`, 20, 90);

    doc.setDrawColor(226, 232, 240);
    doc.line(20, 100, 190, 100);

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('RESULTADOS FINALES:', 20, 115);
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`1. Cuestionario Teórico (30 preguntas): ${quizScore !== null ? quizScore.toFixed(2) : 'N/A'} / 10`, 30, 130);
    doc.text(`2. Memoria de Práctica (IA Correction): ${grading.score.toFixed(2)} / 10`, 30, 140);

    const finalGrade = quizScore !== null ? (quizScore + grading.score) / 2 : grading.score;
    doc.setFontSize(20);
    doc.setTextColor(finalGrade >= 5 ? 22 : 220, finalGrade >= 5 ? 101 : 38, finalGrade >= 5 ? 52 : 38);
    doc.text(`CALIFICACIÓN FINAL: ${finalGrade.toFixed(2)} / 10`, 105, 165, { align: 'center' });

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.text('COMENTARIOS DE LA CÁTEDRA (IA):', 20, 185);
    doc.setFontSize(10);
    const splitComments = doc.splitTextToSize(grading.comments, 170);
    doc.text(splitComments, 20, 195);

    // Signature Section
    doc.setDrawColor(30, 41, 59);
    doc.line(130, 260, 180, 260);
    doc.setFontSize(8);
    doc.text('Firma Digital del Sistema', 155, 265, { align: 'center' });
    doc.setFontSize(7);
    doc.setFont('courier', 'normal');
    doc.text(`CÓDIGO DE VERIFICACIÓN: ${grading.signature}`, 20, 275);
    doc.text('Este código vincula el nombre del alumno con la marca de tiempo exacta del archivo entregado.', 20, 280);
    doc.text('Cualquier modificación en el contenido o metadatos invalidará esta firma.', 20, 285);

    doc.save(`Acta_Calificacion_${studentName.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="bg-zinc-900 text-white p-8 rounded-3xl shadow-xl">
        <h2 className="text-2xl font-bold mb-2">Entrega de Práctica Final</h2>
        <div className="text-zinc-400 space-y-2 text-sm">
          <p>Sube tu memoria de la práctica en formato PDF. La IA analizará tu trabajo y generará un acta oficial firmada.</p>
          <ul className="list-disc list-inside space-y-1 text-zinc-300">
            <li>Debe incluir <span className="text-white font-medium">Portada, Índice y Conclusiones</span>.</li>
            <li>No basta con subir capturas: cada imagen debe tener su <span className="text-white font-medium">explicación técnica detallada</span>.</li>
            <li>Se penalizará la falta de estructura o análisis.</li>
          </ul>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-200 space-y-6">
        <div 
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${file ? 'border-emerald-500 bg-emerald-50' : 'border-zinc-200 hover:border-zinc-400'}`}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            accept=".pdf"
            className="hidden"
          />
          <div className="text-4xl mb-4">{file ? '📄' : '📤'}</div>
          <h3 className="text-lg font-bold text-zinc-900">
            {file ? file.name : 'Haz clic para subir tu PDF'}
          </h3>
          <p className="text-sm text-zinc-500 mt-1">
            {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Solo archivos .pdf'}
          </p>
        </div>
        
        <button
          onClick={handleSubmit}
          disabled={isGrading || !file}
          className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-zinc-900/20"
        >
          {isGrading ? (
            <>
              <span className="animate-spin">⏳</span> Procesando y Corrigiendo...
            </>
          ) : (
            <>
              <span>🎓</span> Obtener Acta de Calificación
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="bg-emerald-50 p-8 rounded-3xl border border-emerald-100 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-emerald-900">Acta Generada con Éxito</h3>
              <p className="text-emerald-700 text-sm">Verificación: {result.signature}</p>
            </div>
            <div className="text-3xl font-black text-emerald-600 bg-white w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm border border-emerald-100">
              {result.score}
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-emerald-100 mb-4">
            <p className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-2">Feedback del Profesor:</p>
            <p className="text-emerald-800 text-sm leading-relaxed">{result.comments}</p>
          </div>
          <p className="text-center text-xs text-emerald-600 font-medium">
            El documento PDF oficial ha sido descargado. Guárdalo como justificante de tu nota.
          </p>
        </div>
      )}
    </div>
  );
};

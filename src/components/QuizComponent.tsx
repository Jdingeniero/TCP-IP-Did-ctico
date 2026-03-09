import React, { useState } from 'react';
import { quizQuestions } from '../constants/quizQuestions';
import { jsPDF } from 'jspdf';

interface QuizProps {
  studentName: string;
  onComplete: (score: number) => void;
}

export const QuizComponent: React.FC<QuizProps> = ({ studentName, onComplete }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleOptionSelect = (questionId: number, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const calculateScore = () => {
    let correct = 0;
    quizQuestions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    const finalScore = (correct / quizQuestions.length) * 10;
    setScore(finalScore);
    setSubmitted(true);
    onComplete(finalScore);
    generateQuizPDF(finalScore);
  };

  const generateQuizPDF = (finalScore: number) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text('Resultado del Cuestionario TCP/IP', 20, 20);
    doc.setFontSize(14);
    doc.text(`Alumno: ${studentName}`, 20, 40);
    doc.text(`Nota Final: ${finalScore.toFixed(2)} / 10`, 20, 50);
    doc.text(`Fecha: ${new Date().toLocaleString()}`, 20, 60);
    
    doc.setFontSize(12);
    doc.text('Desglose de respuestas:', 20, 80);
    let y = 90;
    quizQuestions.forEach((q, i) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const isCorrect = answers[q.id] === q.correctAnswer;
      doc.setTextColor(isCorrect ? 0 : 200, isCorrect ? 150 : 0, 0);
      doc.text(`${i + 1}. ${isCorrect ? 'Correcto' : 'Incorrecto'}`, 20, y);
      y += 7;
    });

    doc.save(`Resultado_Quiz_${studentName.replace(/\s+/g, '_')}.pdf`);
  };

  if (submitted) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200 text-center">
        <h2 className="text-2xl font-bold mb-4">¡Cuestionario Completado!</h2>
        <p className="text-4xl font-black text-emerald-600 mb-2">{score.toFixed(2)} / 10</p>
        <p className="text-zinc-500 mb-6">Tu resultado ha sido guardado en un PDF.</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors"
        >
          Volver al Simulador
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
        <h2 className="text-xl font-bold text-emerald-900">Cuestionario de Evaluación</h2>
        <p className="text-emerald-700">Responde a las 30 preguntas para evaluar tus conocimientos sobre la práctica.</p>
      </div>

      <div className="space-y-6">
        {quizQuestions.map((q, index) => (
          <div key={q.id} className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
            <p className="font-medium mb-4 text-zinc-900">{index + 1}. {q.text}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {q.options.map((opt, optIdx) => (
                <button
                  key={optIdx}
                  onClick={() => handleOptionSelect(q.id, optIdx)}
                  className={`p-3 text-left rounded-xl border transition-all ${
                    answers[q.id] === optIdx 
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-2 ring-emerald-500/20' 
                      : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-center pt-8 pb-16">
        <button
          onClick={calculateScore}
          disabled={Object.keys(answers).length < quizQuestions.length}
          className="px-12 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-600/20 transition-all transform hover:-translate-y-1"
        >
          Finalizar y Corregir
        </button>
      </div>
    </div>
  );
};

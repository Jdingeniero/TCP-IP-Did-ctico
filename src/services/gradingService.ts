import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface GradingResult {
  score: number;
  comments: string;
}

export const gradeAssignment = async (studentName: string, assignmentContent: string): Promise<GradingResult> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Eres un profesor experto en redes TCP/IP. Corrige la memoria de práctica del alumno "${studentName}".
      
      CRITERIOS DE EVALUACIÓN (Sé riguroso):
      1. ESTRUCTURA: ¿Tiene portada, índice y conclusiones? (Penaliza si faltan).
      2. EXPLICACIONES: ¿Explica el contenido de las capturas de pantalla? No basta con subirlas, debe haber un análisis técnico de lo que ocurre en cada paso.
      3. CONTENIDO TÉCNICO: ¿Menciona el Handshake de TCP (SYN, SYN-ACK, ACK)?
      4. ANÁLISIS DE DEMOS: ¿Analiza las 3 Quick Demos (Short, Medium, Long)?
      5. VENTANA: ¿Explica qué pasa con Window Size = 1 (Stop & Wait) frente a Window Size = 2 en mensajes largos?
      6. CAPAS E IP: ¿Menciona la fragmentación IP (MTU) e identifica correctamente las capas (Encapsulación/Desencapsulación)?

      Contenido de la práctica:
      ${assignmentContent}

      Devuelve un JSON con este formato:
      {
        "score": (nota del 0 al 10, usa decimales si es necesario),
        "comments": "(comentarios detallados de 3-4 párrafos, evaluando específicamente si ha entendido lo que simuló)"
      }
    `,
    config: {
      responseMimeType: "application/json"
    }
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return {
      score: result.score || 0,
      comments: result.comments || "No se pudo generar comentarios detallados."
    };
  } catch (e) {
    console.error("Error parsing AI response", e);
    return { score: 0, comments: "Error en la corrección automática por IA." };
  }
};

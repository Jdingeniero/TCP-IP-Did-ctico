import { jsPDF } from 'jspdf';

export const generateAssignmentPDF = () => {
  const doc = new jsPDF();
  const date = new Date().toLocaleString();

  // Header
  doc.setFontSize(22);
  doc.setTextColor(20, 20, 20);
  doc.text('Práctica: Simulación de Protocolos TCP/IP', 20, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generado el: ${date}`, 20, 28);

  // Section 1: Personalización
  doc.setFontSize(16);
  doc.setTextColor(0, 0, 0);
  doc.text('1. Configuración Inicial', 20, 40);
  
  doc.setFontSize(12);
  doc.text('Antes de comenzar, debes personalizar tu entorno de red:', 20, 50);
  doc.text('• Haz clic en "Network Settings" en el panel de configuración.', 25, 60);
  doc.text('• Cambia el nombre del "Host A" por tu nombre completo.', 25, 70);
  doc.text('• Cambia la IP del "Host A": usa 192.168.1.X, donde X es el número', 25, 80);
  doc.text('  de tu ordenador en el aula.', 25, 85);

  // Section 2: Tareas
  doc.text('2. Tareas a realizar', 20, 100);
  doc.text('Deberás realizar las siguientes simulaciones y documentarlas:', 20, 110);
  
  doc.setFontSize(11);
  doc.text('A. Simulación TCP (HTTP):', 25, 120);
  doc.text('   - Observa el Handshake inicial (SYN, SYN-ACK, ACK).', 30, 128);
  doc.text('   - Analiza cómo los datos suben y bajan por las capas del modelo OSI.', 30, 136);
  
  doc.text('B. Análisis de Quick Demos (OBLIGATORIO):', 25, 148);
  doc.text('   - Ejecuta y explica el funcionamiento de las 3 demos:', 30, 156);
  doc.text('     1. Short Message: Observa el flujo básico.', 35, 164);
  doc.text('     2. Medium Message: Analiza la fragmentación intermedia.', 35, 172);
  doc.text('     3. Long Message: DEBES realizarlo dos veces:', 35, 180);
  doc.text('        a) Con Window Size = 1 (Stop & Wait).', 40, 188);
  doc.text('        b) Con Window Size = 2 (Sliding Window).', 40, 196);
  doc.text('   - Compara los tiempos y el número de ACKs en ambos casos.', 30, 204);

  doc.text('C. Simulación UDP (VoIP):', 25, 215);
  doc.text('   - Usa la demo de VoIP. ¿Hay handshake? ¿Por qué?', 30, 223);
  doc.text('   - Observa la fragmentación si el mensaje es largo y el MTU es bajo.', 30, 231);

  // Section 3: Tutorial
  doc.addPage();
  doc.setFontSize(16);
  doc.text('3. Guía Paso a Paso (Tutorial)', 20, 20);
  doc.setFontSize(11);
  doc.text('1. Introduce un mensaje en "Payload Text".', 25, 30);
  doc.text('2. Selecciona el protocolo (HTTP para TCP, VoIP para UDP).', 25, 38);
  doc.text('3. Ajusta el MTU (ej. 500) para ver fragmentación en mensajes largos.', 25, 46);
  doc.text('4. Haz clic en "Simulate".', 25, 54);
  doc.text('5. Usa el botón "Next Step" para avanzar trama a trama.', 25, 62);
  doc.text('6. Fíjate en los "Stack Views" inferiores para ver la encapsulación.', 25, 70);

  doc.text('4. Evaluación Final', 20, 90);
  doc.text('Al terminar la práctica, deberás completar el Cuestionario de 30 preguntas', 20, 100);
  doc.text('disponible en la aplicación y subir tu memoria de capturas para la', 20, 108);
  doc.text('corrección por IA.', 20, 116);

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text('Nota: Todas las capturas deben incluir la fecha y hora del sistema.', 20, 270);
  doc.text('Entregable: Documento con capturas y breve explicación de cada paso.', 20, 278);

  doc.save('Enunciado_Practica_Redes.pdf');
};

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
}

export const quizQuestions: Question[] = [
  {
    id: 1,
    text: "En la simulación, ¿qué sucede si estableces el 'Window Size' de TCP en 1 y envías un mensaje largo?",
    options: [
      "Se envían todas las tramas seguidas sin esperar ACKs.",
      "El emisor espera el ACK de cada trama antes de enviar la siguiente (Stop & Wait).",
      "El Router descarta las tramas por congestión.",
      "Se duplica la velocidad de transmisión."
    ],
    correctAnswer: 1
  },
  {
    id: 2,
    text: "Si el MTU de la red es de 1500 bytes y el mensaje es de 3000 bytes, ¿qué proceso IP se observa en el simulador?",
    options: [
      "Compresión de datos.",
      "Fragmentación IP.",
      "Encapsulación UDP.",
      "Multiplexación de puertos."
    ],
    correctAnswer: 1
  },
  {
    id: 3,
    text: "¿Qué información añade la capa de Enlace (Ethernet) para que la trama llegue del HostA al Router?",
    options: [
      "La dirección IP del Router.",
      "La dirección MAC de destino (del Router).",
      "El puerto TCP de destino.",
      "El número de secuencia del segmento."
    ],
    correctAnswer: 1
  },
  {
    id: 4,
    text: "Al comparar 'Window Size 1' vs 'Window Size 2' en un mensaje largo, ¿cuál es la diferencia visual clave?",
    options: [
      "Con ventana 2, se ven dos tramas en tránsito antes de recibir el primer ACK.",
      "Con ventana 1, el Router procesa los paquetes más rápido.",
      "No hay diferencia, el tiempo total es el mismo.",
      "Con ventana 2, el MTU aumenta automáticamente."
    ],
    correctAnswer: 0
  },
  {
    id: 5,
    text: "¿Qué protocolo de la capa de transporte requiere un 'Handshake' (SYN, SYN-ACK, ACK) antes de enviar datos?",
    options: ["UDP", "IP", "TCP", "HTTP"],
    correctAnswer: 2
  },
  {
    id: 6,
    text: "Si el Router recibe un paquete de 1500 bytes pero el MTU de salida hacia el HostB es de 1000 bytes, ¿qué ocurre?",
    options: [
      "El Router descarta el paquete.",
      "El Router fragmenta el paquete IP en dos fragmentos menores.",
      "El Router aumenta el MTU de salida.",
      "El Router pide al HostA que reenvíe el paquete."
    ],
    correctAnswer: 1
  },
  {
    id: 7,
    text: "¿Qué garantiza TCP al receptor (HostB) si los fragmentos llegan desordenados?",
    options: [
      "Que se descartarán automáticamente.",
      "Que se almacenarán y reordenarán antes de entregarlos a la aplicación.",
      "Que el Router los reordenará en tránsito.",
      "Que el HostA los reenviará todos de nuevo."
    ],
    correctAnswer: 1
  },
  {
    id: 8,
    text: "¿Cuál es la función del campo 'Protocol' en la cabecera IP (ej. TCP=6)?",
    options: [
      "Indicar el tipo de archivo enviado.",
      "Indicar a qué protocolo de la capa superior debe entregarse el payload.",
      "Definir la velocidad de la red.",
      "Almacenar el nombre del HostA."
    ],
    correctAnswer: 1
  },
  {
    id: 9,
    text: "¿Por qué el HostA necesita la MAC del Router si ya tiene su IP?",
    options: [
      "Porque Ethernet solo entiende de direcciones físicas (MAC) para mover tramas en la red local.",
      "Para cifrar el mensaje.",
      "Es un requisito de seguridad opcional.",
      "Para ahorrar ancho de banda."
    ],
    correctAnswer: 0
  },
  {
    id: 10,
    text: "¿Qué indica un mensaje de 'ACK' en la simulación?",
    options: [
      "Que el paquete se ha perdido.",
      "Que el receptor ha recibido correctamente los datos y espera el siguiente byte.",
      "Que la conexión se ha cerrado.",
      "Que el Router está saturado."
    ],
    correctAnswer: 1
  },
  {
    id: 11,
    text: "¿Qué sucede si el Checksum de un paquete es incorrecto en el receptor?",
    options: [
      "Se repara automáticamente.",
      "Se descarta el paquete.",
      "Se acepta igual.",
      "Se pide reenvío inmediato sin descartar."
    ],
    correctAnswer: 1
  },
  {
    id: 12,
    text: "¿Qué capa añade el encabezado con los puertos origen y destino?",
    options: ["Red", "Transporte", "Aplicación", "Física"],
    correctAnswer: 1
  },
  {
    id: 13,
    text: "¿Qué flag de TCP se usa para iniciar la conexión (Handshake)?",
    options: ["ACK", "FIN", "SYN", "RST"],
    correctAnswer: 2
  },
  {
    id: 14,
    text: "¿Qué flag de TCP se usa para confirmar la recepción de datos?",
    options: ["SYN", "ACK", "PSH", "URG"],
    correctAnswer: 1
  },
  {
    id: 15,
    text: "¿Qué es el 'Stop & Wait' en términos de ventana TCP?",
    options: [
      "Ventana de tamaño 0.",
      "Ventana de tamaño 1.",
      "Ventana de tamaño infinito.",
      "Un error de red."
    ],
    correctAnswer: 1
  },
  {
    id: 16,
    text: "¿Qué sucede con el 'Sequence Number' en cada nuevo segmento TCP enviado?",
    options: [
      "Se mantiene igual.",
      "Se incrementa según el número de bytes enviados.",
      "Se reduce a la mitad.",
      "Se vuelve aleatorio."
    ],
    correctAnswer: 1
  },
  {
    id: 17,
    text: "¿En qué capa ocurre la fragmentación si el paquete IP es mayor que el MTU?",
    options: ["Capa 2", "Capa 3 (Red)", "Capa 4", "Capa 7"],
    correctAnswer: 1
  },
  {
    id: 18,
    text: "¿Qué protocolo se usa para obtener la MAC a partir de una IP en la red local?",
    options: ["DNS", "ARP", "DHCP", "ICMP"],
    correctAnswer: 1
  },
  {
    id: 19,
    text: "¿Qué campo de IP evita que un paquete circule infinitamente por la red?",
    options: ["Checksum", "TTL (Time To Live)", "Offset", "Version"],
    correctAnswer: 1
  },
  {
    id: 20,
    text: "¿Qué es la encapsulación en el contexto de la simulación?",
    options: [
      "Cifrar datos.",
      "Añadir cabeceras al bajar de capa (Aplicación -> Transporte -> Red -> Enlace).",
      "Quitar cabeceras al subir de capa.",
      "Comprimir archivos."
    ],
    correctAnswer: 1
  },
  {
    id: 21,
    text: "¿Qué sucede si el HostB recibe un segmento con un número de secuencia que ya tenía?",
    options: [
      "Lo acepta como nuevo.",
      "Lo descarta por ser un duplicado.",
      "Reinicia la conexión.",
      "Lo envía al Router."
    ],
    correctAnswer: 1
  },
  {
    id: 22,
    text: "¿Cuál es el tamaño típico de la cabecera IP mínima sin opciones?",
    options: ["8 bytes", "20 bytes", "40 bytes", "64 bytes"],
    correctAnswer: 1
  },
  {
    id: 23,
    text: "¿Qué puerto usa por defecto el protocolo SSH en la simulación?",
    options: ["21", "22", "80", "443"],
    correctAnswer: 1
  },
  {
    id: 24,
    text: "¿Qué sucede en la simulación si el Router no tiene una ruta hacia la IP de destino?",
    options: [
      "Envía el paquete a Internet.",
      "Descarta el paquete y (opcionalmente) envía un ICMP Destination Unreachable.",
      "Lo guarda para siempre.",
      "Lo devuelve al HostA pidiendo la ruta."
    ],
    correctAnswer: 1
  },
  {
    id: 25,
    text: "¿Qué indica el campo 'Fragment Offset' en la cabecera IP?",
    options: [
      "La velocidad del fragmento.",
      "La posición del fragmento dentro del paquete original.",
      "El número de fragmentos totales.",
      "La MAC del emisor."
    ],
    correctAnswer: 1
  },
  {
    id: 26,
    text: "¿Qué flag de TCP se usa para cerrar una conexión de forma ordenada?",
    options: ["SYN", "ACK", "FIN", "RST"],
    correctAnswer: 2
  },
  {
    id: 27,
    text: "¿Qué es un 'Socket' en el contexto de la simulación?",
    options: [
      "Una IP.",
      "Un puerto.",
      "La combinación de una dirección IP y un número de puerto.",
      "Un cable de red."
    ],
    correctAnswer: 2
  },
  {
    id: 28,
    text: "¿Qué sucede con el rendimiento de la red al aumentar el Window Size de 1 a 2?",
    options: [
      "Disminuye.",
      "Aumenta, ya que permite más datos en tránsito sin esperar confirmación inmediata.",
      "Se mantiene igual.",
      "Causa colisiones constantes."
    ],
    correctAnswer: 1
  },
  {
    id: 29,
    text: "¿Qué protocolo se usa para el comando 'ping' que vemos en las opciones?",
    options: ["TCP", "UDP", "ICMP", "IGMP"],
    correctAnswer: 2
  },
  {
    id: 30,
    text: "¿Qué sucede si el HostA intenta enviar un mensaje a una IP que no está en su misma subred?",
    options: [
      "Envía la trama directamente al HostB.",
      "Envía la trama a su Gateway (Router) usando la MAC del Router.",
      "Descarta el mensaje.",
      "Espera a que el HostB se conecte a su red."
    ],
    correctAnswer: 1
  }
];

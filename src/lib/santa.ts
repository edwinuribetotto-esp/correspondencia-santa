export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaGuardada extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

type PlantillaRespuesta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} de ${ciudad}, gracias de todo corazón por tu hermosa carta. Acabo de leerla junto a la chimenea mientras los elfos terminan de envolver los últimos regalos en el taller. ¡Incluso Rodolfo se asomó por la ventana y su nariz brilló de alegría al escuchar tu nombre! Sigue compartiendo esa magia navideña; muy pronto el trineo pasará por ${ciudad}.`,

  ({ nombre, ciudad }) =>
    `¡Saludos mágicos desde el Polo Norte, ${nombre}! Qué alegría recibir noticias tuyas desde ${ciudad}. Muchas gracias por tomarte el tiempo de escribirme. Hoy mismo guardé tu carta en mi libro dorado y se la mostré a los elfos carpinteros, quienes están trabajando con música de villancicos. Rodolfo y todo el equipo del trineo ya están listos para emprender el vuelo hacia ${ciudad}.`,

  ({ nombre, ciudad }) =>
    `Mi estimado/a ${nombre}, tu carta llegó volando hasta mi escritorio en el Polo Norte y llenó de calidez todo el taller. Gracias por tus palabras tan especiales desde ${ciudad}. Los elfos acaban de preparar chocolate caliente mientras revisamos la ruta del trineo por ${ciudad} para que no falte ni una sonrisa esta Navidad. ¡Sigue soñando en grande!`,

  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! ¡Qué maravillosa sorpresa leer tu carta, ${nombre}! Desde el Polo Norte te envío un abrazo enorme hasta ${ciudad}. Agradezco mucho que me hayas escrito con tanto cariño. Mientras los elfos pulen los cascabeles del trineo y Rodolfo practica sus giros en la nieve, ten por seguro que tu mensaje ocupa un lugar muy especial en nuestro corazón.`,
];

/**
 * Genera una respuesta cálida y festiva de Santa Claus.
 * Diseñada para ser reemplazada fácilmente por una llamada a un modelo de IA en el futuro.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  return PLANTILLAS_SANTA[indice]({ nombre, ciudad, carta });
}

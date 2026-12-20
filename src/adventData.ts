export interface AdventDay {
  day: number;
  title: string;
  message: string;
  challenge: string;
  icon: string;
}

export const TOTAL_ADVENT_DAYS = 24;

export const ADVENT_DAYS: AdventDay[] = [
  {
    day: 1,
    title: 'La Primera Luz de Invierno',
    message:
      'Hoy se enciende la magia de diciembre. Cada pequeño instante guardado con cariño ilumina los días fríos mucho más que mil guirnaldas.',
    challenge:
      'Enciende una vela o pon luces cálidas en tu habitación y respira profundo cinco veces agradeciendo por este mes.',
    icon: '✦',
  },
  {
    day: 2,
    title: 'Aroma a Canela y Hogar',
    message:
      'No hay nada tan reconfortante como el olor de una bebida caliente mientras afuera cae la tarde y el mundo baja su ritmo.',
    challenge:
      'Prepárate un chocolate caliente, té o café con un toque de canela y disfrútalo sin mirar el teléfono.',
    icon: '☕',
  },
  {
    day: 3,
    title: 'Palabras que Abrazan',
    message:
      'A veces un mensaje inesperado se convierte en el mejor regalo del día. Tu voz puede abrigar el corazón de alguien más.',
    challenge:
      'Envíale hoy una nota breve y sincera a alguien que extrañas para recordarle cuánto lo aprecias.',
    icon: '✉',
  },
  {
    day: 4,
    title: 'Canciones de Nieve',
    message:
      'La música guarda recuerdos como si fueran esferas de cristal: basta una nota suave para volver a los momentos más dulces.',
    challenge:
      'Escucha tu canción navideña o invernal favorita mientras haces una tarea cotidiana con calma.',
    icon: '♪',
  },
  {
    day: 5,
    title: 'Pequeños Deseos en Papel',
    message:
      'Escribir lo que soñamos es el primer paso para darle forma. Incluso los deseos más pequeños merecen un rincón bonito.',
    challenge:
      'Anota tres cosas bonitas que te gustaría vivir antes de que termine el año y guárdalas en un lugar especial.',
    icon: '✎',
  },
  {
    day: 6,
    title: 'Brillo de Estrellas Cercanas',
    message:
      'Aunque el cielo esté nublado o la noche parezca larga, siempre hay una constelación silenciosa guiándonos de regreso a casa.',
    challenge:
      'Asómate a la ventana esta noche durante un minuto y observa el cielo en silencio.',
    icon: '✧',
  },
  {
    day: 7,
    title: 'Detalles Hechos a Mano',
    message:
      'Lo que se crea con paciencia y cariño tiene una calidez imposible de imitar. Cada pliegue y trazo cuenta una historia.',
    challenge:
      'Dibuja un copo de nieve, recorta una estrella de papel o arma un pequeño detalle decorativo para tu espacio.',
    icon: '❄',
  },
  {
    day: 8,
    title: 'Un Rincón de Calma',
    message:
      'En medio de las prisas de diciembre, regalarte un espacio ordenado y luminoso también es una forma de quererte.',
    challenge:
      'Ordena una pequeña superficie de tu casa (un escritorio o mesita de noche) y añade un toque bonito.',
    icon: '⌂',
  },
  {
    day: 9,
    title: 'Recuerdos Dorados',
    message:
      'Las mejores fotografías no siempre son las más nítidas, sino las que todavía nos hacen sonreír cuando volvemos a mirarlas.',
    challenge:
      'Busca una foto feliz de este año en tu galería y compártela con quien estuvo en ese momento.',
    icon: '◈',
  },
  {
    day: 10,
    title: 'Generosidad Silenciosa',
    message:
      'La bondad no necesita aplausos para brillar. Un gesto amable con quien no lo espera multiplica la luz de la temporada.',
    challenge:
      'Haz hoy un favor pequeño o un cumplido sincero sin esperar nada a cambio.',
    icon: '♡',
  },
  {
    day: 11,
    title: 'Pausa de Cuento',
    message:
      'Las historias nos prestan alas y nos abren puertas a cabañas nevadas, chimeneas encendidas y mundos llenos de asombro.',
    challenge:
      'Lee al menos diez páginas de un libro, cuento corto o artículo que te inspire antes de dormir.',
    icon: '◫',
  },
  {
    day: 12,
    title: 'Mitad del Camino',
    message:
      'Ya hemos abierto la mitad de las ventanitas y diciembre sigue desplegando su encanto. Celebra lo que has avanzado hasta hoy.',
    challenge:
      'Date un elogio por algo difícil que lograste superar durante este año.',
    icon: '✵',
  },
  {
    day: 13,
    title: 'Dulce de Cocina',
    message:
      'Hornear o compartir un bocado dulce transforma una tarde común en una fiesta pequeña alrededor de la mesa.',
    challenge:
      'Prueba una receta sencilla, unas galletas o comparte tu postre favorito con alguien cercano.',
    icon: '❋',
  },
  {
    day: 14,
    title: 'Abrigo para el Corazón',
    message:
      'Las sonrisas, las mantas suaves y las charlas largas sin prisa son la verdadera receta contra el frío de diciembre.',
    challenge:
      'Envuélvete en tu suéter o manta favorita y tómate veinte minutos para descansar sin culpas.',
    icon: '☾',
  },
  {
    day: 15,
    title: 'Lazos y Cintas',
    message:
      'Envolver un detalle con esmero dice "pensé en ti" antes siquiera de abrir la caja. El afecto se nota en los pequeños cuidados.',
    challenge:
      'Prepara una nota bonita o comienza a envolver un regalo especial para alguien que quieres.',
    icon: '❖',
  },
  {
    day: 16,
    title: 'Paseo Bajo las Luces',
    message:
      'Las calles cambian de rostro en diciembre. Caminar despacio nos permite descubrir reflejos dorados que casi nunca vemos.',
    challenge:
      'Da un paseo corto observando los adornos del vecindario o admira los detalles iluminados de la casita 3D.',
    icon: '⋆',
  },
  {
    day: 17,
    title: 'Gracias por lo Simple',
    message:
      'La gratitud convierte lo que ya tenemos en suficiente y transforma lo cotidiano en una pequeña celebración.',
    challenge:
      'Escribe tres cosas sencillas de hoy por las que te sientes agradecido.',
    icon: '✿',
  },
  {
    day: 18,
    title: 'Cine Bajo la Manta',
    message:
      'Una buena historia en pantalla, unas palomitas tibias y compañía querida bastan para crear un recuerdo inolvidable.',
    challenge:
      'Elige una película clásica navideña o de animación cálida para ver esta noche.',
    icon: '▣',
  },
  {
    day: 19,
    title: 'Perdonar y Soltar',
    message:
      'El invierno enseña a dejar caer las hojas secas para que haya espacio limpio cuando regrese la primavera.',
    challenge:
      'Suelta una pequeña preocupación del día y prométete no llevarla contigo a la cama.',
    icon: '○',
  },
  {
    day: 20,
    title: 'Risas Compartidas',
    message:
      'Pocas melodías suenan tan bien como una carcajada honesta en buena compañía. La alegría también es una forma de refugio.',
    challenge:
      'Cuéntale una anécdota divertida a un amigo o familiar y regálense un buen rato de risas.',
    icon: '☺',
  },
  {
    day: 21,
    title: 'La Noche Más Larga',
    message:
      'Incluso en la noche más extensa del invierno, la promesa del amanecer y de los días más luminosos ya viene en camino.',
    challenge:
      'Apaga las pantallas treinta minutos antes de dormir y deja que tus pensamientos reposen tranquilos.',
    icon: '☽',
  },
  {
    day: 22,
    title: 'Carta al Nuevo Año',
    message:
      'Cada capítulo nuevo empieza con una página en blanco y el coraje de imaginar algo más tierno, valiente y sereno.',
    challenge:
      'Escribe una frase corta con la intención que quieres llevar contigo al próximo año.',
    icon: '✉',
  },
  {
    day: 23,
    title: 'La Víspera del Asombro',
    message:
      'Todo parece susurrar ilusión esta noche: las campanas a lo lejos, el tintineo de las tazas y la esperanza de volver a abrazarnos.',
    challenge:
      'Deja preparado un pequeño detalle especial para sorprender mañana a las personas que amas.',
    icon: '☆',
  },
  {
    day: 24,
    title: 'Nochebuena en la Casita Rosada',
    message:
      'Todas las ventanitas brillan juntas para recordarte que la verdadera magia de la Navidad habita en el amor que compartimos y en la paz de tu corazón. ¡Feliz Navidad!',
    challenge:
      'Brinda hoy por ti y por quienes iluminan tu vida. Abraza fuerte a alguien cercano o date un abrazo de gratitud.',
    icon: '★',
  },
];

export function getAdventDay(day: number): AdventDay {
  const clamped = Math.max(1, Math.min(TOTAL_ADVENT_DAYS, Math.floor(day)));
  return ADVENT_DAYS[clamped - 1];
}

export type ArtistGroup = 'BTS' | 'Chase Atlantic' | 'Latin Mafia';

export interface AdventDay {
  day: number;
  dateLabel: string;
  songTitle: string;
  songArtist: string;
  artistGroup: ArtistGroup;
  quote: string;
  letter: string;
}

export const TOTAL_ADVENT_DAYS = 24;

export const ARTIST_GROUPS: readonly ArtistGroup[] = [
  'BTS',
  'Chase Atlantic',
  'Latin Mafia',
];

export const ADVENT_DAYS: AdventDay[] = [
  {
    day: 1,
    dateLabel: '1 de diciembre',
    songTitle: 'Still With You',
    songArtist: 'Jungkook (BTS)',
    artistGroup: 'BTS',
    quote:
      'Hoy empieza diciembre, y qué bonito coincidir contigo justo en esta época del año.',
    letter:
      'Dicen que el último mes siempre trae cierres, pero contigo se siente más como el inicio de algo que me tiene sonriendo frente a la pantalla más de lo normal. No sé qué planes nos tenga guardados este mes, pero si incluyen seguir hablando contigo, ya empezó con el pie derecho.',
  },
  {
    day: 2,
    dateLabel: '2 de diciembre',
    songTitle: 'Into It',
    songArtist: 'Chase Atlantic',
    artistGroup: 'Chase Atlantic',
    quote:
      'No sé exactamente qué somos todavía, pero sí sé que me encanta cómo me haces sentir.',
    letter:
      'Estamos en ese punto tan curioso donde no hay etiquetas, pero igual te busco, me importas y espero tus mensajes. No tengo afán por ponerle un nombre a esto, porque mientras se siga sintiendo así de bien, me basta y me sobra.',
  },
  {
    day: 3,
    dateLabel: '3 de diciembre',
    songTitle: 'Julieta',
    songArtist: 'Latin Mafia',
    artistGroup: 'Latin Mafia',
    quote:
      'Cada vez que veo tu notificación en el celular, se me escapa una sonrisa (y no pienso negarlo).',
    letter:
      'Es gracioso cómo un mensaje tuyo puede cambiarme el humor de la nada y hacer que cualquier rato aburrido valga la pena. Si a esto se le llama coincidir bonito, entonces me está gustando demasiado el resultado.',
  },
  {
    day: 4,
    dateLabel: '4 de diciembre',
    songTitle: 'Serendipity',
    songArtist: 'Jimin (BTS)',
    artistGroup: 'BTS',
    quote:
      'Me gusta muchísimo la calma y la emoción que mezclas en mí al mismo tiempo.',
    letter:
      'Hablar contigo es raro en el mejor sentido: me da tranquilidad saber que estás ahí, pero al mismo tiempo me acelera un poquito la curiosidad por todo lo que nos falta vivir juntos.',
  },
  {
    day: 5,
    dateLabel: '5 de diciembre',
    songTitle: 'Flores',
    songArtist: 'Latin Mafia',
    artistGroup: 'Latin Mafia',
    quote:
      'Gracias por ser mi persona favorita para contarle cualquier bobada del día.',
    letter:
      'No importa si fue algo súper importante o la tontería más pequeña que me pasó, mi primer impulso siempre es enviarte un mensaje. Esa confianza tan rápida que agarramos no se da con cualquiera.',
  },
  {
    day: 6,
    dateLabel: '6 de diciembre',
    songTitle: 'Euphoria',
    songArtist: 'Jungkook (BTS)',
    artistGroup: 'BTS',
    quote:
      'De todas las cosas que pasaron este año, conocerte y empezar a hablar así es de mis favoritas.',
    letter:
      'Uno nunca se imagina quién va a llegar a moverle el piso sin hacer ruido, y tú llegaste justo en el momento indicado. Definitivamente, eres el plot twist más lindo de mi año.',
  },
  {
    day: 7,
    dateLabel: '7 de diciembre',
    songTitle: 'Friends',
    songArtist: 'Chase Atlantic',
    artistGroup: 'Chase Atlantic',
    quote:
      'Contigo el tiempo pasa demasiado rápido… y eso siempre es una buena señal.',
    letter:
      'Da igual si llevamos horas hablando por chat o compartiendo un rato, siempre siento que nos faltó tiempo. Cuando alguien se siente así de ligero y divertido, una no quiere que el reloj avance.',
  },
  {
    day: 8,
    dateLabel: '8 de diciembre',
    songTitle: 'No digas nada',
    songArtist: 'Latin Mafia',
    artistGroup: 'Latin Mafia',
    quote:
      'Me encanta la química que hay entre nosotros, incluso en los silencios.',
    letter:
      'Es de esas conexiones donde no hace falta forzar la conversación ni rellenar espacios incómodos. Hay algo en nuestra vibra que simplemente encaja, y aunque no lo digamos en voz alta, los dos lo notamos.',
  },
  {
    day: 9,
    dateLabel: '9 de diciembre',
    songTitle: 'Sweet Night',
    songArtist: 'V (BTS)',
    artistGroup: 'BTS',
    quote:
      'Hay personas que llegan de la nada y lo cambian todo para bien. Tú eres una de esas.',
    letter:
      'Sin darte cuenta, le pusiste un color distinto a mis días y te volviste parte de mi rutina más bonita. Ojalá te des cuenta de lo bien que le haces a mi cabeza y a mis ganas de coincidir contigo.',
  },
  {
    day: 10,
    dateLabel: '10 de diciembre',
    songTitle: 'Slow Down',
    songArtist: 'Chase Atlantic',
    artistGroup: 'Chase Atlantic',
    quote:
      'Solo te recuerdo que me encanta tu forma de ser (y que me caes demasiado bien… tal vez un poquito más que bien).',
    letter:
      'Vamos despacio, sin correr, pero con la suficiente sinceridad como para admitir que ya no te veo simplemente como una amistad más. Me gustas así, tal cual eres.',
  },
  {
    day: 11,
    dateLabel: '11 de diciembre',
    songTitle: 'Patadas de ahogado',
    songArtist: 'Latin Mafia & HUMBE',
    artistGroup: 'Latin Mafia',
    quote:
      'Si me preguntan qué es lo más bonito de mis últimos días, definitivamente sales tú en la respuesta.',
    letter:
      'No es exageración ni cursilería, es simplemente la realidad de lo que estoy viviendo contigo. Entre tanta rutina y cosas por hacer, tú eres mi pausa favorita.',
  },
  {
    day: 12,
    dateLabel: '12 de diciembre',
    songTitle: 'Make It Right',
    songArtist: 'BTS',
    artistGroup: 'BTS',
    quote:
      'Ya vamos por la mitad de la cuenta regresiva y cada día me gusta más pasar tiempo contigo.',
    letter:
      'Qué locura cómo en tan poquito tiempo te has vuelto alguien tan especial para mí. Si la primera mitad del mes ya se sintió así de linda, no me imagino cómo terminará.',
  },
  {
    day: 13,
    dateLabel: '13 de diciembre',
    songTitle: 'Swim',
    songArtist: 'Chase Atlantic',
    artistGroup: 'Chase Atlantic',
    quote:
      'Me tienes pensando en ti mucho más de lo que probablemente te imaginas.',
    letter:
      'Apareces en mis pensamientos en momentos random: cuando escucho una canción, cuando veo algo gracioso o antes de irme a dormir. Definitivamente, me estás ganando la mente poquito a poco.',
  },
  {
    day: 14,
    dateLabel: '14 de diciembre',
    songTitle: 'Se fue la luz',
    songArtist: 'Latin Mafia',
    artistGroup: 'Latin Mafia',
    quote:
      'No soy de forzar nada, pero contigo todo se siente tan natural que da gusto.',
    letter:
      'No tenemos que fingir ni pretender ser alguien más; lo nuestro fluye solo, sin reglas ni guiones. Y esa es justamente la parte que más me atrapa de lo que estamos construyendo.',
  },
  {
    day: 15,
    dateLabel: '15 de diciembre',
    songTitle: 'Boy With Luv',
    songArtist: 'BTS',
    artistGroup: 'BTS',
    quote:
      'Me encanta lo bien que nos entendemos sin tener que explicar demasiado.',
    letter:
      'Un emoji, un meme o una mirada bastan para saber qué estamos pensando. Tener esa complicidad con alguien se siente como ir un paso adelante de todo el mundo.',
  },
  {
    day: 16,
    dateLabel: '16 de diciembre',
    songTitle: 'Heaven and Back',
    songArtist: 'Chase Atlantic',
    artistGroup: 'Chase Atlantic',
    quote:
      'Te confieso algo: ya te has vuelto parte de mis planes favoritos antes de que los hagamos.',
    letter:
      'A veces veo un lugar lindo o una película que quiero ver y automáticamente pienso: "esto debería hacerlo contigo". Aunque no lo hayamos agendado todavía, ya tienes un espacio reservado en mi agenda.',
  },
  {
    day: 17,
    dateLabel: '17 de diciembre',
    songTitle: 'Continuo atardecer',
    songArtist: 'Latin Mafia',
    artistGroup: 'Latin Mafia',
    quote:
      'Que no se pierda nunca esta costumbre tan bonita de buscarnos en medio del día.',
    letter:
      'Ese "hola, ¿cómo vas?" tuyo vale oro para mí. Es una forma sutil de decirnos que, aunque cada uno esté en su mundo, nos seguimos teniendo presentes.',
  },
  {
    day: 18,
    dateLabel: '18 de diciembre',
    songTitle: 'Just One Day',
    songArtist: 'BTS',
    artistGroup: 'BTS',
    quote:
      'Gracias por llegar con esa energía tan linda y por hacerme reír tanto.',
    letter:
      'No sabes lo terapéutico que es hablar contigo después de un día pesado. A tu lado hasta los problemas se sienten más pequeños, y las risas se sienten mucho más sinceras.',
  },
  {
    day: 19,
    dateLabel: '19 de diciembre',
    songTitle: 'Consume',
    songArtist: 'Chase Atlantic',
    artistGroup: 'Chase Atlantic',
    quote:
      'Me da mucha curiosidad saber hasta dónde nos lleva esto… pero por ahora, lo estoy disfrutando muchísimo.',
    letter:
      'Vivir el presente contigo no cuesta nada, porque cada conversación y cada momento tiene su propia magia. Sea lo que sea que pase después, ahora mismo estoy justo donde quiero estar.',
  },
  {
    day: 20,
    dateLabel: '20 de diciembre',
    songTitle: 'Juliet',
    songArtist: 'Latin Mafia',
    artistGroup: 'Latin Mafia',
    quote:
      'Si la suerte existe, la mía definitivamente tuvo que ver con cruzarme contigo.',
    letter:
      'Entre tanta gente, tantos horarios distintos y tantos caminos, qué increíble que nuestras rutas se hayan encontrado así. De verdad me alegro mucho de haber coincidido contigo.',
  },
  {
    day: 21,
    dateLabel: '21 de diciembre',
    songTitle: 'Snow Flower',
    songArtist: 'V (BTS)',
    artistGroup: 'BTS',
    quote:
      'De verdad espero que estas fechas te traten tan bien como tú me haces sentir a mí.',
    letter:
      'Te mereces días tranquilos, rodeado de gente que te quiera bonito y de momentos que te hagan feliz. Por mi parte, aquí seguiré aportando mi granito de arena para sacarte una sonrisa.',
  },
  {
    day: 22,
    dateLabel: '22 de diciembre',
    songTitle: 'OHMAMI',
    songArtist: 'Chase Atlantic',
    artistGroup: 'Chase Atlantic',
    quote:
      'No sé qué título ponerle a lo nuestro, pero me encanta que sea algo tuyo y mío.',
    letter:
      'Hay un encanto único en no definir todavía las cosas y simplemente dejarnos llevar por la tensión bonita, el cariño y las ganas de vernos. Al final, lo que importa es lo que sentimos cuando estamos juntos.',
  },
  {
    day: 23,
    dateLabel: '23 de diciembre',
    songTitle: 'Christmas Love',
    songArtist: 'Jimin (BTS)',
    artistGroup: 'BTS',
    quote:
      'Ya casi es Navidad, y tenerte en mi vida ahora mismo es un regalo muy bonito.',
    letter:
      'Sin moños, sin cajas y sin pedirlo en ninguna carta, llegaste tú para alegrarme esta temporada. Gracias por ser parte de mis días y por hacer que estas fechas se sientan tan cálidas.',
  },
  {
    day: 24,
    dateLabel: '24 de diciembre',
    songTitle: 'Siento que merezco más',
    songArtist: 'Latin Mafia',
    artistGroup: 'Latin Mafia',
    quote:
      '¡Llegamos al último día! Gracias por hacer de este cierre de año algo tan especial. Ojalá el próximo nos encuentre igual… o un poquito más cerca.',
    letter:
      'Se termina este calendario, pero ojalá no se terminen nuestras ganas de seguir eligiéndonos cada día. Que el nuevo año nos regale menos dudas, más planes juntos y la excusa perfecta para ver hacia dónde nos lleva todo esto.',
  },
];

export function getAdventDay(day: number): AdventDay {
  const clamped = Math.max(1, Math.min(TOTAL_ADVENT_DAYS, Math.floor(day)));
  return ADVENT_DAYS[clamped - 1];
}

export function formatSongLabel(entry: AdventDay): string {
  return `${entry.songTitle} – ${entry.songArtist}`;
}

export function getSpotifySearchUrl(entry: AdventDay): string {
  const query = `${entry.songTitle} ${entry.songArtist}`;
  return `https://open.spotify.com/search/${encodeURIComponent(query)}`;
}

export function getYouTubeSearchUrl(entry: AdventDay): string {
  const query = `${entry.songTitle} ${entry.songArtist}`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

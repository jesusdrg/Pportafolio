/** Texts of the page of the game. The figures come from the benchmark in the history of its repository. */
export const angel = {
  en: {
    title: 'The Angel',
    back: 'Projects',
    summary: 'The angel is the boss of a video game I am developing in Unity, and this page tells how it went from a line drawing to a fight with three attacks.',
    modelLabel: 'The angel beating its six wings in Unity',
    drawingLabel: 'Line drawing of an angel with six wings and a single eye',
    eyeLabel: 'Close-up of the eye of the angel, which follows the pointer',
    prototypeLabel: 'First prototype, where the angel flies after a blue capsule',
    drawing: {
      title: 'It began as a drawing',
      body: 'Before there was a game there was this drawing, which I made in Krita: six wings that grow out of a single eye, with no face and no body. That shape is still behind everything else, and two of its three attacks come out of its gaze.',
    },
    eye: {
      title: 'An eye that looks back',
      body: 'In Blender, the eye became a piece of its own that turns towards the player wherever they go. The pupil reacts as well: it narrows when the player is far away and widens when they come close. Here it follows your pointer.',
    },
    prototype: {
      title: 'First, a capsule on a grey floor',
      body: 'The first version had no hero and no scenery, only a blue capsule and the angel flying after it. It already had the isometric camera of the game and the flight of the boss, which is what you see in this recording.',
    },
    arena: {
      title: 'One arena, four attempts',
      body: 'I tried several styles for the ground, from painted to realistic, before settling on the one the game has today.',
      steps: [
        'Dark, cracked stone.',
        'Hand-painted watercolour.',
        'Realistic materials that blend with each other by height.',
        'The current one, with grass, warm stone and a hero in place of the capsule.',
      ],
    },
    attacks: {
      title: 'Three ways of attacking',
      body: 'Each attack burns its warning into the ground before it lands, so that every hit can be seen coming. The hero answers with a roll that makes them invulnerable for a moment.',
      list: [
        { id: 'gaze', name: 'The Gaze', body: 'The eye marks a spot, locks on to it and fires a beam that scorches the ground.' },
        { id: 'slam', name: 'The Impact', body: 'The angel rises, drops onto the arena and raises a wave that spreads outwards in a ring.' },
        { id: 'eyes', name: 'The Thousand Eyes', body: 'It covers itself with its wings, eyes open across the feathers, and all of them fire in turn.' },
      ],
    },
    speed: {
      label: 'From 28 to 77 frames per second',
      title: 'Made to run on my own laptop',
      body: 'On integrated graphics (Intel UHD 620) and at 1080p, the arena ran at 28 frames per second. I went over the shadows, the grass and the resolution of the render until it averaged 77. The game is still in development, and that figure is the floor I want to keep as it grows.',
    },
  },
  es: {
    title: 'El Ángel',
    back: 'Proyectos',
    summary: 'El ángel es el jefe de un videojuego que estoy desarrollando en Unity, y esta página cuenta cómo pasó de ser un dibujo de líneas a un combate con tres ataques.',
    modelLabel: 'El ángel batiendo sus seis alas en Unity',
    drawingLabel: 'Dibujo de líneas de un ángel con seis alas y un solo ojo',
    eyeLabel: 'Primer plano del ojo del ángel, que sigue al puntero',
    prototypeLabel: 'Primer prototipo, en el que el ángel vuela detrás de una cápsula azul',
    drawing: {
      title: 'Empezó como un dibujo',
      body: 'Antes de que hubiera un juego estaba este dibujo, que hice en Krita: seis alas que nacen de un solo ojo, sin rostro ni cuerpo. Esa forma sigue detrás de todo lo demás, y dos de sus tres ataques salen de la mirada.',
    },
    eye: {
      title: 'Un ojo que te devuelve la mirada',
      body: 'En Blender, el ojo se convirtió en una pieza independiente que gira hacia el jugador adonde quiera que vaya. La pupila también reacciona: se contrae cuando el jugador está lejos y se dilata cuando se acerca. Aquí sigue a tu puntero.',
    },
    prototype: {
      title: 'Primero, una cápsula sobre un suelo gris',
      body: 'La primera versión no tenía héroe ni escenario, solo una cápsula azul y el ángel volando detrás de ella. Ya tenía la cámara isométrica del juego y el vuelo del jefe, que es lo que se ve en esta grabación.',
    },
    arena: {
      title: 'Una arena, cuatro intentos',
      body: 'Probé varios estilos para el suelo, del pintado al realista, antes de quedarme con el que el juego tiene hoy.',
      steps: [
        'Piedra oscura y agrietada.',
        'Acuarela pintada a mano.',
        'Materiales realistas que se mezclan entre sí según su altura.',
        'La actual, con pasto, piedra cálida y un héroe en lugar de la cápsula.',
      ],
    },
    attacks: {
      title: 'Tres formas de atacar',
      body: 'Cada ataque deja su aviso quemado en el suelo antes de caer, para que todos los golpes se puedan anticipar. El héroe responde con una voltereta que lo vuelve invulnerable por un instante.',
      list: [
        { id: 'gaze', name: 'La Mirada', body: 'El ojo marca un punto, lo fija y dispara un rayo que quema el suelo.' },
        { id: 'slam', name: 'El Impacto', body: 'El ángel se eleva, cae sobre la arena y levanta una onda que se extiende en forma de anillo.' },
        { id: 'eyes', name: 'Los Mil Ojos', body: 'Se cubre con las alas, se abren ojos entre las plumas y todos disparan por turnos.' },
      ],
    },
    speed: {
      label: 'De 28 a 77 cuadros por segundo',
      title: 'Hecho para correr en mi propia laptop',
      body: 'Con una gráfica integrada (Intel UHD 620) y a 1080p, la arena corría a 28 cuadros por segundo. Revisé las sombras, el pasto y la resolución del render hasta lograr un promedio de 77. El juego sigue en desarrollo, y esa cifra es la base que quiero conservar a medida que crezca.',
    },
  },
}

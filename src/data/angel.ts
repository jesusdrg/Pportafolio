/** Texts of the page of the game. The figures come from the benchmark in the history of its repository. */
export const angel = {
  en: {
    title: 'The Angel',
    back: 'Projects',
    summary: 'The angel is the boss of a video game I am developing in Unity, and this page tells how it went from being a line drawing to becoming a fight with three attacks, including the attempts that were left along the way.',
    modelLabel: 'The angel beating its six wings in Unity',
    drawingLabel: 'Line drawing of an angel with six wings and a single eye',
    eyeLabel: 'Close-up of the eye of the angel, which follows the pointer',
    prototypeLabel: 'First prototype, where the angel flies after a blue capsule',
    drawing: {
      title: 'The idea',
      body: 'Before there was a game there was this drawing, which I made in Krita, of a being with no face and no body whose six wings grow out of a single eye. That shape is still behind everything that came later, because the three-dimensional model respects its outline and two of the three attacks of the boss come, literally, out of its gaze.',
    },
    eye: {
      title: 'The eye',
      body: 'When I took it to Blender, the eye became a piece of its own that turns towards the player wherever they go, with a pupil that reacts as well, since it narrows when the player is far away and widens as they come closer. On this page it follows your pointer, so you can check it by moving it around the picture.',
    },
    prototype: {
      title: 'First prototype',
      body: 'The first version had no hero and no scenery, only a blue capsule and the angel flying after it over an empty floor, but it already had the isometric camera of the game and the flight of the boss, which is what you see in this recording and what stayed in every version that followed.',
    },
    arena: {
      title: 'The arena',
      body: 'The ground was what changed the most, because I tried several styles, from hand-painted to realistic, before settling on the one the game has today. The angel is the same in all four pictures, so you can see how much its presence changes with what lies beneath it.',
      steps: [
        'The first attempt, with dark and cracked stone',
        'The second, painted by hand to look like watercolour',
        'The third, with realistic materials that blend with each other according to their height',
        'The current one, with grass, warm stone and a hero in place of the capsule',
      ],
    },
    attacks: {
      title: 'Attacks',
      body: 'Each attack burns its warning into the ground before it lands, so that every hit can be seen coming and losing never feels unfair. The hero, in turn, answers with a roll that makes them invulnerable for a moment, so the fight is about reading the ground and moving in time.',
      list: [
        { id: 'gaze', name: 'The Gaze', body: 'The eye marks a spot, locks on to it and fires a beam that scorches the ground.' },
        { id: 'slam', name: 'The Impact', body: 'The angel rises, drops onto the arena and raises a wave that spreads outwards in a ring.' },
        { id: 'eyes', name: 'The Thousand Eyes', body: 'It covers itself with its wings, eyes open across the feathers, and all of them fire in turn.' },
      ],
    },
    speed: {
      label: 'From 28 to 77 frames per second',
      title: 'Performance',
      body: 'On integrated graphics (Intel UHD 620) and at 1080p, the arena ran at 28 frames per second, far below what a fight that calls for quick reactions needs. I went over the shadows, the grass and the resolution of the render until it averaged 77, measured before the attacks were added, and since the game is still in development, that figure is the reference I want to keep as it grows.',
    },
  },
  es: {
    title: 'El Ángel',
    back: 'Proyectos',
    summary: 'El ángel es el jefe de un videojuego que estoy desarrollando en Unity, y esta página cuenta cómo pasó de ser un dibujo de líneas a convertirse en un combate con tres ataques, incluidos los intentos que se quedaron en el camino.',
    modelLabel: 'El ángel batiendo sus seis alas en Unity',
    drawingLabel: 'Dibujo de líneas de un ángel con seis alas y un solo ojo',
    eyeLabel: 'Primer plano del ojo del ángel, que sigue al puntero',
    prototypeLabel: 'Primer prototipo, en el que el ángel vuela detrás de una cápsula azul',
    drawing: {
      title: 'La idea',
      body: 'Antes de que hubiera un juego estaba este dibujo, que hice en Krita, de un ser sin rostro ni cuerpo con seis alas que nacen de un solo ojo. Esa forma sigue detrás de todo lo que vino después, porque el modelo en tres dimensiones respeta su silueta y dos de los tres ataques del jefe salen, literalmente, de su mirada.',
    },
    eye: {
      title: 'El ojo',
      body: 'Al llevarlo a Blender, el ojo se convirtió en una pieza independiente que gira hacia el jugador adondequiera que vaya, con una pupila que también reacciona, ya que se contrae cuando el jugador está lejos y se dilata a medida que se acerca. En esta página sigue a tu puntero, así que puedes comprobarlo moviéndolo alrededor de la imagen.',
    },
    prototype: {
      title: 'Primer prototipo',
      body: 'La primera versión no tenía héroe ni escenario, solo una cápsula azul y el ángel volando detrás de ella sobre un suelo vacío, pero en ella ya estaban la cámara isométrica del juego y el vuelo del jefe, que es lo que se ve en esta grabación y lo que se conservó en todas las versiones siguientes.',
    },
    arena: {
      title: 'La arena',
      body: 'El suelo fue lo que más cambió, porque probé varios estilos, desde el pintado a mano hasta el realista, antes de quedarme con el que el juego tiene hoy. En las cuatro imágenes el ángel es el mismo, de modo que se puede apreciar cuánto cambia su presencia según lo que tiene debajo.',
      steps: [
        'El primer intento, con piedra oscura y agrietada',
        'El segundo, pintado a mano para que pareciera acuarela',
        'El tercero, con materiales realistas que se mezclan entre sí según su altura',
        'El actual, con pasto, piedra cálida y un héroe en lugar de la cápsula',
      ],
    },
    attacks: {
      title: 'Ataques',
      body: 'Cada ataque deja su aviso quemado en el suelo antes de caer, para que todos los golpes se puedan anticipar y la derrota nunca parezca injusta. El héroe, por su parte, responde con una voltereta que lo vuelve invulnerable por un instante, así que el combate consiste en leer el suelo y moverse a tiempo.',
      list: [
        { id: 'gaze', name: 'La Mirada', body: 'El ojo marca un punto, lo fija y dispara un rayo que quema el suelo.' },
        { id: 'slam', name: 'El Impacto', body: 'El ángel se eleva, cae sobre la arena y levanta una onda que se extiende en forma de anillo.' },
        { id: 'eyes', name: 'Los Mil Ojos', body: 'Se cubre con las alas, se abren ojos entre las plumas y todos disparan por turnos.' },
      ],
    },
    speed: {
      label: 'De 28 a 77 cuadros por segundo',
      title: 'Rendimiento',
      body: 'Con una gráfica integrada (Intel UHD 620) y a 1080p, la arena corría a 28 cuadros por segundo, muy por debajo de lo que necesita un combate en el que hay que reaccionar rápido. Revisé las sombras, el pasto y la resolución del render hasta lograr un promedio de 77, medido antes de añadir los ataques, y como el juego sigue en desarrollo, esa cifra es la referencia que quiero conservar a medida que crezca.',
    },
  },
}

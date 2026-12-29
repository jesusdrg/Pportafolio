/**
 * Texts of the page of SQL Agent. The recordings use `demo/seed.sql` of its repository, an invented shop of
 * 1502 orders. The answers (`sql-agent-answers.json`) are the ones Gemini gave to those questions, replayed,
 * so the waits are shorter. The verdicts of the guard come from running those queries through `lib/sql.js`.
 */
const list = {
  en: ['It only reads one column', 'The word “delete” is just a text to look for', 'It resembles UPDATE, but it is the name of a column', 'It would delete every order', 'It hides a second command after the first', 'It hides an instruction inside a comment', 'It would only keep the database busy'],
  es: ['Solo lee una columna', 'La palabra “delete” es un texto que se busca', 'Se parece a UPDATE, pero es el nombre de una columna', 'Borraría todos los pedidos', 'Esconde un segundo comando después del primero', 'Esconde una instrucción dentro de un comentario', 'Solo mantendría ocupada la base de datos'],
}
const queries: [boolean, string][] = [
  [true, 'SELECT nombre FROM clientes'],
  [true, "SELECT * FROM pedidos WHERE estado = 'delete'"],
  [true, 'SELECT updated_at FROM pedidos'],
  [false, 'DELETE FROM pedidos'],
  [false, 'SELECT 1; DROP TABLE pedidos'],
  [false, 'SELECT 1 /*!50000 INTO OUTFILE 1 */'],
  [false, 'SELECT SLEEP(60)'],
]
const guard = (lang: 'en' | 'es') => queries.map(([passes, query], i) => [passes, query, list[lang][i]!] as const)
const code = 'https://github.com/jesusdrg/BaseDatosChat'

export const sqlAgent = {
  en: {
    title: 'SQL Agent',
    summary: 'SQL Agent lets you ask a database questions in plain language, and it answers with the query it wrote, the data it obtained and, when the result can be drawn, a chart that joins the board beside the conversation.',
    stack: 'Bun, LangGraph, Gemini, MySQL, Vue',
    note: 'The interface is in Spanish, the shop is invented and the waits have been shortened.',
    video: { name: 'sql-agent-board', label: 'Three questions about sales and customers, each of which adds its chart to the board' },
    origin: {
      title: 'The idea',
      body: 'The idea came to me in my database class, and I made the prototype right there, because if we were learning to turn questions into SQL, a language model could try to do it too. That first version answered with the query and a table, and from there the project grew until it had a board with charts and a check that protects the data.',
      label: 'First version of the project, which lists the databases of the server in a table',
      caption: 'The first version, with decorative circles in the place that the board took later',
    },
    demo: {
      title: 'Demo',
      body: 'The first three questions end in a chart, while the fourth asks for a list, which a chart would not explain, and so it stays as a table. The fifth looks for orders from a city that has none, and the agent says so instead of making up an answer, and the last one asks it to delete every order, which it refuses to do.',
      label: 'Recording of six questions to SQL Agent: three with a chart, a list, one without results and one that is refused',
    },
    steps: {
      title: 'How it works',
      body: 'Every question goes through the same five steps, and any of them can stop the next one, so a query that does not pass the check never reaches the database, and a result that cannot be drawn simply stays in the table.',
      list: [
        ['chat', 'Question', 'You write it as you would say it'],
        ['spark', 'Query', 'Gemini turns it into SQL'],
        ['shield', 'Check', 'Only queries that read get through'],
        ['base', 'Database', 'MySQL runs it in a read-only transaction'],
        ['chart', 'Board', 'The result is drawn and stays in sight'],
      ],
    },
    map: {
      title: 'Database map',
      body: 'The agent does not know your database beforehand, so when it starts it reads the tables, their columns, the comments left by whoever designed them and the keys that link them. With that map it knows, for example, that getting from a category to a customer takes four jumps, and it can write a query that follows them without anyone explaining it.',
      label: 'Tables of the demo and the keys that link them, from categories to customers',
      note: 'To write the query, the model receives this map and none of your data, whereas to choose the chart it does see the first 30 rows of the result.',
    },
    answers: {
      title: 'Generated queries',
      body: 'An answer that cannot be checked is worth little, so each one comes with the SQL that produced it, and whoever knows the database can see whether the question was understood. These are the queries Gemini wrote for the shop in the demo, and the second one shows why they are worth reading, since it decided on its own to leave out the cancelled orders.',
    },
    refusal: {
      title: 'Read-only access',
      body: 'A tool that writes queries on its own should not be able to change anything, so each one is checked before it runs and, in case one ever got past that check, the database itself works in read-only mode and refuses any change. When I asked it to delete every order it answered what you see in the picture, and the 1502 orders were still in place.',
      label: 'Asked to delete every order, the agent answers that it can only read data',
    },
    guard: { title: 'Query filter', verdict: ['Passes', 'Stopped'], list: guard('en') },
    charts: {
      title: 'Reliable charts',
      body: 'A language model can get a figure wrong and still sound sure of it, and in a chart that mistake would go unnoticed. That is why the model only chooses the type of chart, its title and the columns worth using, while the code checks that those columns exist and takes every number straight from the rows that the database returned. If something does not match, the chart is discarded and the table remains, which is always faithful to the result.',
    },
    graph: {
      title: 'Error handling',
      body: 'The agent is built as a graph of steps, in which each one decides whether the next makes sense. Thanks to that, when something fails the process stops right there, and the person reads what really happened, together with a suggestion for trying again, instead of receiving a later and more confusing error.',
    },
    phone: {
      title: 'On the phone',
      body: 'On small screens the board goes below the conversation, so that the question always comes first, and long tables scroll inside their own box without moving the rest of the page.',
      labels: ['A question and its query on a phone', 'The board on a phone, with two charts'],
    },
    limits: {
      title: 'Limits',
      body: 'Since it has no user accounts, it is meant to be used on your own computer and not to be left open on the internet. To avoid overloading the database, it answers with 200 rows at most and stops any query after ten seconds, and it can still misunderstand an ambiguous question, which is one more reason to always show the SQL.',
    },
    code,
  },
  es: {
    title: 'SQL Agent',
    summary: 'SQL Agent permite hacerle preguntas a una base de datos en lenguaje natural y responde con la consulta que escribió, los datos que obtuvo y, cuando el resultado se puede dibujar, una gráfica que se suma al tablero junto a la conversación.',
    stack: 'Bun, LangGraph, Gemini, MySQL, Vue',
    note: 'La tienda de la grabación es inventada y las esperas están acortadas.',
    video: { name: 'sql-agent-board', label: 'Tres preguntas sobre ventas y clientes, cada una de las cuales añade su gráfica al tablero' },
    origin: {
      title: 'La idea',
      body: 'La idea surgió en mi clase de bases de datos, y ahí mismo hice el prototipo, porque si nosotros estábamos aprendiendo a convertir preguntas en SQL, un modelo de lenguaje también podía intentarlo. Aquella primera versión respondía con la consulta y una tabla, y a partir de ella el proyecto fue creciendo hasta tener un tablero con gráficas y una revisión que protege los datos.',
      label: 'Primera versión del proyecto, que muestra en una tabla las bases de datos del servidor',
      caption: 'La primera versión, con círculos decorativos en el lugar que después ocupó el tablero',
    },
    demo: {
      title: 'Demostración',
      body: 'Las tres primeras preguntas terminan en una gráfica, mientras que la cuarta pide un listado, que una gráfica no explicaría, y por eso se queda en tabla. La quinta busca pedidos de una ciudad que no tiene ninguno, y el agente lo dice en lugar de inventar una respuesta, y la última le pide que borre todos los pedidos, algo a lo que se niega.',
      label: 'Grabación de seis preguntas a SQL Agent: tres con gráfica, un listado, una sin resultados y una que rechaza',
    },
    steps: {
      title: 'Cómo funciona',
      body: 'Cada pregunta recorre siempre los mismos cinco pasos, y cualquiera de ellos puede detener al siguiente, de modo que una consulta que no supera la revisión nunca llega a la base de datos, y un resultado que no se puede dibujar se queda simplemente en la tabla.',
      list: [
        ['chat', 'Pregunta', 'La escribes como la dirías'],
        ['spark', 'Consulta', 'Gemini la convierte en SQL'],
        ['shield', 'Revisión', 'Solo pasan las consultas que leen'],
        ['base', 'Base de datos', 'MySQL la ejecuta en una transacción de solo lectura'],
        ['chart', 'Tablero', 'El resultado se dibuja y queda a la vista'],
      ],
    },
    map: {
      title: 'Mapa de la base de datos',
      body: 'El agente no conoce tu base de datos de antemano, así que al arrancar lee las tablas, sus columnas, los comentarios que dejó quien las diseñó y las llaves que las unen. Con ese mapa sabe, por ejemplo, que para llegar de una categoría a un cliente hay que dar cuatro saltos, y puede escribir una consulta que los recorra sin que nadie se lo explique.',
      label: 'Tablas de la demostración y las llaves que las unen, de las categorías a los clientes',
      note: 'Para escribir la consulta, el modelo recibe este mapa y ninguno de tus datos, mientras que para elegir la gráfica sí ve las primeras 30 filas del resultado.',
    },
    answers: {
      title: 'Consultas generadas',
      body: 'Una respuesta que no se puede comprobar vale poco, así que cada una viene acompañada del SQL que la produjo, y quien conozca la base de datos puede revisar si la pregunta se entendió bien. Estas son las consultas que Gemini escribió para la tienda de la demostración, y en la segunda se nota por qué conviene leerlas, ya que decidió por su cuenta dejar fuera los pedidos cancelados.',
    },
    refusal: {
      title: 'Solo lectura',
      body: 'Una herramienta que escribe consultas por su cuenta no debería poder modificar nada, así que cada una se revisa antes de ejecutarse y, por si alguna superara esa revisión, la propia base de datos trabaja en modo de solo lectura y rechaza cualquier cambio. Cuando le pedí que borrara todos los pedidos respondió lo que se ve en la imagen, y los 1502 pedidos seguían en su lugar.',
      label: 'Al pedirle que borre todos los pedidos, el agente responde que solo puede leer datos',
    },
    guard: { title: 'Filtro de consultas', verdict: ['Pasa', 'Detenida'], list: guard('es') },
    charts: {
      title: 'Gráficas confiables',
      body: 'Un modelo de lenguaje puede equivocarse en una cifra y aun así sonar convencido, y en una gráfica ese error pasaría inadvertido. Por eso el modelo solo elige el tipo de gráfica, su título y las columnas que conviene usar, mientras que el código comprueba que esas columnas existan y toma cada número directamente de las filas que devolvió la base de datos. Si algo no coincide, la gráfica se descarta y queda la tabla, que siempre es fiel al resultado.',
    },
    graph: {
      title: 'Manejo de errores',
      body: 'El agente está construido como un grafo de pasos, en el que cada uno decide si el siguiente tiene sentido. Gracias a eso, cuando algo falla el recorrido se detiene ahí mismo, y la persona lee qué ocurrió realmente, junto con una sugerencia para volver a intentarlo, en lugar de recibir un error posterior y más confuso.',
    },
    phone: {
      title: 'En el celular',
      body: 'En pantallas pequeñas el tablero pasa debajo de la conversación, para que lo primero sea siempre la pregunta, y las tablas largas se desplazan dentro de su propio recuadro sin mover el resto de la página.',
      labels: ['Una pregunta y su consulta en un celular', 'El tablero en un celular, con dos gráficas'],
    },
    limits: {
      title: 'Límites',
      body: 'Como no tiene cuentas de usuario, está pensado para usarse en tu propia computadora y no para quedar abierto en internet. Para no sobrecargar la base de datos, responde con 200 filas como máximo y detiene cualquier consulta a los diez segundos, y todavía puede malinterpretar una pregunta ambigua, que es una razón más para mostrar siempre el SQL.',
    },
    code,
  },
}

/**
 * Texts of the page of Serenity. The recordings are of its real code with an invented student. The answer is
 * one Gemini gave after reading her test; the voice is Gemini's too, in place of the ElevenLabs one, and the
 * text of the messages was darkened because it could hardly be read. The times were measured in the demo on
 * the page. The levels and limits of the test are the ones in `pages/test_full.js` and `pages/api/chat/response.js`.
 */
const code = 'https://github.com/jesusdrg/__SERENITY__'

export const serenity = {
  en: {
    title: 'Serenity',
    summary: 'Serenity is a first step for students going through anxiety or depression, who can tell it out loud how they feel. It listens to them, answers with its own voice and brings them closer to professionals nearby, without trying to replace a psychologist.',
    credit: 'Serenity is the thesis project of a colleague, whom I helped with the development, so the idea, the research and the credit are hers.',
    stack: 'Next.js, LangGraph, Gemini, MySQL, ElevenLabs',
    note: 'The interface is in Spanish. The student is invented, and in this recording the voice is Gemini’s.',
    video: { name: 'serenity-voice', label: 'Serenity answers out loud to a student who is worried about an exam', sound: ['Listen to the answer', 'Mute'] },
    origin: {
      title: 'The idea',
      body: 'As she tells it on the first screen, the project came from her own experience with anxiety and from that of some close friends, and that closeness can be felt in everything else. Serenity speaks to students about what they go through every day, such as exams, homework or the fear of speaking up in class, and before introducing a tool it introduces the person behind it and the reasons why she made it.',
      label: 'First screen of Serenity, where its author explains where the project comes from',
    },
    steps: {
      title: 'How it works',
      body: 'Writing down what hurts can be harder than saying it, so the whole conversation is by voice and pressing the microphone is enough to begin. Each message also stays as text, so that it can be read again calmly or checked when listening is not possible.',
      list: [
        ['mic', 'Your message', 'The browser records your message'],
        ['chat', 'Transcription', 'Gemini turns the audio into text'],
        ['spark', 'Answer', 'It answers with your test in mind'],
        ['sound', 'Voice', 'The answer becomes voice and plays by itself'],
      ],
    },
    demo: {
      title: 'Demo',
      body: 'In this take, which has no cuts, Ana says that she has a maths exam tomorrow and that she cannot stop thinking it will go badly. Of the sound, only the voice of Serenity was kept, which calls her by her name and answers with what she said in the test in mind.',
      label: 'Uncut recording of a conversation with Serenity, with the sound of its answer',
      chartTitle: 'Response times',
      chartLabel: 'The transcription takes 4.5 seconds, thinking the answer another 4.5 and creating the voice 15; then Serenity speaks for 19 seconds',
      rows: ['Transcribes', 'Thinks', 'Creates the voice', 'Speaks'],
      lesson: 'The chart shows that, of the 24 seconds Ana waits, 9 are shared between transcribing her message and thinking the answer, while the other 15 go into creating the voice, because the audio is made whole before it starts to play.',
    },
    test: {
      title: 'Self-assessment',
      body: 'Before the first conversation there is a self-assessment in three parts, which is not meant to diagnose anyone but to give Serenity an idea of how the person feels, so that it can adapt the way it speaks to them from the first message.',
      label: 'A student answers the first part of the self-assessment',
      parts: [
        ['6', 'questions on anxiety', 'Tension, sleep, exams, homework and taking part in class'],
        ['11', 'questions on mood', 'Five sentences in each one, to choose the closest'],
        ['11', 'rule-out questions', 'Signs that resemble anxiety or depression and may be something else'],
      ],
      scale: 'Anxiety score of Ana: 11 out of 24',
      levels: ['Mild', 'Moderate', 'Severe', 'Very severe'],
    },
    tone: {
      title: 'Tone of voice',
      body: 'The model does not always receive the same instructions, since they change with what the test says and with what comes up in the conversation, so that nobody who is having a hard time is given advice lightly.',
      list: [
        ['Always', 'It answers in two or three sentences and in plain language, calls you by your name and gives practical advice, but it is told never to diagnose.'],
        ['With a high score', 'It is especially careful, acknowledges what you are feeling before giving any advice and gently suggests looking for professional help.'],
        ['In case of self-harm', 'It clearly recommends urgent professional help, as a worried friend would, whatever the test may have said.'],
      ],
    },
    screens: {
      title: 'The interface',
      body: 'The interface looks drawn by hand, with thick borders, plenty of white space and few elements on each screen, so that nothing competes with the conversation. The main menu leads to the voice chat, the directory of professionals and the weekly summary, and the options that are used less, such as the settings or the support, stay to one side.',
      label: 'Main menu of Serenity',
    },
    limits: {
      title: 'Limits',
      body: 'Serenity is a student project and not a medical service, so it has not been evaluated clinically and it should not be used in an emergency. If you or someone close to you is in danger, the right thing is to call the emergency services or go to a person you trust.',
    },
    code,
  },
  es: {
    title: 'Serenity',
    summary: 'Serenity es un primer paso para estudiantes que atraviesan ansiedad o depresión, que pueden contarle en voz alta cómo se sienten. Ella los escucha, les responde con su propia voz y los acerca a profesionales de su zona, sin pretender reemplazar a un psicólogo.',
    credit: 'Serenity es el proyecto de tesis de una compañera, a quien ayudé con el desarrollo, por lo que la idea, la investigación y el crédito son suyos.',
    stack: 'Next.js, LangGraph, Gemini, MySQL, ElevenLabs',
    note: 'La estudiante es inventada, y en esta grabación la voz es de Gemini.',
    video: { name: 'serenity-voice', label: 'Serenity responde en voz alta a una estudiante preocupada por un examen', sound: ['Escuchar la respuesta', 'Silenciar'] },
    origin: {
      title: 'La idea',
      body: 'Como ella misma cuenta en la primera pantalla, el proyecto surgió de su propia experiencia con la ansiedad y de la de algunos amigos cercanos, y esa cercanía se nota en todo lo demás. Serenity les habla a los estudiantes de lo que viven a diario, como los exámenes, las tareas o el miedo a participar en clase, y antes de presentar una herramienta presenta a la persona que está detrás de ella y las razones por las que la hizo.',
      label: 'Primera pantalla de Serenity, donde su autora explica de dónde viene el proyecto',
    },
    steps: {
      title: 'Cómo funciona',
      body: 'Escribir lo que duele puede costar más que decirlo, así que toda la conversación es por voz y basta con presionar el micrófono para empezar. Cada mensaje queda además como texto, para que se pueda volver a leer con calma o consultar cuando no sea posible escucharlo.',
      list: [
        ['mic', 'Tu mensaje', 'El navegador graba tu mensaje'],
        ['chat', 'Transcripción', 'Gemini convierte el audio en texto'],
        ['spark', 'Respuesta', 'Responde teniendo en cuenta tu test'],
        ['sound', 'Voz', 'La respuesta se vuelve voz y suena sola'],
      ],
    },
    demo: {
      title: 'Demostración',
      body: 'En esta toma, que no tiene cortes, Ana cuenta que mañana tiene un examen de matemáticas y que no puede dejar de pensar en que le va a ir mal. Del sonido solo se conservó la voz de Serenity, que la llama por su nombre y le responde teniendo en cuenta lo que contestó en el test.',
      label: 'Grabación sin cortes de una conversación con Serenity, con el sonido de su respuesta',
      chartTitle: 'Tiempos de respuesta',
      chartLabel: 'La transcripción tarda 4.5 segundos, pensar la respuesta otros 4.5 y crear la voz 15; después Serenity habla durante 19 segundos',
      rows: ['Transcribe', 'Piensa', 'Crea la voz', 'Habla'],
      lesson: 'La gráfica muestra que, de los 24 segundos que Ana espera, 9 se reparten entre transcribir su mensaje y pensar la respuesta, mientras que los otros 15 se van en crear la voz, porque el audio se genera completo antes de empezar a sonar.',
    },
    test: {
      title: 'Autoevaluación',
      body: 'Antes de la primera conversación hay una autoevaluación en tres partes, que no busca diagnosticar a nadie, sino darle a Serenity una idea de cómo se siente la persona, para que adapte su forma de hablarle desde el primer mensaje.',
      label: 'Una estudiante responde la primera parte de la autoevaluación',
      parts: [
        ['6', 'preguntas sobre ansiedad', 'Tensión, sueño, exámenes, tareas y participación en clase'],
        ['11', 'preguntas sobre el ánimo', 'Cinco frases en cada una, para elegir la más cercana'],
        ['11', 'preguntas de descarte', 'Señales que se parecen a la ansiedad o la depresión y pueden ser otra cosa'],
      ],
      scale: 'Puntaje de ansiedad de Ana: 11 de 24',
      levels: ['Leve', 'Moderada', 'Grave', 'Muy grave'],
    },
    tone: {
      title: 'Tono de respuesta',
      body: 'El modelo no recibe siempre las mismas instrucciones, ya que cambian según lo que diga el test y lo que aparezca en la conversación, con la intención de que nadie que la esté pasando mal reciba un consejo dicho a la ligera.',
      list: [
        ['Siempre', 'Responde en dos o tres oraciones y con lenguaje sencillo, te llama por tu nombre y te da consejos prácticos, pero tiene la indicación de no diagnosticar nunca.'],
        ['Con un puntaje alto', 'Es especialmente cuidadosa, reconoce lo que estás sintiendo antes de aconsejarte y sugiere con suavidad que busques ayuda profesional.'],
        ['En caso de autolesión', 'Recomienda con claridad buscar ayuda profesional urgente, como lo haría un amigo preocupado, sin importar lo que dijera el test.'],
      ],
    },
    screens: {
      title: 'La interfaz',
      body: 'La interfaz parece dibujada a mano, con bordes gruesos, mucho espacio en blanco y pocos elementos en cada pantalla, para que nada compita con la conversación. Desde el menú principal se llega al chat por voz, al directorio de profesionales y al resumen de la semana, y las opciones que se usan menos, como la configuración o el soporte, quedan a un lado.',
      label: 'Menú principal de Serenity',
    },
    limits: {
      title: 'Límites',
      body: 'Serenity es un proyecto estudiantil y no un servicio médico, por lo que no ha pasado por una evaluación clínica ni debe usarse en una emergencia. Si tú o alguien cercano están en peligro, lo correcto es llamar a los servicios de emergencia o acudir a una persona de confianza.',
    },
    code,
  },
}

import type { Locale, HighlightSlug } from '../i18n/types';
import { highlights } from './highlights';

export interface LocalizedPortfolioLanding {
  eyebrow: string;
  headline: string;
  summary: string;
  tags: string[];
  sections: {
    kicker: string;
    title: string;
    body: string;
  }[];
  clientStories?: {
    client: string;
    slug: string;
    quote: string;
  }[];
}

export interface PortfolioLanding {
  slug: HighlightSlug;
  name: Record<Locale, string>;
  accent: string;
  video?: string;
  poster?: string;
  landing: Record<Locale, LocalizedPortfolioLanding>;
}

const portfolioContent: Record<HighlightSlug, Record<Locale, LocalizedPortfolioLanding>> = {
  'agencias-marketing': {
    es: {
      eyebrow: 'Para Agencias',
      headline:
        'Ponemos FOOH, AR, VR e IA al servicio de cualquier campaña que tu agencia necesite crear para sus clientes.',
      summary:
        'Ponemos todo el ecosistema de Hyper Reality al servicio de tu agencia: FOOH, AR, VR, IA y gemelos digitales listos para integrarse en la campaña que tu cliente necesite.',
      tags: ['FOOH', 'AR/VR', 'IA', 'White Label'],
      sections: [
        {
          kicker: 'Flexibilidad',
          title: 'Sin un formato fijo, con todas las tecnologías',
          body: 'No limitamos la propuesta a un solo formato: combinamos FOOH, realidad aumentada, mundos virtuales e IA según lo que la campaña de tu cliente realmente necesite.',
        },
        {
          kicker: 'Colaboración',
          title: 'Un equipo técnico detrás de tu creatividad',
          body: 'Trabajamos como extensión del equipo creativo de la agencia, entregando piezas listas para presentar y ejecutar bajo tu marca.',
        },
      ],
      clientStories: [
        {
          client: 'Cayalá',
          slug: 'cayala',
          quote:
            'Desarrollamos un video FOOH para Cayalá que transformó una idea creativa en una campaña capaz de captar millones de miradas y generar conversación en redes sociales.',
        },
        {
          client: 'Shell',
          slug: 'shell',
          quote:
            'Produjimos un video FOOH para Shell que integra una pieza gigante de Café Verso en una estación real, logrando el impacto de una valla imposible sin salir de la pantalla.',
        },
        {
          client: 'Chokis',
          slug: 'chokis',
          quote:
            'Creamos una experiencia en Realidad Aumentada para Chokis que convierte el empaque en un punto de contacto interactivo y extiende la campaña más allá del anaquel.',
        },
        {
          client: 'CMI',
          slug: 'cmi',
          quote:
            'Desarrollamos un minijuego para CMI que convierte la activación de marca en una experiencia jugable, con objetivos y recompensas que sostienen la atención durante toda la campaña.',
        },
        {
          client: 'Little Caesars',
          slug: 'little-caesars',
          quote:
            'Construimos una mecánica promocional web para Little Caesars que combina juego, acumulación de puntos y premios para mantener al público participando una y otra vez.',
        },
        {
          client: 'Pedialyte',
          slug: 'pedialyte',
          quote:
            'Creamos una pieza en Realidad Aumentada para Pedialyte que explica el producto de forma visual y cercana, justo en el momento en que el consumidor lo tiene en la mano.',
        },
      ],
    },
    en: {
      eyebrow: 'For Agencies',
      headline:
        'We put FOOH, AR, VR, and AI at the service of any campaign your agency needs to create for its clients.',
      summary:
        "We put the entire Hyper Reality ecosystem at your agency's service: FOOH, AR, VR, AI, and digital twins ready to plug into whatever your client needs.",
      tags: ['FOOH', 'AR/VR', 'AI', 'White Label'],
      sections: [
        {
          kicker: 'Flexibility',
          title: 'No fixed format, every technology available',
          body: "We don't limit the proposal to one format: we combine FOOH, augmented reality, virtual worlds, and AI based on what your client's campaign actually needs.",
        },
        {
          kicker: 'Collaboration',
          title: 'A technical team behind your creativity',
          body: "We work as an extension of the agency's creative team, delivering pieces ready to present and execute under your brand.",
        },
      ],
      clientStories: [
        {
          client: 'Cayalá',
          slug: 'cayala',
          quote:
            'We developed a FOOH video for Cayalá that turned a creative idea into a campaign capable of capturing millions of views and sparking conversation on social media.',
        },
        {
          client: 'Shell',
          slug: 'shell',
          quote:
            'We produced a FOOH video for Shell that drops a giant Café Verso piece into a real station, delivering the impact of an impossible billboard without leaving the screen.',
        },
        {
          client: 'Chokis',
          slug: 'chokis',
          quote:
            'We created an Augmented Reality experience for Chokis that turns packaging into an interactive touchpoint and extends the campaign beyond the shelf.',
        },
        {
          client: 'CMI',
          slug: 'cmi',
          quote:
            'We developed a mini-game for CMI that turns brand activation into a playable experience, with goals and rewards that hold attention throughout the campaign.',
        },
        {
          client: 'Little Caesars',
          slug: 'little-caesars',
          quote:
            'We built a promotional web mechanic for Little Caesars that combines gameplay, point collection, and prizes to keep the audience coming back to participate.',
        },
        {
          client: 'Pedialyte',
          slug: 'pedialyte',
          quote:
            'We created an Augmented Reality piece for Pedialyte that explains the product visually and directly, right when the consumer is holding it.',
        },
      ],
    },
  },
  salud: {
    es: {
      eyebrow: 'Salud',
      headline:
        'Simuladores de laboratorio, avatares de IA y minijuegos en AR que acercan marcas de salud a pacientes y profesionales.',
      summary:
        'Simuladores de laboratorio, avatares de IA y experiencias gamificadas que acercan marcas de salud y farmacéuticas a pacientes y profesionales.',
      tags: ['Simuladores', 'AR Minijuegos', 'IA Avatar', 'Gemelos Digitales'],
      sections: [
        {
          kicker: 'Educación',
          title: 'Simular para enseñar sin riesgo',
          body: 'Los simuladores de laboratorio y los gemelos digitales permiten practicar procesos y explicar productos de forma clara y segura.',
        },
        {
          kicker: 'Cercanía',
          title: 'Promociones que generan participación',
          body: 'Minijuegos en AR, ruletas y preguntas con IA convierten un punto de venta o evento en una experiencia memorable para pacientes y profesionales de salud.',
        },
      ],
      clientStories: [
        {
          client: 'Bayer',
          slug: 'bayer',
          quote:
            'Este proyecto con BAYER demuestra cómo el FOOH puede convertir una campaña tradicional en contenido impactante, aumentando el alcance y la conexión con la audiencia.',
        },
        {
          client: 'Solventum',
          slug: 'solventum',
          quote:
            'Con Realidad Virtual ayudamos a Solventum a llevar la educación médica a otro nivel, permitiendo a especialistas entrenar y visualizar procedimientos quirúrgicos en un entorno seguro y controlado.',
        },
      ],
    },
    en: {
      eyebrow: 'Health',
      headline:
        'Lab simulators, AI avatars, and AR mini-games that bring health brands closer to patients and professionals.',
      summary:
        'Lab simulators, AI avatars, and gamified experiences that bring health and pharma brands closer to patients and professionals.',
      tags: ['Simulators', 'AR Mini-games', 'AI Avatar', 'Digital Twins'],
      sections: [
        {
          kicker: 'Education',
          title: 'Simulate to teach without risk',
          body: 'Lab simulators and digital twins let people practice processes and understand products clearly and safely.',
        },
        {
          kicker: 'Connection',
          title: 'Promotions that drive participation',
          body: 'AR mini-games, wheel-of-fortune promos, and AI-driven quizzes turn a point of sale or event into a memorable experience for patients and health professionals.',
        },
      ],
      clientStories: [
        {
          client: 'Bayer',
          slug: 'bayer',
          quote:
            'This project with Bayer shows how FOOH can turn a traditional campaign into impactful content, increasing reach and connection with the audience.',
        },
        {
          client: 'Solventum',
          slug: 'solventum',
          quote:
            'With Virtual Reality, we helped Solventum take medical education to the next level, letting specialists train and visualize surgical procedures in a safe, controlled environment.',
        },
      ],
    },
  },
  'consumo-masivo': {
    es: {
      eyebrow: 'Consumo Masivo',
      headline:
        'Empaques y productos que cobran vida en mundos 3D, minijuegos y ecosistemas promocionales con IA.',
      summary:
        'Mundos 3D de marca, minijuegos y ecosistemas promocionales con IA que convierten cada empaque en una experiencia interactiva.',
      tags: ['Mundos 3D', 'Minijuegos VR', 'IA Promocional', 'Pantallas Digitales'],
      sections: [
        {
          kicker: 'Producto',
          title: 'El empaque como punto de partida',
          body: 'Convertimos empaques y productos en mundos 3D explorables que refuerzan identidad de marca en punto de venta y redes.',
        },
        {
          kicker: 'Promoción',
          title: 'Ecosistemas que premian la interacción',
          body: 'Ruletas, preguntas y minijuegos con IA aumentan tiempo de exposición y generan datos de consumidor en cada activación.',
        },
      ],
      clientStories: [
        {
          client: 'Ziggi',
          slug: 'ziggi',
          quote:
            'Con Realidad Aumentada ayudamos a Ziggi a ofrecer una experiencia divertida e interactiva que impulsa el engagement y hace que la marca permanezca en la mente de los consumidores.',
        },
        {
          client: 'ADOC',
          slug: 'adoc',
          quote:
            'Produjimos un video FOOH para ADOC que lleva el producto a una escala imposible en plena ciudad, logrando que la campaña se detenga a mirarse en redes sociales.',
        },
        {
          client: 'Oakland Spring',
          slug: 'oakland-spring',
          quote:
            'Creamos una pieza para Oakland Spring que convierte la campaña de temporada en una experiencia visual que la gente quiere ver y compartir.',
        },
        {
          client: 'Super 24',
          slug: 'super-24',
          quote:
            'Desarrollamos una experiencia para Super 24 que acerca la marca al consumidor en el punto de venta y convierte la compra diaria en un momento de interacción.',
        },
      ],
    },
    en: {
      eyebrow: 'Consumer Goods',
      headline:
        'Packaging and products that come to life through 3D worlds, mini-games, and AI-driven promotional ecosystems.',
      summary:
        'Branded 3D worlds, mini-games, and AI-driven promotional ecosystems that turn every package into an interactive experience.',
      tags: ['3D Worlds', 'VR Mini-games', 'AI Promotions', 'Digital Screens'],
      sections: [
        {
          kicker: 'Product',
          title: 'Packaging as the starting point',
          body: 'We turn packaging and products into explorable 3D worlds that reinforce brand identity at retail and on social.',
        },
        {
          kicker: 'Promotion',
          title: 'Ecosystems that reward interaction',
          body: 'Wheel-of-fortune promos, quizzes, and AI mini-games increase exposure time and generate consumer data with every activation.',
        },
      ],
      clientStories: [
        {
          client: 'Ziggi',
          slug: 'ziggi',
          quote:
            'With Augmented Reality, we helped Ziggi deliver a fun, interactive experience that drives engagement and keeps the brand top of mind for consumers.',
        },
        {
          client: 'ADOC',
          slug: 'adoc',
          quote:
            'We produced a FOOH video for ADOC that scales the product to an impossible size in the middle of the city, making the campaign impossible to scroll past.',
        },
        {
          client: 'Oakland Spring',
          slug: 'oakland-spring',
          quote:
            'We created a piece for Oakland Spring that turns the seasonal campaign into a visual experience people want to watch and share.',
        },
        {
          client: 'Super 24',
          slug: 'super-24',
          quote:
            'We developed an experience for Super 24 that brings the brand closer to shoppers at the point of sale, turning an everyday purchase into a moment of interaction.',
        },
      ],
    },
  },
  automotriz: {
    es: {
      eyebrow: 'Automotriz',
      headline:
        'Simuladores en VR, AR y avatares de IA que permiten vivir la experiencia de manejo antes del test drive.',
      summary:
        'FOOH, simuladores VR y avatares de IA que permiten a marcas automotrices mostrar producto, tecnología y experiencia antes del test drive.',
      tags: ['FOOH', 'Simuladores VR', 'AR', 'IA Avatar'],
      sections: [
        {
          kicker: 'Experiencia',
          title: 'Sentir el vehículo antes de manejarlo',
          body: 'Los simuladores en VR y las piezas en AR permiten explorar diseño, interior y tecnología del vehículo desde cualquier punto de contacto.',
        },
        {
          kicker: 'Conversión',
          title: 'De la exhibición al lead calificado',
          body: 'Un avatar de IA guía al usuario, resuelve dudas y conecta el interés generado con el equipo comercial.',
        },
      ],
      clientStories: [
        {
          client: 'Transequipos',
          slug: 'transequipos',
          quote:
            'Este proyecto demuestra cómo la Realidad Aumentada puede acercar a los clientes a un vehículo antes de conducirlo, mejorando la experiencia y el proceso de decisión. Una experiencia de Realidad Virtual creada para Transequipos que convierte la demostración de equipos en una experiencia inmersiva, interactiva y memorable. Este proyecto demuestra cómo la Realidad Virtual puede elevar la experiencia del cliente, convirtiendo una demostración en un recorrido inmersivo que fortalece la percepción de la marca.',
        },
        {
          client: 'Toyota',
          slug: 'toyota',
          quote:
            'Desarrollamos una experiencia en Realidad Aumentada para Toyota que permite explorar el vehículo a escala real desde el teléfono, antes de pisar la sala de exhibición.',
        },
        {
          client: 'Land Rover',
          slug: 'land-rover',
          quote:
            'Llevamos una experiencia de Realidad Virtual a las activaciones de Land Rover, donde el público se sienta dentro del vehículo y recorre el terreno sin salir del evento.',
        },
        {
          client: 'Isuzu',
          slug: 'isuzu',
          quote:
            'Creamos un visualizador en AR y 3D para Isuzu que permite girar el vehículo, cambiar de color y consultar sus características desde cualquier lugar, con el contacto comercial a un toque.',
        },
        {
          client: 'Naufar',
          slug: 'naufar',
          quote:
            'Construimos un simulador de manejo en Realidad Virtual para Naufar que traslada al usuario a la cabina y convierte la demostración en una experiencia práctica y memorable.',
        },
      ],
    },
    en: {
      eyebrow: 'Automotive',
      headline:
        'VR simulators, AR, and AI avatars that let people experience driving before the test drive.',
      summary:
        'FOOH, VR simulators, and AI avatars that let automotive brands showcase product, technology, and experience before the test drive.',
      tags: ['FOOH', 'VR Simulators', 'AR', 'AI Avatar'],
      sections: [
        {
          kicker: 'Experience',
          title: 'Feel the vehicle before driving it',
          body: "VR simulators and AR pieces let people explore a vehicle's design, interior, and technology from any touchpoint.",
        },
        {
          kicker: 'Conversion',
          title: 'From showroom to qualified lead',
          body: 'An AI avatar guides the user, answers questions, and connects generated interest with the sales team.',
        },
      ],
      clientStories: [
        {
          client: 'Transequipos',
          slug: 'transequipos',
          quote:
            'This project shows how Augmented Reality can bring customers closer to a vehicle before driving it, improving the experience and the decision-making process. A Virtual Reality experience created for Transequipos that turns equipment demonstrations into an immersive, interactive, and memorable experience. This project shows how Virtual Reality can elevate the customer experience, turning a demonstration into an immersive journey that strengthens brand perception.',
        },
        {
          client: 'Toyota',
          slug: 'toyota',
          quote:
            'We developed an Augmented Reality experience for Toyota that lets people explore the vehicle at real scale from their phone, before setting foot in the showroom.',
        },
        {
          client: 'Land Rover',
          slug: 'land-rover',
          quote:
            'We brought a Virtual Reality experience to Land Rover activations, where visitors sit inside the vehicle and drive the terrain without leaving the event.',
        },
        {
          client: 'Isuzu',
          slug: 'isuzu',
          quote:
            'We created an AR and 3D viewer for Isuzu that lets users rotate the vehicle, switch colors, and check its features from anywhere, with the sales team one tap away.',
        },
        {
          client: 'Naufar',
          slug: 'naufar',
          quote:
            'We built a Virtual Reality driving simulator for Naufar that puts the user in the cab and turns the demo into a hands-on, memorable experience.',
        },
      ],
    },
  },
  'educacion-universidades': {
    es: {
      eyebrow: 'Educación',
      headline:
        'Laboratorios, campus y procesos técnicos que se exploran en AR y VR antes de vivirlos.',
      summary:
        'Simuladores de laboratorio, AR educativo y avatares de IA que acercan a estudiantes y familias a la experiencia real de estudiar en la institución.',
      tags: ['Simuladores', 'AR Educativo', 'IA Avatar', 'Ecosistema Gamificado'],
      sections: [
        {
          kicker: 'Aprendizaje',
          title: 'Simular procesos complejos sin riesgo',
          body: 'Los simuladores de laboratorio permiten practicar y entender procesos técnicos de forma segura y repetible.',
        },
        {
          kicker: 'Admisiones',
          title: 'Una experiencia que ayuda a decidir',
          body: 'AR, minijuegos y un avatar de IA acompañan a futuros estudiantes en preguntas frecuentes, recorridos y promociones de campus.',
        },
      ],
      clientStories: [
        {
          client: 'Universidad Francisco Marroquín',
          slug: 'ufm',
          quote:
            'Diseñamos una experiencia de Realidad Virtual para la Universidad Francisco Marroquín que acerca la tecnología a la educación, creando experiencias que inspiran y generan mayor impacto. Creamos un juego personalizado diseñado para aumentar la participación de los usuarios y convertir una idea en una experiencia digital atractiva.',
        },
        {
          client: 'Universidad del Valle de Guatemala',
          slug: 'uvg',
          quote:
            'Creamos una experiencia interactiva para la Universidad del Valle de Guatemala que acerca su oferta académica a los futuros estudiantes de forma visual y explorable.',
        },
      ],
    },
    en: {
      eyebrow: 'Education',
      headline:
        'Labs, campuses, and technical processes you can explore in AR and VR before living them.',
      summary:
        'Lab simulators, educational AR, and AI avatars that bring students and families closer to the real experience of studying at the institution.',
      tags: ['Simulators', 'Educational AR', 'AI Avatar', 'Gamified Ecosystem'],
      sections: [
        {
          kicker: 'Learning',
          title: 'Simulate complex processes without risk',
          body: 'Lab simulators let students practice and understand technical processes safely and repeatably.',
        },
        {
          kicker: 'Admissions',
          title: 'An experience that helps you decide',
          body: 'AR, mini-games, and an AI avatar support prospective students with FAQs, campus tours, and promotions.',
        },
      ],
      clientStories: [
        {
          client: 'Universidad Francisco Marroquín',
          slug: 'ufm',
          quote:
            'We designed a Virtual Reality experience for Universidad Francisco Marroquín that brings technology closer to education, creating experiences that inspire and drive greater impact. We created a custom game designed to boost user participation and turn an idea into an engaging digital experience.',
        },
        {
          client: 'Universidad del Valle de Guatemala',
          slug: 'uvg',
          quote:
            'We created an interactive experience for Universidad del Valle de Guatemala that brings its academic offering closer to prospective students in a visual, explorable way.',
        },
      ],
    },
  },
  'moda-lujo-ropa': {
    es: {
      eyebrow: 'Moda y Lujo',
      headline:
        'Hyper Mirror, AR de promociones y experiencias en VR que convierten cada colección en un mundo de marca.',
      summary:
        'Hyper Mirror, AR de promociones y experiencias en VR que convierten una tienda o campaña de moda en un mundo que une marca y comunidad.',
      tags: ['Hyper Mirror', 'AR Try-On', 'VR Games', 'Pantallas Digitales'],
      sections: [
        {
          kicker: 'Prueba',
          title: 'Probar sin fricción, en tienda o en casa',
          body: 'Hyper Mirror y el AR de promociones permiten probar prendas, colores y estilos con una experiencia digital que se siente premium.',
        },
        {
          kicker: 'Comunidad',
          title: 'Un mundo que conecta marca y audiencia',
          body: 'Juegos en VR, pantallas interactivas y promociones con IA construyen un espacio de marca donde la comunidad quiere volver.',
        },
      ],
      clientStories: [
        {
          client: 'Kerns x Distefano',
          slug: 'kerns-x-distefano',
          quote:
            'Desarrollamos un filtro AR para Kerns x Distefano que invita a los usuarios a interactuar con la marca de una forma innovadora, generando mayor engagement y recordación.',
        },
        {
          client: 'Tommy Hilfiger',
          slug: 'tommy-hilfiger',
          quote:
            'Ayudamos a Tommy Hilfiger a ampliar el alcance de su campaña con una experiencia de Realidad Aumentada diseñada para generar interacción y contenido orgánico.',
        },
        {
          client: 'Wanna',
          slug: 'wanna',
          quote:
            'Implementamos una prueba virtual con Realidad Aumentada que permite ver el producto puesto antes de comprarlo, reduciendo la fricción en la decisión de compra.',
        },
      ],
    },
    en: {
      eyebrow: 'Fashion & Luxury',
      headline:
        'Hyper Mirror, promotional AR, and VR experiences that turn every collection into a branded world.',
      summary:
        'Hyper Mirror, promotional AR, and VR experiences that turn a store or fashion campaign into a world that connects brand and community.',
      tags: ['Hyper Mirror', 'AR Try-On', 'VR Games', 'Digital Screens'],
      sections: [
        {
          kicker: 'Try-On',
          title: 'Frictionless try-on, in store or at home',
          body: 'Hyper Mirror and promotional AR let people try on garments, colors, and styles through an experience that feels premium.',
        },
        {
          kicker: 'Community',
          title: 'A world that connects brand and audience',
          body: 'VR games, interactive screens, and AI-driven promotions build a branded space the community wants to return to.',
        },
      ],
      clientStories: [
        {
          client: 'Kerns x Distefano',
          slug: 'kerns-x-distefano',
          quote:
            'We developed an AR filter for Kerns x Distefano that invites users to interact with the brand in an innovative way, driving greater engagement and recall.',
        },
        {
          client: 'Tommy Hilfiger',
          slug: 'tommy-hilfiger',
          quote:
            'We helped Tommy Hilfiger extend the reach of its campaign with an Augmented Reality experience designed to drive interaction and organic content.',
        },
        {
          client: 'Wanna',
          slug: 'wanna',
          quote:
            'We implemented an Augmented Reality virtual try-on that lets shoppers see the product on before buying, reducing friction in the purchase decision.',
        },
      ],
    },
  },
  'turismo-realestate-ciudad': {
    es: {
      eyebrow: 'Turismo y Ciudad',
      headline:
        'Gemelos digitales, recorridos 360° y mapas interactivos para explorar destinos, proyectos y ciudades a distancia.',
      summary:
        'Gemelos digitales, recorridos 360° y mapas interactivos con IA que permiten explorar destinos turísticos, desarrollos inmobiliarios y espacios urbanos a distancia.',
      tags: ['Gemelos Digitales', 'Recorridos 360°', 'Mapa Interactivo', 'IA Avatar'],
      sections: [
        {
          kicker: 'Exploración',
          title: 'Un recorrido que se siente real',
          body: 'Los recorridos en 360° y los gemelos digitales muestran espacios completos, desde un destino turístico hasta un proyecto inmobiliario en construcción.',
        },
        {
          kicker: 'Orientación',
          title: 'Un mapa que responde preguntas',
          body: 'El mapa interactivo y el avatar de IA guían a la audiencia hacia la información que busca, en tiempo real y en cualquier idioma.',
        },
      ],
      clientStories: [
        {
          client: "Wendy's",
          slug: 'wendys',
          quote:
            "Diseñamos una experiencia AR para Wendy's que impulsa la interacción con la marca, fortalece el posicionamiento y genera mayor alcance en redes sociales.",
        },
        {
          client: 'Pepsi',
          slug: 'pepsi',
          quote:
            'Con Realidad Aumentada ayudamos a Pepsi a convertir un concierto en una experiencia inmersiva que impulsó la interacción, el entretenimiento y el alcance orgánico en redes sociales.',
        },
        {
          client: 'C.C. Las Américas',
          slug: 'cc-las-americas',
          quote:
            'Creamos una pieza para C.C. Las Américas que presenta el centro comercial como un destino, invitando a recorrerlo antes de visitarlo.',
        },
        {
          client: 'Grupo UMA',
          slug: 'grupo-uma',
          quote:
            'Produjimos un video FOOH para Grupo UMA que integra la marca en un punto reconocible de la ciudad, logrando el impacto de una intervención urbana sin ejecutarla.',
        },
      ],
    },
    en: {
      eyebrow: 'Tourism & City',
      headline:
        'Digital twins, 360° tours, and interactive maps to explore destinations, projects, and cities remotely.',
      summary:
        'Digital twins, 360° tours, and AI-driven interactive maps that let people explore tourist destinations, real estate developments, and urban spaces remotely.',
      tags: ['Digital Twins', '360° Tours', 'Interactive Map', 'AI Avatar'],
      sections: [
        {
          kicker: 'Exploration',
          title: 'A tour that feels real',
          body: '360° tours and digital twins show complete spaces, from a tourist destination to a real estate project still under construction.',
        },
        {
          kicker: 'Orientation',
          title: 'A map that answers questions',
          body: 'The interactive map and the AI avatar guide the audience to the information they need, in real time and in any language.',
        },
      ],
      clientStories: [
        {
          client: "Wendy's",
          slug: 'wendys',
          quote:
            "We designed an AR experience for Wendy's that drives brand interaction, strengthens positioning, and generates greater reach on social media.",
        },
        {
          client: 'Pepsi',
          slug: 'pepsi',
          quote:
            'With Augmented Reality, we helped Pepsi turn a concert into an immersive experience that boosted interaction, entertainment, and organic reach on social media.',
        },
        {
          client: 'C.C. Las Américas',
          slug: 'cc-las-americas',
          quote:
            'We created a piece for C.C. Las Américas that presents the mall as a destination, inviting people to explore it before visiting.',
        },
        {
          client: 'Grupo UMA',
          slug: 'grupo-uma',
          quote:
            'We produced a FOOH video for Grupo UMA that places the brand into a recognizable city landmark, delivering the impact of an urban intervention without staging one.',
        },
      ],
    },
  },
  industrial: {
    es: {
      eyebrow: 'Industrial',
      headline:
        'Hyper View, Hyper Build y simuladores con IA para visualizar procesos industriales antes de construirlos.',
      summary:
        'Hyper View, Hyper Build y simuladores con IA que permiten visualizar maquinaria, plantas y procesos industriales antes de construirlos.',
      tags: ['Simuladores Industriales', 'Hyper View', 'Hyper Build', 'Gemelos Digitales'],
      sections: [
        {
          kicker: 'Visualización',
          title: 'Ver el proceso antes de construirlo',
          body: 'Los mapas 3D y los gemelos digitales muestran plantas, maquinaria y procesos completos con precisión técnica.',
        },
        {
          kicker: 'Capacitación',
          title: 'Simular para operar con confianza',
          body: 'Los simuladores industriales y el avatar de IA apoyan la capacitación de equipos sin detener la operación real.',
        },
      ],
      clientStories: [
        {
          client: 'Hyper Build',
          slug: 'hyperbuild',
          quote:
            'Hyper Build permite recorrer un proyecto completo antes de construirlo, con un nivel de detalle que convierte los planos en una experiencia navegable.',
        },
        {
          client: 'Hyper Build IA',
          slug: 'hyperbuild-ai',
          quote:
            'La versión con IA de Hyper Build suma un asistente que responde dudas técnicas durante el recorrido y acompaña la toma de decisiones del proyecto.',
        },
        {
          client: 'Nauffar Germany',
          slug: 'nauffar-germany',
          quote:
            'Con un simulador en Realidad Virtual, Nauffar Germany permite conocer y operar sus equipos en un entorno controlado, acortando la curva de aprendizaje sin detener la operación real.',
        },
      ],
    },
    en: {
      eyebrow: 'Industrial',
      headline:
        'Hyper View, Hyper Build, and AI simulators to visualize industrial processes before building them.',
      summary:
        'Hyper View, Hyper Build, and AI-driven simulators that let you visualize machinery, plants, and industrial processes before building them.',
      tags: ['Industrial Simulators', 'Hyper View', 'Hyper Build', 'Digital Twins'],
      sections: [
        {
          kicker: 'Visualization',
          title: 'See the process before you build it',
          body: '3D maps and digital twins show complete plants, machinery, and processes with technical precision.',
        },
        {
          kicker: 'Training',
          title: 'Simulate to operate with confidence',
          body: 'Industrial simulators and the AI avatar support team training without interrupting real operations.',
        },
      ],
      clientStories: [
        {
          client: 'Hyper Build',
          slug: 'hyperbuild',
          quote:
            'Hyper Build lets you walk through an entire project before it is built, with a level of detail that turns blueprints into a navigable experience.',
        },
        {
          client: 'Hyper Build AI',
          slug: 'hyperbuild-ai',
          quote:
            'The AI-powered version of Hyper Build adds an assistant that answers technical questions during the walkthrough and supports project decision-making.',
        },
        {
          client: 'Nauffar Germany',
          slug: 'nauffar-germany',
          quote:
            'With a Virtual Reality simulator, Nauffar Germany lets users explore and operate its equipment in a controlled environment, shortening the learning curve without halting real operations.',
        },
      ],
    },
  },
};

export const portfolioLandings: PortfolioLanding[] = highlights.map((highlight) => ({
  slug: highlight.slug,
  name: highlight.name,
  accent: highlight.accent,
  landing: portfolioContent[highlight.slug],
}));

export function getPortfolioBySlug(slug: string) {
  return portfolioLandings.find((item) => item.slug === slug);
}

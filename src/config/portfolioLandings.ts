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
}

export interface PortfolioLanding {
  slug: HighlightSlug;
  name: Record<Locale, string>;
  accent: string;
  video: string;
  poster: string;
  landing: Record<Locale, LocalizedPortfolioLanding>;
}

const portfolioContent: Record<HighlightSlug, Record<Locale, LocalizedPortfolioLanding>> = {
  'agencias-marketing': {
    es: {
      eyebrow: 'Para Agencias',
      headline: 'Un aliado tecnológico para cualquier campaña que imagines.',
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
    },
    en: {
      eyebrow: 'For Agencies',
      headline: 'A technology partner for any campaign you can imagine.',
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
    },
  },
  salud: {
    es: {
      eyebrow: 'Salud',
      headline: 'Tecnología que hace la salud más cercana y memorable.',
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
    },
    en: {
      eyebrow: 'Health',
      headline: 'Technology that makes healthcare more approachable and memorable.',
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
    },
  },
  'consumo-masivo': {
    es: {
      eyebrow: 'Consumo Masivo',
      headline: 'Empaques y productos que cobran vida en el punto de venta.',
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
    },
    en: {
      eyebrow: 'Consumer Goods',
      headline: 'Packaging and products that come to life at the point of sale.',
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
    },
  },
  automotriz: {
    es: {
      eyebrow: 'Automotriz',
      headline: 'Simuladores y realidad aumentada para vender la experiencia de manejo.',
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
    },
    en: {
      eyebrow: 'Automotive',
      headline: 'Simulators and augmented reality that sell the driving experience.',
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
    },
  },
  'educacion-universidades': {
    es: {
      eyebrow: 'Educación',
      headline: 'Laboratorios y campus que se exploran antes de vivirlos.',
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
    },
    en: {
      eyebrow: 'Education',
      headline: 'Labs and campuses you can explore before living them.',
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
    },
  },
  'moda-lujo-ropa': {
    es: {
      eyebrow: 'Moda y Lujo',
      headline: 'Un probador digital para cada colección.',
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
    },
    en: {
      eyebrow: 'Fashion & Luxury',
      headline: 'A digital fitting room for every collection.',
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
    },
  },
  'turismo-realestate-ciudad': {
    es: {
      eyebrow: 'Turismo y Ciudad',
      headline: 'Recorre un destino, un proyecto o una ciudad antes de visitarla.',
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
    },
    en: {
      eyebrow: 'Tourism & City',
      headline: 'Explore a destination, a project, or a city before visiting it.',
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
    },
  },
  industrial: {
    es: {
      eyebrow: 'Industrial',
      headline: 'Simuladores y gemelos digitales para procesos complejos.',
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
    },
    en: {
      eyebrow: 'Industrial',
      headline: 'Simulators and digital twins for complex processes.',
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
    },
  },
};

export const portfolioLandings: PortfolioLanding[] = highlights.map((highlight) => ({
  slug: highlight.slug,
  name: highlight.name,
  accent: highlight.accent,
  video: '',
  poster: '/images/about-visual.png',
  landing: portfolioContent[highlight.slug],
}));

export function getPortfolioBySlug(slug: string) {
  return portfolioLandings.find((item) => item.slug === slug);
}

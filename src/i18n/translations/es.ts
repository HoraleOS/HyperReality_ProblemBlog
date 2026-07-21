import type { TranslationSchema } from '../types';

export const es: TranslationSchema = {
  common: {
    title: 'Hyper Reality',
    description: 'Creamos experiencias inmersivas que conectan, sorprenden y generan impacto.',
  },
  navigation: {
    home: 'Inicio',
    services: 'Servicios',
    cases: 'Casos',
    technology: 'Tecnología',
    about: 'Nosotros',
    problem: 'El Problema',
    products: 'Productos',
    portfolio: 'Industrias',
    process: 'Proceso',
    clients: 'Clientes',
    blog: 'Blog',
    contact: 'Contacto',
  },
  hero: {
    label: 'HyperReality',
    headlinePrefix: '',
    headlineAccentFirst: 'AMPLIFICAMOS',
    headlineConnector: 'LAS INTERACCIONES ENTRE',
    headlineAccent2: 'CONSUMIDORES',
    headlineMid: 'Y',
    headlineAccent3: 'MARCAS',
    subtitle: 'Creamos experiencias inmersivas que conectan, sorprenden y generan impacto.',
    cta: 'VER EXPERIENCIAS',
    scrollHint: 'DESLIZA PARA EXPLORAR',
    readyLine1: 'READY FOR',
    readyLine2: 'HYPERREALITY?',
  },
  about: {
    label: 'Nosotros',
    titleLine1: 'CREAMOS',
    titleLine2: 'EXPERIENCIAS',
    paragraph1: `En <strong style="color:var(--color-primary)">HyperReality</strong> fusionamos <strong style="color:var(--color-primary)">tecnología avanzada</strong> y <strong style="color:var(--color-primary)">creatividad audaz</strong> para crear <strong style="color:var(--color-primary)">experiencias inmersivas</strong> que inspiran, conectan y dejan un impacto duradero. Basados en Guatemala y EE.UU., nos asociamos con marcas y agencias para romper límites, capturar la atención y redefinir la <strong style="color:var(--color-primary)">comunicación digital</strong>.`,
    paragraph2: `Usando <strong style="color:var(--color-primary)">IA</strong>, <strong style="color:var(--color-primary)">CGI</strong>, <strong style="color:var(--color-primary)">AR/VR</strong> y <strong style="color:var(--color-primary)">narrativa interactiva</strong>, convertimos ideas en experiencias <strong style="color:var(--color-primary)">inolvidables</strong> y funcionales — impulsadas por precisión, <strong style="color:var(--color-primary)">audacia</strong> e <strong style="color:var(--color-primary)">impacto emocional</strong>.`,
    tag1: 'IA',
    tag2: 'CGI',
    tag3: 'AR / VR',
    tag4: 'Narrativa Interactiva',
    imageAlt: 'HyperReality — Equipo Creativo',
  },
  problem: {
    label: 'El Problema',
    paragraph1:
      'En un mundo saturado de contenido, las marcas que no capturan atención en segundos se vuelven invisibles.',
    paragraph2:
      'Transformamos mensajes comunes en experiencias que detienen, conectan y permanecen en la mente del público.',
    statementLead: 'Porque ser visto ya no es suficiente.',
    statementAccent: '¡Hay que ser recordado!',
  },
  products: {
    label: 'Productos',
    title1: 'NUESTRAS',
    title2: 'SOLUCIONES.',
    dragHint: 'Arrastra o clic',
    seeMore: 'Ver mas',
  },
  process: {
    label: 'Roadmap',
    title1: 'LA NUEVA FORMA',
    title2: 'DE TRABAJAR CON NUESTROS CLIENTES',
    intro:
      'Un proceso colaborativo, agil y transparente para crear productos digitales, experiencias inmersivas y soluciones de IA que generan impacto real.',
    insight: 'Enfoque centrado en resultados, tecnologia de vanguardia y comunicacion constante.',
    steps: [
      {
        number: '01',
        title: 'Descubrimiento',
        description:
          'Entendemos tu negocio, objetivos y audiencia para definir el camino estrategico.',
      },
      {
        number: '02',
        title: 'Estrategia & Planificacion',
        description:
          'Disenamos la arquitectura del producto, priorizamos funcionalidades y establecemos el roadmap.',
      },
      {
        number: '03',
        title: 'Diseno & Experiencia',
        description:
          'Creamos experiencias memorables con UI/UX intuitivo y prototipos interactivos.',
      },
      {
        number: '04',
        title: 'Desarrollo',
        description:
          'Desarrollamos soluciones escalables en web, AR, VR e IA con las mejores tecnologias.',
      },
      {
        number: '05',
        title: 'Pruebas & Validacion',
        description:
          'Probamos, iteramos y optimizamos para asegurar calidad, rendimiento y usabilidad.',
      },
      {
        number: '06',
        title: 'Despliegue',
        description: 'Lanzamos el producto al mundo con integracion, monitoreo y seguridad.',
      },
      {
        number: '07',
        title: 'Crecimiento & Optimizacion',
        description:
          'Analizamos datos, medimos resultados y mejoramos continuamente para escalar tu exito.',
      },
      {
        number: '08',
        title: 'Relacion a Largo Plazo',
        description:
          'Somos tu aliado tecnologico para innovar, evolucionar y alcanzar nuevas metas juntos.',
      },
    ],
    techCard: {
      title1: 'Tecnologia que impulsa experiencias',
      title2: 'que conectan',
      items: [
        'Desarrollo Web',
        'Experiencias AR / VR',
        'Inteligencia Artificial',
        'Soluciones Interactivas',
      ],
      footer: 'Ideamos, Disenamos, Desarrollamos y',
      link: 'Conectamos.',
    },
  },
  blog: {
    label: 'Blog',
    title1: 'DESDE EL',
    title2: 'BLOG',
    readMore: 'Leer artículo',
    openInNewTab: 'abre en una nueva pestaña',
    tagsLabel: 'Etiquetas',
    tagContent3d: 'Contenido 3D',
    empty: 'Pronto publicaremos nuevas novedades.',
    viewAll: 'Leer más blogs',
  },
  contact: {
    label: 'Contacto',
    formTitle: 'Listo para crear XR?',
    title: 'Hablemos',
    subtitle: 'Construyamos tu proximo proyecto XR con Hyper.',
    fields: {
      name: {
        label: 'Nombre*',
        placeholder: 'Nombre completo',
        error: 'Ingresa solo letras y espacios.',
      },
      email: {
        label: 'E-mail*',
        placeholder: 'Correo de trabajo',
        error: 'Ingresa un correo valido.',
      },
      source: {
        label: 'Como supiste de nosotros?*',
        placeholder: 'Ej. Referido, LinkedIn, ChatGPT...',
        error: 'Cuéntanos como llegaste a Hyper.',
      },
      message: {
        label: 'Mensaje*',
        placeholder: 'Tu mensaje',
        error: 'Escribe al menos 20 caracteres.',
      },
    },
    button: 'Enviar mensaje',
    pending: 'Enviando tu mensaje...',
    success: 'Gracias, tu mensaje fue enviado. Te contactaremos pronto.',
    error: 'Hubo un error al enviar tu mensaje. Intenta de nuevo.',
    benefits: [
      'Entrega end-to-end',
      'Velocidad startup',
      'Relacion a largo plazo',
      'Propiedad total del IP',
      'Equipo world-class',
      'Nivel enterprise',
    ],
  },
  footer: {
    headline: ['Ready for', 'Hyperreality?'],
    cta: 'Contactanos',
    home: 'Inicio',
    officesLabel: 'Oficinas',
    emailLabel: 'Correo',
    phoneLabel: 'Telefono',
    tagline: 'Amplificamos las interacciones entre consumidores y marcas.',
    rights: 'All rights reserved.',
  },
  highlights: {
    titleLead: 'Nuestras',
    titleAccent: 'Industrias',
    seeMore: 'Ver mas',
    items: {
      'agencias-marketing':
        'Ponemos FOOH, AR, VR e IA al servicio de cualquier campaña que tu agencia necesite crear para sus clientes.',
      salud:
        'Simuladores de laboratorio, avatares de IA y minijuegos en AR que acercan marcas de salud a pacientes y profesionales.',
      'consumo-masivo':
        'Empaques y productos que cobran vida en mundos 3D, minijuegos y ecosistemas promocionales con IA.',
      automotriz:
        'Simuladores en VR, AR y avatares de IA que permiten vivir la experiencia de manejo antes del test drive.',
      'educacion-universidades':
        'Laboratorios, campus y procesos técnicos que se exploran en AR y VR antes de vivirlos.',
      'moda-lujo-ropa':
        'Hyper Mirror, AR de promociones y experiencias en VR que convierten cada colección en un mundo de marca.',
      'turismo-realestate-ciudad':
        'Gemelos digitales, recorridos 360° y mapas interactivos para explorar destinos, proyectos y ciudades a distancia.',
      industrial:
        'Hyper View, Hyper Build y simuladores con IA para visualizar procesos industriales antes de construirlos.',
    },
  },
  clients: {
    titleLead: 'NUESTROS',
    titleAccent: 'CLIENTES',
    subtitle: 'Marcas que ya confiaron en nosotros para crear experiencias inmersivas.',
  },
  errors: {
    generic: 'Ha ocurrido un error inesperado.',
    notFound: 'Página no encontrada.',
  },
};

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
    portfolio: 'Portfolio',
    process: 'Proceso',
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
    readyLine1: 'LA REALIDAD',
    readyLine2: 'YA NO BASTA!',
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
    postLabel: 'Blog Post',
    readMore: 'Leer artículo',
    empty: 'Pronto publicaremos nuevas novedades.',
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
    captcha: 'Captcha pendiente de activacion',
    button: 'Enviar mensaje',
    pending: 'Formulario validado. Activaremos captcha antes de enviar informacion del cliente.',
    success: 'Informacion validada correctamente.',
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
    headline: ['La realidad', 'ya no basta!'],
    cta: 'Contactanos',
    home: 'Inicio',
    officesLabel: 'Oficinas',
    emailLabel: 'Correo',
    phoneLabel: 'Telefono',
    tagline: 'Amplificamos las interacciones entre consumidores y marcas.',
    rights: 'All rights reserved.',
  },
  highlights: {
    titleLead: 'Experiencias',
    titleAccent: 'Interactivas',
    seeMore: 'Ver mas',
    items: {
      cantonesa:
        'Elevamos el antojo con un FOOH dinámico y delicioso que resalta la esencia de Cantonesa con textura, color y sabor.',
      cayala:
        'Creamos una instalación interactiva que combina 3D, motion y ambientación para transformar el espacio físico en una experiencia memorable.',
      distefano:
        'Creamos un FOOH que llevó una épica batalla de Evangelion a la ciudad, integrando un FOOH para un momento urbano inolvidable.',
      dominos:
        'Desarrollamos un FOOH monumental para “Cinco Quesos”, integrando 3D y motion tracking para un delivery a lo grande.',
      parqueLasAmericas:
        'Recreamos el centro comercial en Minecraft, dando vida a su espacio con ambientación creativa y una composición visual única.',
      oaklandPlace:
        'Transformamos Oakland Place con un FOOH de naranjas gigantes en el rooftop, realizando un FOOH para generar impacto y viralidad.',
      portales:
        'Desatamos una invasión jurásica con un FOOH inmersivo: un T-Rex y rapaces recorrieron el centro comercial para una experiencia única.',
    },
  },
  errors: {
    generic: 'Ha ocurrido un error inesperado.',
    notFound: 'Página no encontrada.',
  },
};

import type { TranslationSchema } from '../types';

export const en: TranslationSchema = {
  common: {
    title: 'Hyper Reality',
    description: 'We create immersive experiences that connect, surprise, and generate impact.',
  },
  navigation: {
    home: 'Home',
    services: 'Services',
    cases: 'Cases',
    technology: 'Technology',
    about: 'About',
    problem: 'The Problem',
    products: 'Products',
    portfolio: 'Industries',
    process: 'Process',
    clients: 'Clients',
    blog: 'Blog',
    contact: 'Contact',
  },
  hero: {
    label: 'HyperReality',
    headlinePrefix: 'WE',
    headlineAccentFirst: 'AMPLIFY',
    headlineConnector: 'INTERACTIONS BETWEEN',
    headlineAccent2: 'CONSUMERS',
    headlineMid: 'AND',
    headlineAccent3: 'BRANDS',
    subtitle: 'We create immersive experiences that connect, surprise, and generate impact.',
    cta: 'SEE EXPERIENCES',
    scrollHint: 'SCROLL TO EXPLORE',
    readyLine1: 'READY FOR',
    readyLine2: 'HYPERREALITY?',
  },
  about: {
    label: 'About Us',
    titleLine1: 'WE CREATE',
    titleLine2: 'EXPERIENCES',
    paragraph1: `At <strong style="color:var(--color-primary)">HyperReality</strong> we fuse <strong style="color:var(--color-primary)">advanced technology</strong> and <strong style="color:var(--color-primary)">bold creativity</strong> to create <strong style="color:var(--color-primary)">immersive experiences</strong> that inspire, connect and leave a lasting impact. Based in Guatemala and the U.S., we partner with brands and agencies to break boundaries, capture attention and redefine <strong style="color:var(--color-primary)">digital communication</strong>.`,
    paragraph2: `Using <strong style="color:var(--color-primary)">AI</strong>, <strong style="color:var(--color-primary)">CGI</strong>, <strong style="color:var(--color-primary)">AR/VR</strong> and <strong style="color:var(--color-primary)">interactive narrative</strong>, we turn ideas into <strong style="color:var(--color-primary)">unforgettable</strong> and functional experiences — driven by precision, <strong style="color:var(--color-primary)">boldness</strong> and <strong style="color:var(--color-primary)">emotional impact</strong>.`,
    tag1: 'AI',
    tag2: 'CGI',
    tag3: 'AR / VR',
    tag4: 'Interactive Narrative',
    imageAlt: 'HyperReality — Creative Team',
  },
  problem: {
    label: 'The Problem',
    paragraph1:
      "In a world saturated with content, brands that don't capture attention in seconds become invisible.",
    paragraph2:
      'We transform ordinary messages into experiences that stop, connect, and stay in the minds of your audience.',
    statementLead: 'Because being seen is no longer enough.',
    statementAccent: 'You need to be remembered!',
  },
  products: {
    label: 'Products',
    title1: 'OUR',
    title2: 'SOLUTIONS.',
    dragHint: 'Drag or click',
    seeMore: 'See more',
  },
  process: {
    label: 'Roadmap',
    title1: 'THE NEW WAY',
    title2: 'TO WORK WITH OUR CLIENTS',
    intro:
      'An agile, transparent and collaborative process to create digital products, immersive experiences and AI solutions that generate real impact.',
    insight: 'Focused on outcomes, advanced technology and constant communication.',
    steps: [
      {
        number: '01',
        title: 'Discovery',
        description:
          'We understand your business, goals and audience to define the strategic path.',
      },
      {
        number: '02',
        title: 'Strategy & Planning',
        description:
          'We design the product architecture, prioritize functionality and establish the roadmap.',
      },
      {
        number: '03',
        title: 'Design & Experience',
        description:
          'We create memorable experiences with intuitive UI/UX and interactive prototypes.',
      },
      {
        number: '04',
        title: 'Development',
        description:
          'We build scalable solutions across web, AR, VR and AI with the best technologies.',
      },
      {
        number: '05',
        title: 'Testing & Validation',
        description: 'We test, iterate and optimize to ensure quality, performance and usability.',
      },
      {
        number: '06',
        title: 'Deployment',
        description:
          'We launch the product into the world with integration, monitoring and security.',
      },
      {
        number: '07',
        title: 'Growth & Optimization',
        description:
          'We analyze data, measure results and improve continuously to scale your success.',
      },
      {
        number: '08',
        title: 'Long-Term Partnership',
        description:
          'We become your technology partner to innovate, evolve and reach new goals together.',
      },
    ],
    techCard: {
      title1: 'Technology that powers experiences',
      title2: 'that connect',
      items: [
        'Web Development',
        'AR / VR Experiences',
        'Artificial Intelligence',
        'Interactive Solutions',
      ],
      footer: 'We ideate, design, develop and',
      link: 'connect.',
    },
  },
  blog: {
    label: 'Blog',
    title1: 'FROM THE',
    title2: 'BLOG',
    readMore: 'Read article',
    openInNewTab: 'opens in a new tab',
    tagsLabel: 'Tags',
    tagContent3d: '3D Content',
    empty: 'New stories coming soon.',
    viewAll: 'Read more blogs',
    archive: {
      metaTitle: 'Blog | Hyper Reality',
      metaDescription:
        'Articles on augmented reality, virtual reality, CGI and immersive experiences for brands.',
      title1: 'HYPER',
      title2: 'BLOGS',
      intro: 'Ideas, cases and lessons from our extended reality projects.',
      countLabel: 'articles',
      paginationLabel: 'Article pagination',
      previous: 'Previous',
      next: 'Next',
      pageLabel: 'Page',
      ofLabel: 'of',
    },
    article: {
      publishedOn: 'Published on',
      readingTime: 'min read',
      tableOfContents: 'Content',
      tableOfContentsNav: 'Article outline',
      share: 'Share',
      shareOn: 'Share on',
      contactCta: 'Get in touch',
      back: 'Back to blog',
      coverAlt: 'Article cover image',
    },
  },
  contact: {
    label: 'Contact',
    formTitle: 'Ready to build XR?',
    title: "Let's talk",
    subtitle: 'Partner with Hyper to build your next XR project.',
    fields: {
      name: {
        label: 'Name*',
        placeholder: 'Full name',
        error: 'Use letters and spaces only.',
      },
      email: {
        label: 'E-mail*',
        placeholder: 'Work email',
        error: 'Enter a valid email address.',
      },
      source: {
        label: 'How did you hear about us?*',
        placeholder: 'e.g. Referral, LinkedIn, ChatGPT...',
        error: 'Tell us how you found Hyper.',
      },
      message: {
        label: 'Message*',
        placeholder: 'Your message',
        error: 'Write at least 20 characters.',
      },
    },
    button: 'Send Message',
    pending: 'Sending your message...',
    success: 'Thanks, your message was sent. We will reach out soon.',
    error: 'There was an error sending your message. Please try again.',
    benefits: [
      'End-to-End Delivery',
      'Startup Speed',
      'Long-Term Partnership',
      'Full IP Ownership',
      'World-Class Team',
      'Enterprise-Grade',
    ],
  },
  footer: {
    headline: ['Ready for', 'Hyperreality?'],
    cta: 'Get in touch',
    home: 'Home',
    officesLabel: 'Offices',
    emailLabel: 'Email',
    phoneLabel: 'Phone',
    tagline: 'We amplify the interactions between consumers and brands.',
    rights: 'All rights reserved.',
    socialsAriaLabel: 'Social links',
  },
  highlights: {
    titleLead: 'Our',
    titleAccent: 'Industries',
    seeMore: 'See more',
    items: {
      'agencias-marketing':
        'We put FOOH, AR, VR, and AI at the service of any campaign your agency needs to create for its clients.',
      salud:
        'Lab simulators, AI avatars, and AR mini-games that bring health brands closer to patients and professionals.',
      'consumo-masivo':
        'Packaging and products that come to life through 3D worlds, mini-games, and AI-driven promotional ecosystems.',
      automotriz:
        'VR simulators, AR, and AI avatars that let people experience driving before the test drive.',
      'educacion-universidades':
        'Labs, campuses, and technical processes you can explore in AR and VR before living them.',
      'moda-lujo-ropa':
        'Hyper Mirror, promotional AR, and VR experiences that turn every collection into a branded world.',
      'turismo-realestate-ciudad':
        'Digital twins, 360° tours, and interactive maps to explore destinations, projects, and cities remotely.',
      industrial:
        'Hyper View, Hyper Build, and AI simulators to visualize industrial processes before building them.',
    },
  },
  clients: {
    titleLead: 'OUR',
    titleAccent: 'CLIENTS',
    subtitle: 'Brands that trusted us to create immersive experiences.',
  },
  errors: {
    generic: 'An unexpected error occurred.',
    notFound: 'Page not found.',
  },
};

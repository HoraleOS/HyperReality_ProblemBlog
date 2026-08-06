import { test, expect } from '@playwright/test';
import { estimateReadingMinutes, sanitizeArticleHtml } from '../../src/features/cms/sanitize';

test.describe('sanitizeArticleHtml', () => {
  test('elimina scripts y su contenido', () => {
    const result = sanitizeArticleHtml('<p>Antes</p><script>alert(1)</script><p>Despues</p>');
    expect(result).not.toContain('script');
    expect(result).not.toContain('alert');
    expect(result).toContain('<p>Antes</p>');
    expect(result).toContain('<p>Despues</p>');
  });

  test('elimina iframes, estilos y objetos incrustados', () => {
    const result = sanitizeArticleHtml(
      '<iframe src="https://evil.test"></iframe><style>body{display:none}</style><object data="x"></object><p>Texto</p>',
    );
    expect(result).toBe('<p>Texto</p>');
  });

  test('elimina manejadores de eventos en linea', () => {
    const result = sanitizeArticleHtml('<p onclick="steal()" onerror="steal()">Texto</p>');
    expect(result).not.toContain('onclick');
    expect(result).not.toContain('onerror');
    expect(result).toContain('Texto');
  });

  test('bloquea enlaces con esquema javascript', () => {
    const result = sanitizeArticleHtml('<p><a href="javascript:alert(1)">Click</a></p>');
    expect(result).not.toContain('javascript:');
    expect(result).toContain('Click');
  });

  test('bloquea imagenes con esquema no permitido', () => {
    const result = sanitizeArticleHtml('<img src="javascript:alert(1)" alt="x">');
    expect(result).not.toContain('javascript:');
  });

  test('desenvuelve los contenedores de Elementor conservando el texto', () => {
    const result = sanitizeArticleHtml(
      '<section class="elementor-section" data-elementor-type="wp-post"><div class="elementor-element"><p>Contenido real</p></div></section>',
    );
    expect(result).toBe('<p>Contenido real</p>');
  });

  test('descarta clases, estilos y atributos data heredados del editor', () => {
    const result = sanitizeArticleHtml(
      '<p class="wpr-particle-no" data-start="12" data-end="40" style="color:red" contenteditable="true">Texto</p>',
    );
    expect(result).toBe('<p>Texto</p>');
  });

  test('degrada h1 a h2 para no competir con el titulo de la landing', () => {
    const result = sanitizeArticleHtml('<h1>Titulo interno</h1><h2>Seccion</h2>');
    expect(result).not.toContain('<h1>');
    expect(result).toContain('<h2>Titulo interno</h2>');
    expect(result).toContain('<h2>Seccion</h2>');
  });

  test('aplana h5 y h6 a h4', () => {
    const result = sanitizeArticleHtml('<h5>Cinco</h5><h6>Seis</h6>');
    expect(result).toBe('<h4>Cinco</h4><h4>Seis</h4>');
  });

  test('marca los enlaces externos como noopener en pestana nueva', () => {
    const result = sanitizeArticleHtml('<p><a href="https://externo.test/x">Externo</a></p>');
    expect(result).toContain('target="_blank"');
    expect(result).toContain('rel="noopener noreferrer"');
  });

  test('deja los enlaces internos sin target', () => {
    const result = sanitizeArticleHtml('<p><a href="/articulos/uno">Interno</a></p>');
    expect(result).not.toContain('target=');
  });

  test('trata el propio dominio como enlace interno', () => {
    const result = sanitizeArticleHtml(
      '<p><a href="https://hyperrealitycompany.com/x">Propio</a></p>',
      'https://hyperrealitycompany.com',
    );
    expect(result).not.toContain('target=');
  });

  test('difiere la carga de las imagenes', () => {
    const result = sanitizeArticleHtml('<img src="https://cdn.test/a.jpg" alt="Foto">');
    expect(result).toContain('loading="lazy"');
    expect(result).toContain('decoding="async"');
    expect(result).toContain('alt="Foto"');
  });

  test('conserva la estructura semantica del articulo', () => {
    const result = sanitizeArticleHtml(
      '<h2>Titulo</h2><p>Parrafo con <strong>fuerte</strong> y <em>enfasis</em>.</p><ul><li>Uno</li><li>Dos</li></ul><blockquote>Cita</blockquote><hr>',
    );
    expect(result).toContain('<h2>Titulo</h2>');
    expect(result).toContain('<strong>fuerte</strong>');
    expect(result).toContain('<em>enfasis</em>');
    expect(result).toContain('<li>Uno</li>');
    expect(result).toContain('<blockquote>Cita</blockquote>');
    expect(result).toContain('<hr />');
  });

  test('desenvuelve los enlaces sin destino conservando su texto', () => {
    const result = sanitizeArticleHtml('<p><a>Linkedin</a> y <a href="/x">Interno</a></p>');
    expect(result).toBe('<p>Linkedin y <a href="/x">Interno</a></p>');
  });

  test('restaura el enlace del CTA cuando su texto nombra el dominio propio', () => {
    const result = sanitizeArticleHtml(
      '<p><a>Descubre mas en hyperrealitycompany.com</a></p>',
      'https://hyperrealitycompany.com',
    );
    expect(result).toBe(
      '<p><a href="https://hyperrealitycompany.com/">Descubre mas en hyperrealitycompany.com</a></p>',
    );
  });

  test('no inventa destino cuando el texto no nombra ninguno', () => {
    const result = sanitizeArticleHtml(
      '<p>Segun <a>Google</a> el dato crece</p>',
      'https://hyperrealitycompany.com',
    );
    expect(result).toBe('<p>Segun Google el dato crece</p>');
  });

  test('elimina los iconos en linea vacios del editor', () => {
    const result = sanitizeArticleHtml('<p>Texto <i></i><b> </b><em>&nbsp;</em></p>');
    expect(result).toBe('<p>Texto </p>');
  });

  test('descarta el bloque que solo contenia un enlace sin destino vacio', () => {
    const result = sanitizeArticleHtml('<p><a><i></i></a></p><p>Real</p>');
    expect(result).toBe('<p>Real</p>');
  });

  test('elimina los bloques que quedan vacios tras limpiar', () => {
    const result = sanitizeArticleHtml('<p><span class="x"></span></p><p>&nbsp;</p><p>Real</p>');
    expect(result).toBe('<p>Real</p>');
  });

  test('preserva el espaciado dentro de pre', () => {
    const result = sanitizeArticleHtml('<pre>linea1\n  linea2</pre>');
    expect(result).toContain('linea1\n  linea2');
  });

  test('devuelve cadena vacia sin entrada', () => {
    expect(sanitizeArticleHtml('')).toBe('');
  });

  test('conserva emojis, acentos y simbolos tal como vienen', () => {
    const source = '<p>Impacto 🚀 memorable — ¿ñandú? «citas» 50 % · café ✨</p>';
    const result = sanitizeArticleHtml(source);
    for (const fragment of ['🚀', '—', '¿ñandú?', '«citas»', '·', 'café', '✨']) {
      expect(result, `falta ${fragment}`).toContain(fragment);
    }
  });

  test('conserva los videos incrustados sin reproducirlos solos', () => {
    const result = sanitizeArticleHtml(
      '<video src="https://cdn.test/a.mp4" autoplay poster="https://cdn.test/p.jpg"></video>',
    );
    expect(result).toContain('<video');
    expect(result).toContain('src="https://cdn.test/a.mp4"');
    expect(result).toContain('poster="https://cdn.test/p.jpg"');
    expect(result).toContain('controls');
    expect(result).toContain('preload="none"');
    expect(result).not.toContain('autoplay');
  });

  test('conserva la estructura de las tablas', () => {
    const result = sanitizeArticleHtml(
      '<table><caption>Datos</caption><thead><tr><th scope="col">A</th></tr></thead><tbody><tr><td colspan="2">B</td></tr></tbody></table>',
    );
    expect(result).toContain('<table>');
    expect(result).toContain('<caption>Datos</caption>');
    expect(result).toContain('<th scope="col">A</th>');
    expect(result).toContain('<td colspan="2">B</td>');
  });

  test('conserva el formato tipografico habitual del editor', () => {
    const result = sanitizeArticleHtml(
      '<p><u>sub</u> <s>tach</s> <sub>b</sub> <sup>a</sup> <mark>marca</mark> <small>peq</small></p>',
    );
    for (const tag of ['u', 's', 'sub', 'sup', 'mark', 'small']) {
      expect(result, `falta <${tag}>`).toContain(`<${tag}>`);
    }
  });
});

test.describe('estimateReadingMinutes', () => {
  test('ignora el marcado al contar palabras', () => {
    const words = Array.from({ length: 400 }, () => 'palabra').join(' ');
    expect(estimateReadingMinutes(`<p>${words}</p>`)).toBe(2);
  });

  test('nunca baja de un minuto', () => {
    expect(estimateReadingMinutes('<p>Corto</p>')).toBe(1);
  });
});

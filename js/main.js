/* ===== 1. Menú hamburguesa (móvil) ===== */
var menuBtn = document.querySelector('.menu-btn');
var menu = document.getElementById('menu');

menuBtn.addEventListener('click', function () {
  var abierto = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', abierto);
});

/* ===== 2. Marcar en el menú la página en la que estamos ===== */
var paginaActual = location.pathname.split('/').pop() || 'index.html';

document.querySelectorAll('nav a').forEach(function (enlace) {
  if (enlace.getAttribute('href') === paginaActual) {
    enlace.setAttribute('aria-current', 'page');
  }
});

/* ===== 3. Idiomas ===== */
var NOMBRES = { es: 'Español', ca: 'Català', pt: 'Português', en: 'English', fr: 'Français' };
var COPIAR = { es: ['Copiar', 'Copiado'], ca: ['Copiar', 'Copiat'], pt: ['Copiar', 'Copiado'], en: ['Copy', 'Copied'], fr: ['Copier', 'Copié'] };
var idioma = 'es';
var selector = document.querySelector('.langsel');

function cambiarIdioma(nuevo) {
  if (!NOMBRES[nuevo]) nuevo = 'es';
  idioma = nuevo;

  // Textos: cada elemento con data-i18n guarda su español la primera vez
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    if (el.textoEs === undefined) el.textoEs = el.innerHTML;
    var entrada = TRADUCCIONES[el.dataset.i18n];
    el.innerHTML = (nuevo !== 'es' && entrada[nuevo]) || el.textoEs;
  });

  // Atributos alt y aria-label
  ['alt', 'aria-label'].forEach(function (atributo) {
    document.querySelectorAll('[' + atributo + ']').forEach(function (el) {
      var clave = 'es_' + atributo;
      if (el[clave] === undefined) el[clave] = el.getAttribute(atributo);
      var t = TRADUCCIONES_ATRIBUTOS[el[clave]];
      el.setAttribute(atributo, (nuevo !== 'es' && t && t[nuevo]) || el[clave]);
    });
  });

  document.documentElement.lang = nuevo;
  document.getElementById('lang-cur').textContent = NOMBRES[nuevo];
}

selector.querySelectorAll('button[data-lang]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var nuevo = boton.dataset.lang;
    cambiarIdioma(nuevo);
    try { localStorage.setItem('fps-lang', nuevo); } catch (e) {}
    selector.removeAttribute('open');
  });
});

// Al cargar cada página, recuperar el idioma elegido antes
try {
  var guardado = localStorage.getItem('fps-lang');
  if (guardado && guardado !== 'es') cambiarIdioma(guardado);
} catch (e) {}

/* ===== 4. Botones "Copiar" (página de contacto) ===== */
document.querySelectorAll('[data-copy]').forEach(function (boton) {
  boton.addEventListener('click', function () {
    var texto = document.getElementById(boton.dataset.copy).textContent;
    navigator.clipboard.writeText(texto).then(function () {
      boton.textContent = COPIAR[idioma][1];
      setTimeout(function () { boton.textContent = COPIAR[idioma][0]; }, 1500);
    });
  });
});

/* ===== 5. Efecto parallax entre secciones =====
   Solo lo hacen la portada y los bloques altos (que ocupan al menos toda la pantalla).
   El bloque hace scroll normal hasta que se ve su final; a partir de ahí baja
   más despacio y el bloque siguiente le pasa por encima.
   Una sección con el atributo data-parallax lo hace siempre, mida lo que mida.
   Una sección con el atributo data-unir forma un solo bloque con la anterior:
   se mueven juntas, como si fueran una.
   VELOCIDAD: 0.5 = va a la mitad de velocidad (0 = sin efecto, 1 = se queda quieto).
   ALTURA_MINIMA: 1 = el bloque debe medir al menos una pantalla (0.8 = el 80%, etc.). */
var VELOCIDAD = 0.5;
var ALTURA_MINIMA = 1;
/* RETRASO (solo bloques altos): 0.4 = no empieza hasta que el final del bloque
   ha subido un 40% de la pantalla, para dar tiempo a leerlo. 0 = empieza en cuanto se ve el final. */
var RETRASO = 0.4;
var cabecera = document.querySelector('header.site');

// Agrupar las secciones en bloques
var bloques = [];
document.querySelectorAll('main > section, body > section').forEach(function (seccion) {
  if (seccion.hasAttribute('data-unir') && bloques.length) {
    bloques[bloques.length - 1].push(seccion);   // se suma al bloque anterior
  } else {
    bloques.push([seccion]);                      // empieza un bloque nuevo
  }
});

function mover(bloque, px) {
  bloque.forEach(function (seccion) {
    seccion.style.transform = px > 0 ? 'translateY(' + px + 'px)' : '';
  });
}

function aplicarParallax() {
  var alturaPantalla = window.innerHeight;
  var alturaCabecera = cabecera.offsetHeight;

  bloques.forEach(function (bloque, i) {
    // Los dos últimos bloques (Contacto y el de justo antes) no se mueven
    if (i >= bloques.length - 2) return;

    var primera = bloque[0];
    var ultima = bloque[bloque.length - 1];
    var inicio = primera.offsetTop;
    var alto = ultima.offsetTop + ultima.offsetHeight - inicio;

    // Los bloques pequeños no hacen el efecto.
    // La portada (.hero) y las secciones con data-parallax lo hacen siempre.
    var esAlto = alto >= (alturaPantalla - alturaCabecera) * ALTURA_MINIMA;
    var siempre = primera.classList.contains('hero') || primera.hasAttribute('data-parallax');
    if (!esAlto && !siempre) {
      mover(bloque, 0);
      return;
    }

    // Empieza a frenarse cuando su parte de arriba llega a la cabecera
    // o cuando su final ya ha subido lo bastante (lo que pase más tarde)
    var margen = (esAlto && !siempre) ? alturaPantalla * RETRASO : 0;
    var empieza = Math.max(inicio - alturaCabecera, inicio + alto - alturaPantalla + margen);
    mover(bloque, (window.scrollY - empieza) * VELOCIDAD);
  });
}

// Solo si la persona no ha pedido "reducir movimiento" en su sistema
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  var pendiente = false;
  window.addEventListener('scroll', function () {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () {
      aplicarParallax();
      pendiente = false;
    });
  });
  window.addEventListener('resize', aplicarParallax);
  aplicarParallax();
}

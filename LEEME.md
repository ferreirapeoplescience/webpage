# Web de Ferreira People Science

Web estática: se sube la carpeta tal cual a cualquier alojamiento. No hace falta Python ni compilar nada.

```
index.html          Inicio
servicios.html      Servicios
como-trabajo.html   Cómo trabajo
proyectos.html      Proyectos
sobre-mi.html       Sobre mí
contacto.html       Contacto
aviso-legal.html, privacidad.html, cookies.html   (con noindex)
css/estilos.css     Todos los estilos
js/main.js          Menú móvil, idiomas y botones "Copiar"
js/traducciones.js  Textos en ca, pt, en y fr
img/                Logo y foto
fonts/              Tipografías (ya en el propio servidor, sin Google Fonts)
```

## Cambiar un texto

- El español se cambia directamente en el `.html`.
- Si ese elemento lleva `data-i18n="N"`, cambia también sus traducciones en la entrada `/* N */` de `js/traducciones.js`.
- El cabecero y el pie están repetidos en todas las páginas: si cambias el menú, cámbialo en las 9.

## Pendiente antes de publicar

1. Dominio y DNS (Squarespace): **no tocar los registros MX ni los TXT de Google**, o el correo dejará de funcionar.
2. Activar HTTPS en el alojamiento.
3. Favicon e imagen para compartir (`og:image`).
4. Textos legales: revisión por la gestoría o el COPC. Traducciones: lectura final de Islena.
5. (Opcional) Para que Google indexe cada idioma: una carpeta por idioma (`/ca/`, `/en/`...) con `hreflang`.

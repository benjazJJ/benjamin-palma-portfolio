# Portafolio Personal - Benjamín Palma

Portafolio bilingüe de Benjamín Palma, desarrollador de RPA y backend. Incluye siete proyectos, un perfil técnico, experiencia, tecnologías y canales de contacto.

**Sitio en vivo** · [benjamin-palma-portfolio.vercel.app](https://benjamin-palma-portfolio.vercel.app)

[Portada de escritorio](docs/escritorio.png) · [Portada móvil](docs/movil.png) · [Animaciones de los proyectos](docs/proyectos.gif)

## Diseño y navegación

- El sitio recuerda el idioma (español o inglés) y el tema (oscuro o claro) cuando el navegador permite el almacenamiento local.
- La barra se compacta al bajar e indica la sección visible y el avance de lectura. En móvil, el icono del planeta se convierte en una flecha para volver arriba. En pantallas pequeñas, la tecla Escape cierra el menú.
- La rueda del mouse desacelera al final de cada giro. Al invertir la dirección, hacer clic o usar el teclado, la inercia se interrumpe. Los gestos táctiles y el zoom mantienen el comportamiento del navegador.
- En navegadores compatibles con las animaciones CSS vinculadas al desplazamiento, el planeta se acerca al bajar y las órbitas avanzan al recorrer la experiencia técnica. El contenido sigue disponible sin esos efectos.
- El botón de pausa detiene el giro del planeta, los destellos y el efecto del cursor. Las animaciones del fondo se pausan al salir de la portada.
- Al bajar desde la portada, el planeta se acerca hasta desaparecer y las estrellas se alinean en una cuadrícula que da paso a los proyectos. Una estrella fugaz cruza el fondo cada 23 segundos.
- El reloj orbital muestra la hora de Santiago de Chile y se detiene fuera de la portada.
- El selector bajo el planeta permite recorrer los siete proyectos con los botones o las flechas del teclado. El nombre enlaza directamente a la ficha seleccionada. Cada proyecto tiene su propio planeta, que se descarga al elegirlo.
- El botón de ampliar de cada ficha abre una vista a pantalla completa con la arquitectura, las tecnologías y los resultados.
- La constelación de Tecnologías une las herramientas utilizadas en un mismo proyecto y enlaza a las fichas relacionadas.
- La tecla `/` o el botón del pie abren una terminal con los comandos `help`, `whoami`, `projects`, `skills`, `contact`, `clear` y `exit`.
- Con mouse, una etiqueta junto al cursor indica si el elemento se puede explorar, ampliar o abrir en otra pestaña.
- Los filtros agrupan los trabajos por área y muestran cuántos coinciden. Si un enlace directo apunta a una ficha oculta, se restablece la vista completa.
- RPA TestFire permite explorar la extracción, la conciliación y la revisión humana paso a paso. Incluye contadores con métricas documentadas y la captura original del informe. Los detalles de cada proyecto se pueden abrir con el teclado.
- En Contacto, el botón de copiar confirma la acción. Si el navegador bloquea el portapapeles, selecciona la dirección para copiarla manualmente.
- La [vista previa para compartir](assets/portafolio.jpg) mide 1200 × 630 píxeles. Si cambia el dominio, actualiza las URL absolutas en `index.html`.
- El sitio respeta la preferencia de reducir movimiento del sistema. Sin JavaScript quedan disponibles el contenido en español, los enlaces y los detalles técnicos.

## Estructura del proyecto

```text
index.html       Contenido, traducciones y navegación
404.html         Página para rutas inexistentes en Vercel
styles.css       Temas, tipografía y diseño adaptable
script.js        Preferencias, navegación, estrellas y animaciones
dialogs.js       Vista ampliada y terminal, se descarga al abrirlas
assets/worlds/   Planetas de los proyectos
assets/          Imágenes, fuentes, iconos y bibliotecas locales
docs/            Capturas y GIF de demostración
```

## 🎯 Cómo usar

### Opción 1: Abrir directamente en el navegador

Simplemente abre el archivo `index.html` en tu navegador favorito.

### Opción 2: Servidor local (recomendado)

Para evitar problemas con CORS y ver el sitio como se vería en producción:

**Con Python:**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Con Node.js (npx):**
```bash
npx serve
```

**Con VS Code:**
Instala la extensión "Live Server" y haz clic derecho en `index.html` > "Open with Live Server"

Luego visita `http://localhost:8000` en tu navegador.

## ✏️ Personalización

### Cambiar información personal

1. **Edita `index.html`:**
   - Busca y reemplaza "Benjamín Palma" con tu nombre
   - Actualiza la información de contacto (email, LinkedIn, GitHub)
   - Modifica las descripciones de proyectos
   - Ajusta las tecnologías y habilidades

### Ajustar el diseño

En `styles.css`, modifica las variables de `:root` y `:root[data-theme="light"]`. Las variables `--accent`, `--text`, `--body`, `--page` y `--surface` controlan los colores principales.

Para agregar proyectos, duplica un `article.project-card` de `.project-grid` y asígnale un `id` como `proyecto-nombre`. Guarda su planeta en `assets/worlds/nombre.webp`. Conserva el texto en español y coloca la traducción en `data-en` sobre cada elemento de texto. Usa `data-en-label` para traducir los nombres accesibles.

## Recursos y movimiento

La página carga todos los recursos localmente. Las familias Space Grotesk y Manrope proceden de [Fontsource](https://fontsource.org/). Los logotipos proceden de [Devicon](https://github.com/devicons/devicon). Sus licencias se encuentran en `assets/fonts` y `assets/icons`.

[Motion](https://github.com/motiondivision/motion) detecta la entrada de los diagramas en pantalla. [Anime.js](https://github.com/juliangarnier/anime) anima los elementos en secuencia y [Ola](https://github.com/franciscop/ola) interpola el desplazamiento de las estrellas según el puntero. [gifenc](https://github.com/mattdesl/gifenc) se utilizó para la vista previa de esta documentación. La web no descarga ese GIF.

### Regenerar las bibliotecas de animación

Este paso solo hace falta al actualizar `assets/vendor/effects.min.js`. En una carpeta de trabajo temporal, crea un archivo `effects.js` con estas exportaciones.

```js
export { waapi } from "animejs/waapi";
export { inView } from "motion";
export { default as Ola } from "ola";
```

Ejecuta los comandos en esa misma carpeta y copia el resultado y las licencias a `assets/vendor/`.

```bash
npm install animejs@5.1.0 motion@15.0.3 ola@1.2.2 esbuild@0.28.2
npx esbuild effects.js --bundle --minify --global-name=Effects --outfile=effects.min.js
```

## 📦 Despliegue

### Vercel

El proyecto [benjamin-palma-portfolio](https://benjamin-palma-portfolio.vercel.app) está conectado a la rama `main` del [repositorio de GitHub](https://github.com/benjazJJ/benjamin-palma-portfolio). Cada actualización de esa rama genera un despliegue. El sitio es estático y se publica desde la raíz.

### Netlify

1. Arrastra la carpeta del proyecto a [Netlify Drop](https://app.netlify.com/drop)
2. Tu sitio se desplegará automáticamente

## 🐛 Solución de problemas

**Los iconos no se muestran**
- Comprueba que la publicación incluye `assets/icons/` y `assets/stack-icons.png`.

**Las animaciones no funcionan:**
- Asegúrate de que JavaScript esté habilitado en tu navegador
- Abre la consola (F12) para verificar errores

**El diseño se ve roto en móvil:**
- Asegúrate de tener la etiqueta viewport en el HTML
- Verifica que todos los archivos CSS estén cargando correctamente

**"remote origin already exists" en Git:**
- Verifica el remote actual: `git remote -v`
- Actualiza la URL: `git remote set-url origin https://github.com/tuusuario/tuusuario.github.io.git`

## 🔒 Seguridad del repositorio

**Por defecto, solo tú puedes hacer commits a tu repositorio.** Nadie más puede modificarlo a menos que:
- Les des acceso como colaborador
- Aceptes un pull request

**Para proteger tu rama principal:**

1. Ve a **Settings** > **Branches**
2. Click en **Add branch protection rule**
3. Branch name pattern: `main`
4. Marca: **Require pull request reviews before merging**
5. **Save changes**

Esto previene commits directos, incluso tuyos, requiriendo pull requests para todos los cambios.

## 📄 Licencia

Este proyecto es de uso libre. Puedes modificarlo y usarlo para tu propio portafolio.

## 👨‍💻 Autor

**Benjamín Palma**
- Developer especializado en Automatización & RPA, Machine Learning, Backend (Java/Spring Boot), Cloud y Big Data
- GitHub: [@benjazJJ](https://github.com/benjazJJ)
- Sitio web: [benjamin-palma-portfolio.vercel.app](https://benjamin-palma-portfolio.vercel.app)

---

**¿Encontraste un bug o tienes una sugerencia?** No dudes en abrir un issue o hacer un pull request.

**¡Buena suerte con tu portafolio! 🚀**

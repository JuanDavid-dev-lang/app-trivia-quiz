# Trivia Quiz App

Aplicación web de trivia hecha con **HTML, CSS y JavaScript vanilla** (sin frameworks ni librerías vía CDN). Usa la API pública y gratuita [Open Trivia Database](https://opentdb.com/) para obtener las preguntas.

## Funcionalidad

- Pantalla de configuración: número de preguntas (5/10/15), dificultad (fácil/media/difícil/cualquiera) y categoría (cualquiera, Conocimiento general, Ciencia y naturaleza, Videojuegos).
- La URL de la API se construye dinámicamente según la configuración elegida.
- Las preguntas y respuestas llegan HTML-encoded desde la API (`&quot;`, `&#039;`, etc.) y se decodifican de forma segura con `DOMParser`, sin insertar el string crudo en el DOM mediante `innerHTML`.
- Una pregunta a la vez, 4 opciones mezcladas aleatoriamente (correcta + incorrectas).
- Feedback visual inmediato al responder: verde para la opción correcta, rojo si se eligió una incorrecta (y se resalta cuál era la correcta).
- Barra de progreso y contador "Pregunta X de N".
- Pantalla de resultados con puntaje final, porcentaje de aciertos y botón "Jugar de nuevo".
- Mejor puntaje histórico (high score) guardado en `localStorage`.
- Manejo de errores de red/API con mensaje en la interfaz (sin `alert()`), y botón de reintentar.
- Estado de carga (spinner) mientras se obtienen las preguntas.
- Diseño responsive, mobile-first, con transiciones suaves entre pantallas.

## Archivos

- `index.html` — estructura de las pantallas (configuración, carga, error, pregunta, resultados).
- `styles.css` — estilos, tarjeta central, responsive y animaciones.
- `script.js` — lógica de la app: fetch a la API, decodificación segura, render de preguntas, puntaje y localStorage.

## Cómo usarla

Al ser HTML/CSS/JS vanilla sin build step, basta con abrir `index.html` en un navegador, o servirlo con cualquier servidor estático (por ejemplo `npx serve` o la extensión Live Server).

## API utilizada

[Open Trivia Database](https://opentdb.com/api_config.php) — no requiere API key.

Ejemplo de endpoint generado:

```
https://opentdb.com/api.php?amount=10&type=multiple&difficulty=medium&category=9
```

# Andén

App personal para aprender inglés desde cero (A1) hasta C2, pensada para hispanohablantes. Toto, un trencito, te acompaña. Funciona en PC y móvil, se instala como app y guarda el progreso.

## Qué incluye

- **Ruta**: 150 lecciones con tres vueltas cada una: conocer, producir y dominar.
- **Exámenes con nota**: ubicación, semanal, por nivel y por habilidad, con desglose y qué repasar.
- **Racha con rescate**: si faltas de 1 a 3 días, una penitencia corta (examen y, desde 2 días, una lección) salva tu racha.
- **Tarjetas** con repaso espaciado (FSRS) y mazos de tecnología, programación, datos, machine learning, LLM, trabajo y vida diaria.
- **Clase guiada diaria** y **gimnasio de verbos** con frases generadas.
- **Carrera**: preguntas contrarreloj con puntos.
- **Hablar**: sonidos difíciles, imitación de frases, grabadora y conversación.
- **Escuchar, leer y escribir**: diálogos, dictados, lecturas, artículos de dev.to y redacción con nota.
- **Canciones y series** por nivel, con 70 canciones famosas en video oficial (sin letra, por derechos de autor), y una **libreta de errores** automática.

## Cuentas

Cada persona crea su usuario y contraseña desde **Iniciar sesión**, visible en todas las pantallas, y solo ve su progreso. No se pide correo. Se guardan en Netlify Blobs: la contraseña con scrypt y las sesiones como resumen SHA-256. La clave `APP_PASSWORD` es solo del dueño: no la compartas. Sirve para su propio progreso y para restablecer contraseñas olvidadas.

Variables opcionales: `MAX_USERS` (300 por defecto) y `AI_FOR_ALL=1`, que abre la IA a todas las cuentas y gasta tus créditos.

## Desarrollo

```bash
npm install
npm run dev
npm test
npm run build
```

Para probar también las funciones del servidor: `npx netlify-cli dev`.

## Despliegue en Netlify

1. En Netlify, importa este repositorio. `netlify.toml` ya define la compilación.
2. Crea la variable `APP_PASSWORD` con una clave de 12 caracteres o más. Es la clave del dueño.
3. Vuelve a desplegar.

La IA es opcional. Se activa si el servidor tiene `ANTHROPIC_API_KEY`, ya sea tuya o la que aporta AI Gateway de Netlify. Consume créditos. `AI_MODEL` permite elegir otro modelo.

## Dónde está cada cosa

- `src/content/`: todo el material, en texto plano con un formato explicado al inicio de cada archivo.
- `src/lib/`: corrección, exámenes, repaso, fusión de progreso y voz.
- `src/pages/` y `src/ui/`: pantallas.
- `netlify/functions/`: sincronización (Netlify Blobs) e IA.

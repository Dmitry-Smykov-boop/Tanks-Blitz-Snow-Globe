# Tanks Blitz — Арсенал

3D-контейнеры, 3D-танки, ангар, история, талисманы и снежный шар, который разбивается пятью ударами.

## Запуск
    npm install && npm start      # http://localhost:10000

## Деплой на render.com
1. Залей эту папку в GitHub (`git add -A && git commit -m "Арсенал" && git push`).
2. На render.com: New → Web Service (или Blueprint) → выбери репозиторий. Настройки подхватятся из `render.yaml`.
   Если создаёшь вручную: Build Command `npm install`, Start Command `npm start`.

## Структура
- `public/index.html` — готовая игра (один файл, всё внутри).
- `server.js` — Express-сервер, отдаёт `public/` со сжатием.
- `game/` — исходники игры (React + Vite + three.js). Пересборка: `cd game && npm install && npm run build`, затем скопировать `game/dist/index.html` в `public/index.html`.

## Промокод
`SNOW2027` — однократно начисляет 20 000 золота (кнопка «+» рядом с золотом). Прогресс хранится в браузере (localStorage).

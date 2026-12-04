FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8080

WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY index.html chess.html brain.html games.html privacy.html delete-data.html manifest.webmanifest service-worker.js install.js styles.css app.js arithmetic-game.js french-curriculum.js site-shell.js auth.js chess-game.js brain-games.js multiplayer.py games.js server.py ./
COPY assets/ ./assets/
COPY .well-known/ ./.well-known/
COPY vendor/ ./vendor/
COPY videos/ ./videos/

EXPOSE 8080
CMD ["python", "server.py"]

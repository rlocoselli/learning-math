FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8080

WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY index.html chess.html brain.html styles.css app.js arithmetic-game.js site-shell.js auth.js chess-game.js brain-games.js multiplayer.py games.js server.py games.html ./
COPY vendor/ ./vendor/
COPY videos/ ./videos/

EXPOSE 8080
CMD ["python", "server.py"]

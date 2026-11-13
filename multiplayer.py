"""Persistent profiles and two-player chess rooms backed by SQLite."""
from __future__ import annotations

import json
import re
import secrets
import sqlite3
import threading
import time
from contextlib import closing
from pathlib import Path

import chess

AVATARS = ('🦊', '🐼', '🐸', '🐱', '🐻', '🦁', '🐧', '🐰')
LEVELS = ('easy', 'medium', 'hard')
_LOCK = threading.RLock()
_DB: Path | None = None


def configure(path: Path) -> None:
    global _DB
    _DB = path


def _connect():
    assert _DB is not None
    _DB.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(_DB, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute('PRAGMA busy_timeout=10000')
    db.execute('CREATE TABLE IF NOT EXISTS profiles (subject TEXT PRIMARY KEY, name TEXT NOT NULL, avatar TEXT NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS chess_rooms (code TEXT PRIMARY KEY, white TEXT NOT NULL, black TEXT, moves TEXT NOT NULL, status TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL)')
    db.execute('CREATE TABLE IF NOT EXISTS record_imports (subject TEXT PRIMARY KEY)')
    db.execute('CREATE TABLE IF NOT EXISTS arithmetic_records (subject TEXT NOT NULL, level TEXT NOT NULL, games INTEGER NOT NULL, best_score INTEGER NOT NULL, best_correct INTEGER NOT NULL, best_time INTEGER NOT NULL, last_score INTEGER NOT NULL, PRIMARY KEY(subject,level))')
    return db


def profile(subject: str) -> dict:
    with _LOCK, closing(_connect()) as db:
        row = db.execute('SELECT name, avatar FROM profiles WHERE subject=?', (subject,)).fetchone()
    return {'name': row['name'], 'avatar': row['avatar']} if row else {'name': 'Player', 'avatar': '🦊'}


def save_profile(subject: str, name: str, avatar: str) -> dict:
    if not isinstance(name, str) or not isinstance(avatar, str):
        raise ValueError('invalid_profile')
    name = name.strip()
    if not 2 <= len(name) <= 24 or not re.fullmatch(r"[\wÀ-ÿ .'-]+", name, re.UNICODE) or avatar not in AVATARS:
        raise ValueError('invalid_profile')
    with _LOCK, closing(_connect()) as db, db:
        db.execute('INSERT INTO profiles VALUES (?,?,?) ON CONFLICT(subject) DO UPDATE SET name=excluded.name, avatar=excluded.avatar', (subject, name, avatar))
    return {'name': name, 'avatar': avatar}


def records(subject: str) -> dict:
    with _LOCK, closing(_connect()) as db:
        rows = db.execute('SELECT * FROM arithmetic_records WHERE subject=?', (subject,)).fetchall()
    return {row['level']: {'games': row['games'], 'best': {'score': row['best_score'], 'correct': row['best_correct'], 'time': row['best_time']}, 'recent': [{'score': row['last_score']}]} for row in rows}


def save_record(subject: str, level: str, score: int, correct: int, elapsed: int) -> dict:
    if level not in LEVELS or type(score) is not int or type(correct) is not int or type(elapsed) is not int or not (0 <= correct <= 10 and 0 <= elapsed <= 86400):
        raise ValueError('invalid_record')
    expected = max(0, correct * 100 - (10 - correct) * 20 + max(0, 120 - elapsed) * correct // 5)
    if score != expected:
        raise ValueError('invalid_record')
    with _LOCK, closing(_connect()) as db, db:
        row = db.execute('SELECT * FROM arithmetic_records WHERE subject=? AND level=?', (subject, level)).fetchone()
        if row:
            better = score > row['best_score'] or score == row['best_score'] and elapsed < row['best_time']
            db.execute('UPDATE arithmetic_records SET games=?, best_score=?, best_correct=?, best_time=?, last_score=? WHERE subject=? AND level=?', (row['games'] + 1, score if better else row['best_score'], correct if better else row['best_correct'], elapsed if better else row['best_time'], score, subject, level))
        else:
            db.execute('INSERT INTO arithmetic_records VALUES (?,?,?,?,?,?,?)', (subject, level, 1, score, correct, elapsed, score))
    return records(subject)


def import_records(subject: str, incoming: dict) -> dict:
    if not isinstance(incoming, dict) or any(level not in LEVELS for level in incoming):
        raise ValueError('invalid_record')
    rows = []
    for level, data in incoming.items():
        if not isinstance(data, dict) or not isinstance(data.get('best'), dict):
            raise ValueError('invalid_record')
        best = data['best']
        games, score, correct, elapsed = data.get('games'), best.get('score'), best.get('correct'), best.get('time')
        if any(type(value) is not int for value in (games, score, correct, elapsed)) or not (1 <= games <= 100000 and 0 <= correct <= 10 and 0 <= elapsed <= 86400):
            raise ValueError('invalid_record')
        expected = max(0, correct * 100 - (10 - correct) * 20 + max(0, 120 - elapsed) * correct // 5)
        if score != expected:
            raise ValueError('invalid_record')
        rows.append((subject, level, games, score, correct, elapsed, score))
    with _LOCK, closing(_connect()) as db, db:
        imported = db.execute('SELECT 1 FROM record_imports WHERE subject=?', (subject,)).fetchone()
        if not imported:
            for row in rows:
                existing = db.execute('SELECT 1 FROM arithmetic_records WHERE subject=? AND level=?', row[:2]).fetchone()
                if not existing:
                    db.execute('INSERT INTO arithmetic_records VALUES (?,?,?,?,?,?,?)', row)
            db.execute('INSERT INTO record_imports VALUES (?)', (subject,))
    return records(subject)


def _board(moves: list[str]) -> chess.Board:
    board = chess.Board()
    for uci in moves:
        board.push_uci(uci)
    return board


def _view(row, subject: str) -> dict:
    moves = json.loads(row['moves'])
    board = _board(moves)
    white = profile(row['white'])
    black = profile(row['black']) if row['black'] else None
    return {'code': row['code'], 'role': 'white' if subject == row['white'] else 'black', 'white': white, 'black': black, 'moves': moves, 'fen': board.fen(), 'turn': 'white' if board.turn else 'black', 'status': row['status'], 'result': board.result(claim_draw=True) if board.is_game_over(claim_draw=True) else None}


def create_room(subject: str) -> dict:
    now = int(time.time())
    with _LOCK, closing(_connect()) as db, db:
        for _ in range(8):
            code = ''.join(secrets.choice('ABCDEFGHJKLMNPQRSTUVWXYZ23456789') for _ in range(8))
            try:
                db.execute('INSERT INTO chess_rooms VALUES (?,?,?,?,?,?,?)', (code, subject, None, '[]', 'waiting', now, now))
                row = db.execute('SELECT * FROM chess_rooms WHERE code=?', (code,)).fetchone()
                return _view(row, subject)
            except sqlite3.IntegrityError:
                continue
    raise RuntimeError('room_unavailable')


def room(code: str, subject: str) -> dict:
    if not re.fullmatch(r'[A-Z2-9]{8}', code):
        raise ValueError('invalid_code')
    with _LOCK, closing(_connect()) as db:
        row = db.execute('SELECT * FROM chess_rooms WHERE code=?', (code,)).fetchone()
        if not row or subject not in (row['white'], row['black']):
            raise ValueError('room_not_found')
        return _view(row, subject)


def join_room(code: str, subject: str) -> dict:
    if not re.fullmatch(r'[A-Z2-9]{8}', code):
        raise ValueError('invalid_code')
    with _LOCK, closing(_connect()) as db, db:
        row = db.execute('SELECT * FROM chess_rooms WHERE code=?', (code,)).fetchone()
        if not row or row['status'] != 'waiting' or row['white'] == subject:
            raise ValueError('room_unavailable')
        db.execute('UPDATE chess_rooms SET black=?, status=?, updated=? WHERE code=? AND black IS NULL', (subject, 'playing', int(time.time()), code))
        row = db.execute('SELECT * FROM chess_rooms WHERE code=?', (code,)).fetchone()
        return _view(row, subject)


def move_room(code: str, subject: str, uci: str) -> dict:
    if not isinstance(uci, str) or not re.fullmatch(r'[a-h][1-8][a-h][1-8][qrbn]?', uci):
        raise ValueError('invalid_move')
    with _LOCK, closing(_connect()) as db, db:
        row = db.execute('SELECT * FROM chess_rooms WHERE code=?', (code,)).fetchone()
        if not row or row['status'] != 'playing' or subject not in (row['white'], row['black']):
            raise ValueError('room_unavailable')
        moves = json.loads(row['moves'])
        board = _board(moves)
        if (board.turn and subject != row['white']) or (not board.turn and subject != row['black']):
            raise ValueError('not_your_turn')
        move = chess.Move.from_uci(uci)
        if move not in board.legal_moves:
            raise ValueError('invalid_move')
        board.push(move)
        moves.append(uci)
        status = 'finished' if board.is_game_over(claim_draw=True) else 'playing'
        db.execute('UPDATE chess_rooms SET moves=?, status=?, updated=? WHERE code=?', (json.dumps(moves), status, int(time.time()), code))
        row = db.execute('SELECT * FROM chess_rooms WHERE code=?', (code,)).fetchone()
        return _view(row, subject)

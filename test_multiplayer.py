import tempfile
import unittest
from pathlib import Path

import multiplayer


class MultiplayerTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        multiplayer.configure(Path(self.temp.name) / 'progress.sqlite3')

    def tearDown(self):
        self.temp.cleanup()

    def test_profile_and_records_survive_connection_reopen(self):
        multiplayer.save_profile('alice', 'Alice', '🐼')
        self.assertEqual(multiplayer.profile('alice')['avatar'], '🐼')
        with self.assertRaises(ValueError):
            multiplayer.save_profile('alice', '<script>', '🐼')
        score = 10 * 100 + 120 * 10 // 5
        multiplayer.save_record('alice', 'easy', score, 10, 0)
        self.assertEqual(multiplayer.records('alice')['easy']['best']['score'], score)
        with self.assertRaises(ValueError):
            multiplayer.save_record('alice', 'easy', 9999, 10, 0)

    def test_local_records_import_only_once(self):
        incoming = {'medium': {'games': 3, 'best': {'score': 1200, 'correct': 10, 'time': 20}}}
        first = multiplayer.import_records('alice', incoming)
        self.assertEqual(first['medium']['games'], 3)
        again = multiplayer.import_records('alice', incoming)
        self.assertEqual(again['medium']['games'], 3)

    def test_checkmate_finishes_persisted_room(self):
        code = multiplayer.create_room('alice')['code']
        multiplayer.join_room(code, 'bob')
        for subject, move in [('alice', 'f2f3'), ('bob', 'e7e5'), ('alice', 'g2g4'), ('bob', 'd8h4')]:
            result = multiplayer.move_room(code, subject, move)
        self.assertEqual(result['status'], 'finished')
        self.assertEqual(multiplayer.room(code, 'alice')['result'], '0-1')
        with self.assertRaises(ValueError):
            multiplayer.move_room(code, 'alice', 'e2e4')

    def test_two_players_and_legal_turns(self):
        code = multiplayer.create_room('alice')['code']
        with self.assertRaises(ValueError):
            multiplayer.join_room(code, 'alice')
        joined = multiplayer.join_room(code, 'bob')
        self.assertEqual(joined['role'], 'black')
        with self.assertRaises(ValueError):
            multiplayer.move_room(code, 'bob', 'e7e5')
        with self.assertRaises(ValueError):
            multiplayer.move_room(code, 'alice', 'e2e5')
        moved = multiplayer.move_room(code, 'alice', 'e2e4')
        self.assertEqual(moved['turn'], 'black')
        moved = multiplayer.move_room(code, 'bob', 'e7e5')
        self.assertEqual(moved['moves'], ['e2e4', 'e7e5'])
        with self.assertRaises(ValueError):
            multiplayer.room(code, 'stranger')


if __name__ == '__main__':
    unittest.main()

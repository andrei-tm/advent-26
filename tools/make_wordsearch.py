"""
Makes a small word search for the "very easy" level.

    python3 tools/make_wordsearch.py MAMA 4
    python3 tools/make_wordsearch.py DANIEL 6

It prints lines you can paste into questions.yaml. The word is hidden once,
across (left to right) or down (top to bottom), and the other letters are
chosen so the word doesn't appear anywhere else, not even backwards or
diagonally. Run it again for a different grid, or add a number at the end
(a "seed") to get the same grid every time.
"""

import random
import sys

DIRS = [(0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)]


def count(grid, word):
    n = len(grid)
    total = 0
    for r in range(n):
        for c in range(n):
            for dr, dc in DIRS:
                ok = True
                for i, ch in enumerate(word):
                    rr, cc = r + dr * i, c + dc * i
                    if not (0 <= rr < n and 0 <= cc < n) or grid[rr][cc] != ch:
                        ok = False
                        break
                total += ok
    # a palindrome would be found twice (forwards and backwards) from one spot
    return total


def make(word, size, rng):
    others = 'BCDFGHKLOPRSTUVZ'
    pool = word + others  # use the word's own letters too, so it's a real search
    expected = 2 if word == word[::-1] else 1
    for _ in range(20000):
        grid = [[rng.choice(pool) for _ in range(size)] for _ in range(size)]
        down = rng.random() < 0.5
        r = rng.randrange(size - (len(word) - 1 if down else 0))
        c = rng.randrange(size - (0 if down else len(word) - 1))
        for i, ch in enumerate(word):
            grid[r + i if down else r][c if down else c + i] = ch
        if count(grid, word) == expected:
            return [''.join(row) for row in grid]
    raise SystemExit('Could not make a grid. Try a bigger size.')


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    word = sys.argv[1].upper()
    size = int(sys.argv[2])
    if len(word) > size:
        raise SystemExit('The grid must be at least as wide as the word.')
    rng = random.Random(sys.argv[3] if len(sys.argv) > 3 else None)
    grid = make(word, size, rng)
    print(f'      wordsearch:')
    print(f'        word: {word}')
    print(f'        grid:')
    for row in grid:
        print(f'          - {" ".join(row)}')


if __name__ == '__main__':
    main()

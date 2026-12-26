#!/usr/bin/env python3
"""The line sings: one bowed note (hers who draws) and one hummed note (hers who follows) at five heights; the game bends them to the pitch it needs. (Finn, with Echo's bow and voice)"""
from music import *
def one(x, sec): y = room(x, 1.6, .3, 3200, .02); y = y[:int(sec * SR)]; return fade(filt(y, 90, 9000, 2), .004, .5)
def line_note(n):   # a stroke: bite, then it opens and lets go. A little breath over the fingerboard an octave up
    a = bow(n, .42, .05, 1.9, .004, VIOLA, 1.05, .7, .25); b = bow(n + 12, .3, .12, 1.5, .004, VIOLA, .4, 1.6); a = a.copy(); a[:len(b)] += b * .22; t = T(len(a) / SR + .01)[:len(a)]; return a * (.55 + .45 * np.exp(-t / .5))
def her_note(n): return voice(n, .55, 1, .09, 1.5)
def even(x, r): return np.tanh(x * r / np.sqrt((x[:SR] ** 2).mean()) * 1.1) / 1.1
if __name__ == '__main__':
    for i, n in enumerate((56, 60, 64, 68, 72)):
        save(f'sing{i}', even(one(line_note(n), 2.6), .16), 56, raw=True); save(f'hum{i}', even(one(her_note(n), 2.3), .13), 48, raw=True); print(i, n)

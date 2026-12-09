# "เมล็ด" sound design. Runs inside tools/audio.py with: shots (timeline list), find(scene,k), S(i),
# buses music/sfx/amb, every function of engine/audio_lib.py, SR, N, DUR, rng.
# ---------------- MUSIC ----------------
# Act 1: gentle piano (Am F C G), quarter = 0.6 s
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
mel1 = [76, 74, 72, 74, 76, 79, 76, 74, 72, 71, 72, 74]
t = 1.6; b = .6
for bar in range(6):
    ch = prog[bar % 4]
    add(music, piano(ch[0] - 12, 3, .35), t)
    for j, m in enumerate(ch): add(music, piano(m, 2.4, .18), t + .6 + j * .3 * 0)
    if bar >= 1: add(music, piano(mel1[(bar * 2) % 12], 1.4, .25), t + .3); add(music, piano(mel1[(bar * 2 + 1) % 12], 1.4, .22), t + 1.5)
    t += b * 4
    if t > find('calendar') - .3: break
# Montage: pad + pulsing low note
m0, m1 = find('calendar'), find('low')
add(music, pad([57, 64, 69], m1 - m0 + .6, .22), m0 - .2)
tt = m0
while tt < m1 - 2.2:
    add(music, piano(45, 1.0, .25), tt); tt += .6
# low point: nothing; card 2: one low note
add(music, piano(45, 4, .3), find('card', 1) + .3); add(music, piano(64, 4, .12), find('card', 1) + .3)
# Act 3: piano returns (F C G Am -> F G C)
a3 = find('shopOTSgard', 1); tl = find('room', 2)
prog3 = [[53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64]]
t = a3; k = 0
while t < tl - .2:
    ch = prog3[k % 4]; add(music, piano(ch[0] - 12, 3, .33), t)
    for j, m in enumerate(ch): add(music, piano(m + 12, 1.5, .12), t + j * .4)
    t += 2.4; k += 1
# time-lapse: accelerating arpeggio
sp = [s for s in shots if s['scene'] == 'peek'][-1]['s']
t = tl; step = .32; arp = [60, 64, 67, 72, 67, 64]
i = 0
while t < sp - .1:
    add(music, piano(arp[i % 6] + (5 if t > tl + 2 else 0), 1.0, .16), t); t += step; step = max(.14, step * .97); i += 1
add(music, pad([53, 60, 65, 69], sp - tl + .5, .16), tl)
# sprout + final: warm swell + melody
add(music, pad([48, 55, 60, 64, 67], 60 - sp, .3), sp - .3)
for j, (m, d) in enumerate([(72, 0), (74, .9), (76, 1.8), (79, 2.7), (77, 3.6), (76, 4.2), (72, 5.1), (74, 6.0), (72, 7.0)]):
    add(music, piano(m, 2.5, .3), sp + .2 + d)
for j, base in enumerate([36, 43, 41, 36]): add(music, piano(base, 4, .35), sp + j * 2.0)
add(music, piano(48, 5, .35), 57.0); add(music, piano(60, 5, .2), 57.0); add(music, piano(64, 5, .18), 57.05); add(music, piano(67, 5, .16), 57.1)
music = reverb(music, 2.6, .5)
music[:, int((DUR - 1.0) * SR):] *= np.linspace(1, 0, N - int((DUR - 1.0) * SR))
add(sfx, chime(), find('shopWide') + .1, .6, .3)
add(sfx, slide(), find('shopOTSgard') + 1.4, 1.0)
tp = find('topPot'); add(sfx, thud(), tp + 1.25, .8); add(sfx, slide(), tp + .2, .6)
cal_i = 0
for s in shots:
    if s['scene'] == 'calendar':
        add(sfx, ping(84 + [0, 2, 4, 5, 7, 9][cal_i % 6]), s['s'], .7, .1)  # rising motif each day
        add(sfx, tear(), s['s'] + .25, .9, .2); cal_i += 1
digs = [s for s in shots if s['scene'] == 'topPot'][1:4]
for s in digs: add(sfx, dig(s['d']), s['s'], .9, -.1)
rm2 = [s for s in shots if s['scene'] == 'room'][1]; add(sfx, pour(1.0), rm2['s'] + .4, .8, -.2)
palm = [s for s in shots if s['scene'] == 'topPot'][4]['s']; add(sfx, thump_low(), palm + .7, .8)
wr = [s for s in shots if s['scene'] == 'topPot'][5]['s']; add(sfx, marker(1.6), wr + .3, 1.0, .1)
t = tl
while t < sp - .1: add(sfx, tick(), t, .5, rng.uniform(-.3, .3)); t += .25
add(sfx, pok(), sp + .55, .9); add(sfx, pok(), sp + 1.3, .6)
# ambience: rain in low point (+ under card), room tone, birds at the end
lo = find('low'); c2 = find('card', 1)
n = int((c2 + 2.5 - lo) * SR); r = bp_fft(noise(n), 400, 9000) * .12 * env(n, .8, 2.0)
drops = np.zeros(n)
for k in range(int(n / SR * 30)):
    i = rng.integers(0, n - 2000); tt = np.arange(1500) / SR; drops[i:i + 1500] += np.sin(2 * np.pi * rng.uniform(2000, 5000) * tt) * np.exp(-tt * 200) * .15
add(amb, r + drops, lo - .3, 1.0)
rt = bp_fft(noise(N), 80, 600) * .03
for s in shots:
    if s['scene'] in ('card', 'title'):
        i0, i1 = int(s['s'] * SR), int((s['s'] + s['d']) * SR); rt[i0:i1] *= .2
amb += np.vstack([rt, rt])
for k in range(10): add(amb, bird(), sp + .5 + k * .55 + rng.uniform(0, .3), .7, rng.uniform(-.6, .6))
sfx = reverb(sfx, 1.0, .25)

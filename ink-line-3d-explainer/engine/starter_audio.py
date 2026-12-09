# STARTER audio.py matching starter_scenes.js. Copy to WORK/audio.py and move the cues to your scene times (S(i) = line i).
from audio_lib import *
SNAP = HOOK * 0.62                      # same as scenes.js
K = lambda f: HOOK + (TOTAL - HOOK) * f  # only for this skeleton
# ambience bed per scene type: amb_air (sky / sea surface / land), amb_under (under water), amb_room (paper, close-ups)
amb_air(0, HOOK); amb_air(HOOK, K(0.25)); amb_room(K(0.25), K(0.75)); amb_under(K(0.75), TOTAL)
# hook: tension -> impact -> alarm beeps before the voice
for k in range(4): add(sfx, 0.3 + k * 0.5, sweep(0.5, 300, 3000), 0.2)
hit(SNAP); alarm(HOOK - 0.6)
# cuts and transitions
for t in (K(0.5), K(0.75)): cut_tick(t)
paper(K(0.25) + 0.2); paper(K(0.5))       # paper slide in / out of the paper-globe scene
whoosh(HOOK + 0.1, 0.6)
counter(K(0.25) + 0.4, K(0.25) + 1.6)     # soft pings while the routes draw on
# score: chords per section, piano motif, tension pulse, soft ending
hook_drone(SNAP)
score([(HOOK, K(0.25), 'Dm', 700), (K(0.25), K(0.5), 'F', 900), (K(0.5), K(0.75), 'Gm', 600), (K(0.75), TOTAL, 'Dm', 800)])
motif(HOOK + 0.5, K(0.5))
pulse(K(0.5), K(0.75), 72)
ending(TOTAL - 4)
mix()

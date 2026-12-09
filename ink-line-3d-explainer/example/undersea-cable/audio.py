# Sound for the undersea-cable example. Times come from S(i) (= start of script line i) so they follow the voice.
# Run from WORK (render_all.sh does it): PYTHONPATH=engine python3 audio.py
from audio_lib import *
SNAP = 2.3   # same moment as in scenes.js
# ---------------- ambience beds: under water / above water ----------------
for a, b in [(0, HOOK), (S(2)+0.55, S(8)), (S(10), S(18)), (S(19), S(20)), (S(21), S(22)), (S(24)+0.7, TOTAL)]: amb_under(a, b)
for a, b in [(HOOK, S(2)+0.55), (S(18), S(19)), (S(23), S(24)+0.7)]: amb_air(a, b)
# ---------------- SFX ----------------
# hook
for k in range(4): add(sfx,0.3+k*0.55,sweep(0.5,300,3000),0.25)
for k in range(8): add(sfx,1.55+k*0.09+rng.random()*0.03,clank(500+rng.random()*500,0.3),0.18)
add(sfx,SNAP,crack(0.3),1.0);add(sfx,SNAP,boom(38,3.2),1.0);add(sfx,SNAP+0.05,lp(noise(2.5),900)*np.exp(-T(2.5)*1.8),0.5)
for k in range(10): add(sfx,SNAP+0.05+rng.random()*0.6,crack(0.08),0.15)
add(sfx,3.0,beep(880),0.25);add(sfx,3.17,beep(880),0.25);add(sfx,3.34,beep(660,0.25),0.22)
# A
add(sfx,HOOK+0.1,beep(1320,0.06),0.12);add(sfx,S(1)-0.1,sweep(1.2,400,2500),0.2)
add(sfx,S(2)-0.05,sweep(0.6,500,4000),0.35);add(sfx,S(2)+0.5,lp(noise(1.2),1500)*np.exp(-T(1.2)*3),0.6);add(sfx,S(2)+0.5,boom(60,1.5),0.4);add(sfx,S(2)+0.55,lp(bubbles(2.5,40,1),2500),0.6)
# B/C/D
for c in [S(3)+0.2,S(8)+0.6,S(11)+0.1,S(13)+0.2,S(16)+0.1,S(18)+0.3]: add(sfx,c,hp(noise(0.05),2000)*np.exp(-T(0.05)*80),0.25);add(sfx,c,sweep(0.35,800,3500),0.1)
add(sfx,S(6)-0.3,sweep(1.6,150,1200),0.35)
for k in range(6): add(sfx,S(7)+0.1+k*0.32,sweep(0.35,2000,9000),0.18)
for k in range(8): add(sfx,S(8)+0.2+k*0.12,ping(1200+k*90,0.8),0.035)
add(sfx,S(9)-0.1,sweep(2.4,200,5000),0.25)
# E
add(sfx,S(10),boom(36,3),0.6);add(sfx,S(10),braam(2.5,49),0.15)
for k in range(14): add(sfx,S(11)+k*(1.8/14),ping(720,0.7),0.05)
t=T(3.0);add(sfx,S(12)-0.2,lp(np.sin(2*np.pi*48*t)+0.5*np.sin(2*np.pi*96*t),300)*env(len(t),0.8,1.0),0.2)
# F anchor
tS=S(14)-0.35
for k in range(26): add(sfx,S(13)+k*0.11+rng.random()*0.04,clank(400+rng.random()*600,0.3),0.12)
d=tS-S(13);add(sfx,S(13)+0.3,bp(noise(d),80,900)*(0.6+0.4*np.abs(np.sin(2*np.pi*7*T(d))))*env(int(d*SR),0.3,0.1),0.35)
add(sfx,tS,crack(0.3),0.8);add(sfx,tS,boom(45,2.0),0.6)
# G shark
add(sfx,S(14)-0.1,sweep(1.4,200,1500),0.3);
for k in range(3): add(sfx,S(15)+0.1+k*0.27,lp(noise(0.12),2500)*np.exp(-T(0.12)*30),0.7);add(sfx,S(15)+0.1+k*0.27,boom(80,0.4),0.25)
add(sfx,S(15)+0.9,sweep(1.0,1500,300),0.25)
d=S(17)-S(16)-0.35;add(sfx,S(16)+0.2,bp(noise(d),2000,6000)*(0.5+0.5*np.sin(2*np.pi*14*T(d)))*env(int(d*SR),0.1,0.2),0.12)
# H
add(sfx,S(17)+0.2,crack(0.3),0.9);add(sfx,S(17)+0.2,boom(40,1.6),0.7)
t=T(S(19)-S(18));add(sfx,S(18),lp(np.sin(2*np.pi*55*t)+0.6*np.sin(2*np.pi*110*t+np.sin(2*np.pi*3*t)),400)*env(len(t),0.5,0.5),0.12)
t=T(2.2);add(sfx,S(18)+0.6,lp((np.sin(2*np.pi*98*t)+0.5*np.sin(2*np.pi*147*t))*env(len(t),0.25,0.9),700),0.16)
# I grapnel
add(sfx,S(19)+0.05,lp(noise(1.0),2500)*np.exp(-T(1)*3.5),0.5);add(sfx,S(19)+0.1,sweep(1.3,1200,150),0.25);add(sfx,S(19)+1.35,clank(300,0.6),0.4);add(sfx,S(19)+1.35,boom(70,0.8),0.3)
d=S(20)-S(19)-1.8;t=T(d);add(sfx,S(19)+1.8,bp(noise(d),150,600)*(0.6+0.4*np.sin(2*np.pi*2.2*t))*env(len(t),0.2,0.2),0.25)
# J splice
for k in range(3): add(sfx,S(20)+0.2+k*0.15,beep(1760,0.05),0.1)
per=(S(21)-S(20)-1.1)/6
for k in range(6): add(sfx,S(20)+1.1+k*per,hp(noise(0.18),2500)*np.exp(-T(0.18)*14),0.3);add(sfx,S(20)+1.1+k*per,beep(2400,0.04),0.08)
add(sfx,S(21),sweep(2.4,1500,90),0.35)
# K
for k in range(6): add(sfx,S(22)+0.15+k*0.3,hp(noise(0.02),4000),0.08)
add(sfx,S(24)+0.62,lp(noise(1.0),1800)*np.exp(-T(1)*3),0.4);add(sfx,S(24)+0.7,lp(bubbles(1.5,25,4),2200),0.5)
# ---------------- score ----------------
# ---------------- score ----------------
hook_drone(SNAP)
score([(HOOK,S(5),'Dm',700),(S(5),S(8),'Bb',800),(S(8),S(10),'F',900),(S(10),S(13),'Dm',500),(S(13),S(17),'Gm',600),(S(17),S(19),'Bb',700),(S(19),S(22),'F',900),(S(22),TOTAL,'Dm',800)])
motif(HOOK+0.5, S(10))                     # piano motif while the story is explained
pulse(S(10), S(17), 72)                    # tension: who cut it?
ticking(S(13), S(17))
add(mus,S(10)-1.6,sweep(1.6,200,3000),0.2);add(mus,S(13)-1.2,sweep(1.2,200,4000),0.25)
for i,tt in enumerate(np.arange(S(19),S(24),2.2)): add(mus,tt,piano([349.2,440,523.3,440][i%4]),0.2)   # repair: brighter
ending(S(24))
mix()

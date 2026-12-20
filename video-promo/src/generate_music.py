#!/usr/bin/env python3
"""Original, deterministic synth score for the Pi-Harness brand film."""
import math, wave, struct, sys

out = sys.argv[1]
SR = 48000
DURATION = 75.0
N = int(SR * DURATION)
TAU = math.tau

# Minor, glassy palette. All audio is synthesized locally for this project.
scale = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25]
chords = [
    (110.0, 138.59, 164.81),
    (123.47, 146.83, 184.99),
    (98.0, 123.47, 146.83),
    (110.0, 164.81, 220.0),
]

with wave.open(out, 'w') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    chunk = []
    for i in range(N):
        t = i / SR
        beat = t * 2.0
        section = min(3, int(t / 18.75))
        # Cinematic lift and a soft tail.
        rise = min(1.0, t / 20.0)
        tail = min(1.0, max(0.0, (DURATION - t) / 5.0))
        level = (0.12 + 0.88 * rise) * tail

        # Warm low pad, with a slow stereo drift.
        pad = 0.0
        for n, f in enumerate(chords[section]):
            pad += math.sin(TAU * f * t + 0.1 * n) * (0.09 / (n + 1))
            pad += math.sin(TAU * (f * 2.0) * t + 0.3 * n) * (0.018 / (n + 1))
        pad *= 0.6 + 0.4 * math.sin(TAU * 0.035 * t)

        # Pulse and kick on half-beats. The attack is short and clean.
        phase = beat % 1.0
        kick = math.sin(TAU * (55.0 + 34.0 * math.exp(-phase * 20.0)) * phase) * math.exp(-phase * 14.0)
        pulse = math.sin(TAU * 72.0 * t) * max(0.0, 1.0 - phase * 8.0) * 0.08

        # Eight-note arpeggio, opening slightly as the film progresses.
        step = int(t / 0.5)
        arp_f = scale[(step + section * 2) % len(scale)] * (1.0 if (step // 8) % 2 == 0 else 2.0)
        arp_phase = (t % 0.5)
        arp_env = min(1.0, arp_phase * 35.0) * math.exp(-arp_phase * 5.2)
        arp = (math.sin(TAU * arp_f * t) + 0.22 * math.sin(TAU * arp_f * 2.0 * t)) * arp_env * 0.16

        # Airy, deterministic shimmer during the rise.
        shimmer = math.sin(TAU * (900.0 + 13.0 * math.sin(t * 0.7)) * t) * 0.012 * rise
        shimmer += math.sin(TAU * (1440.0 + 7.0 * math.cos(t * 0.33)) * t) * 0.006 * rise

        sample = (pad + kick * 0.38 + pulse + arp + shimmer) * level
        # Gentle limiter.
        sample = math.tanh(sample * 1.8) * 0.78
        pan = 0.08 * math.sin(TAU * 0.018 * t)
        left = sample * (0.93 - pan)
        right = sample * (0.93 + pan)
        chunk.extend((int(max(-1.0, min(1.0, left)) * 32767), int(max(-1.0, min(1.0, right)) * 32767)))
        if len(chunk) >= 8192:
            w.writeframes(struct.pack('<' + 'h' * len(chunk), *chunk))
            chunk.clear()
    if chunk:
        w.writeframes(struct.pack('<' + 'h' * len(chunk), *chunk))

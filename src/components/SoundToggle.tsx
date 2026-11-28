import { useEffect, useRef, useState } from 'react';

type SoundState = 'off' | 'starting' | 'on';

/**
 * A very quiet original ambient bed: filtered noise (paper) + a low drone,
 * layered with slow tremolo. Never autoplays.
 */
export default function SoundToggle() {
  const [state, setState] = useState<SoundState>('off');
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<AudioScheduledSourceNode[]>([]);

  useEffect(() => {
    return () => {
      nodesRef.current.forEach((n) => {
        try {
          n.stop();
        } catch {
          /* already stopped */
        }
      });
      nodesRef.current = [];
      void ctxRef.current?.close();
      ctxRef.current = null;
    };
  }, []);

  const start = async () => {
    setState('starting');
    const Ctx: typeof AudioContext =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    ctxRef.current = ctx;
    await ctx.resume();

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 2.4);
    master.connect(ctx.destination);
    masterRef.current = master;

    // Pink-ish noise bed
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099;
      b1 = 0.963 * b1 + white * 0.2965;
      b2 = 0.57 * b2 + white * 1.0526;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 520;
    lowpass.Q.value = 0.6;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.5;
    noise.connect(lowpass).connect(noiseGain).connect(master);
    noise.start();

    // Slow breathing filter movement
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 190;
    lfo.connect(lfoGain).connect(lowpass.frequency);
    lfo.start();

    // Low drone
    const drone = ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = 58;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.12;
    const droneLfo = ctx.createOscillator();
    droneLfo.frequency.value = 0.07;
    const droneLfoGain = ctx.createGain();
    droneLfoGain.gain.value = 0.06;
    droneLfo.connect(droneLfoGain).connect(droneGain.gain);
    drone.start();
    droneLfo.start();
    drone.connect(droneGain).connect(master);

    nodesRef.current = [noise, lfo, drone, droneLfo];
    setState('on');
  };

  const stop = () => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    window.setTimeout(() => {
      nodesRef.current.forEach((n) => {
        try {
          n.stop();
        } catch {
          /* noop */
        }
      });
      nodesRef.current = [];
      void ctx.close();
      ctxRef.current = null;
      masterRef.current = null;
    }, 1000);
    setState('off');
  };

  const toggle = () => {
    if (state === 'on') stop();
    else void start();
  };

  return (
    <button
      type="button"
      className="sound-toggle"
      onClick={toggle}
      aria-pressed={state === 'on'}
      aria-label={state === 'on' ? 'Mute ambient sound' : 'Play quiet ambient sound'}
    >
      <span className="sound-glyph" aria-hidden="true">
        <i className={state === 'on' ? 'is-on' : ''} />
        <i className={state === 'on' ? 'is-on' : ''} />
        <i className={state === 'on' ? 'is-on' : ''} />
        <i className={state === 'on' ? 'is-on' : ''} />
      </span>
      <span className="sound-label">{state === 'on' ? 'sound on' : 'sound off'}</span>
    </button>
  );
}

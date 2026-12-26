import { describe, expect, it } from "vitest";
import { abs, amplitudeSpectrum, dft, epicycleChain, epicycles, fft, sample, shapes, sumOfWaves, windingCentre, windingSpectrum, windowedPeak } from "./fourier";

const close = (a: number, b: number, eps = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(eps);

describe("waves", () => {
  it("sumOfWaves adds cosines", () => {
    const f = sumOfWaves([{ freq: 1, amp: 2 }, { freq: 3, amp: 1, phase: 0.25 }]);
    close(f(0), 2 + Math.cos(Math.PI / 2));
    close(f(0.5), -2 + Math.cos(2 * Math.PI * 1.75));
  });
  it("sample covers [0, duration) without the endpoint", () => {
    const { t } = sample(() => 0, 4, 2);
    expect(t).toEqual([0, 0.5, 1, 1.5]);
  });
});

describe("winding", () => {
  const { t, y } = sample(sumOfWaves([{ freq: 3, amp: 1 }]), 600, 2);

  it("the centre jumps away from zero exactly at the signal's frequency", () => {
    close(abs(windingCentre(t, y, 3)), 0.5, 1e-6); // cos = (e^{iθ} + e^{-iθ}) / 2
    close(abs(windingCentre(t, y, 2)), 0, 1e-6);
    close(abs(windingCentre(t, y, 0)), 0, 1e-6);
  });
  it("the spectrum peaks at every hidden frequency", () => {
    const s = sample(sumOfWaves([{ freq: 2, amp: 1 }, { freq: 5, amp: 0.5 }]), 800, 2);
    const freqs = Array.from({ length: 81 }, (_, i) => i / 10);
    const spec = windingSpectrum(s.t, s.y, freqs);
    const peaks = freqs.filter((_, i) => spec[i] > 0.2 && spec[i] >= (spec[i - 1] ?? 0) && spec[i] >= (spec[i + 1] ?? 0));
    // Over a finite window the other wave "leaks" a little: peaks sit within 0.1 of the truth.
    expect(peaks.map(Math.round)).toEqual([2, 5]);
  });
});

describe("leakage over a finite observation", () => {
  it("windowedPeak matches the machine near the frequency, for short and long observations", () => {
    for (const T of [2, 8]) {
      const s = sample(sumOfWaves([{ freq: 3, amp: 1 }]), 400 * T, T);
      for (const xi of [2.5, 2.75, 2.9, 3, 3.1]) close(abs(windingCentre(s.t, s.y, xi)), windowedPeak(1, xi - 3, T), 0.02);
    }
  });
  it("is zero for a whole number of slipped turns, and the peak narrows as T grows", () => {
    close(windowedPeak(1, 0.5, 2), 0); // 1 turn slipped
    close(windowedPeak(1, 0, 2), 0.5);
    close(windowedPeak(1, 0.1, 2), 0.5 * Math.sin(0.2 * Math.PI) / (0.2 * Math.PI));
    expect(windowedPeak(1, 0.1, 8)).toBeLessThan(windowedPeak(1, 0.1, 2) / 3);
  });
});

describe("discrete transform", () => {
  it("fft matches the exact dft", () => {
    const x = Array.from({ length: 16 }, (_, i) => Math.sin(i) + 0.3 * i);
    const a = dft(x);
    const b = fft(x);
    a.forEach((c, k) => {
      close(c[0], b[k][0], 1e-9);
      close(c[1], b[k][1], 1e-9);
    });
  });
  it("fft rejects lengths that are not powers of two", () => {
    expect(() => fft([1, 2, 3])).toThrow(/power of two/);
  });
  it("amplitudeSpectrum recovers the amplitudes of each frequency", () => {
    const { y } = sample(sumOfWaves([{ freq: 0, amp: 0.5 }, { freq: 2, amp: 1 }, { freq: 5, amp: 0.25, phase: 0.1 }]), 32, 1);
    const spec = amplitudeSpectrum(y);
    close(spec[0], 0.5, 1e-9);
    close(spec[2], 1, 1e-9);
    close(spec[5], 0.25, 1e-9);
    close(spec[3], 0, 1e-9);
  });
});

describe("epicycles", () => {
  it("all the circles together redraw the shape exactly", () => {
    const pts = shapes.heart(64);
    const circles = epicycles(pts);
    pts.forEach((p, i) => {
      const end = epicycleChain(circles, i / pts.length).at(-1)!;
      close(end[0], p[0], 1e-9);
      close(end[1], p[1], 1e-9);
    });
  });
  it("circles are sorted from largest to smallest, and fewer circles give an approximation", () => {
    const circles = epicycles(shapes.square(128));
    for (let i = 1; i < circles.length; i++) expect(circles[i].radius).toBeLessThanOrEqual(circles[i - 1].radius);
    expect(epicycleChain(circles, 0.3, 5)).toHaveLength(6);
  });
  it("shapes are closed curves within the unit square", () => {
    for (const make of Object.values(shapes)) {
      for (const [x, y] of make(40)) {
        expect(Math.abs(x)).toBeLessThanOrEqual(1);
        expect(Math.abs(y)).toBeLessThanOrEqual(1);
      }
    }
  });
});

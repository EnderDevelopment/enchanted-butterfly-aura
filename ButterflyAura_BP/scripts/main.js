import { world, system, EntityComponentTypes } from "@minecraft/server";

// ------------------------------------------------------------------
// Butterfly Aura
// Draws a supernatural butterfly around each player using dynamic
// particles: two symmetrical wings built from curved parametric paths,
// glowing edge streams, intricate inner veins and flowing energy motes.
// ------------------------------------------------------------------

const SPAWN_INTERVAL = 1;              // ticks between animation frames
const CYCLE_FRAMES = 60;               // full wing-beat cycle length (ticks)

// Particle styles per layer
const P = {
  body:   "minecraft:endrod",
  edge:   "minecraft:basic_flame_particle",
  vein:   "minecraft:villager_happy",
  energy: "minecraft:endrod",
  motes:  "minecraft:mobflame_emitter"
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeInOut(t) {
  // Smooth symmetric easing for the wing flap
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

// Quadratic Bezier point: curved path used for wing edges and veins
function bezier(p0, p1, p2, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    z: u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z
  };
}

// Rotate a local point around the Y axis (yaw) and return world offsets
function orient(pt, yawCos, yawSin) {
  return {
    x: pt.x * yawCos - pt.z * yawSin,
    y: pt.y,
    z: pt.x * yawSin + pt.z * yawCos
  };
}

/**
 * Draws one wing (side = +1 right, -1 left). The wing shape is a
 * two-lobed silhouette: a large upper lobe and a smaller lower lobe,
 * both traced with Bezier curves and mirrored for perfect symmetry.
 */
function drawWing(dimension, origin, yawCos, yawSin, side, flapT, frame) {
  const flap = side * flapT; // mirror flap sign per side

  // ---- Outer edge: upper lobe curve ----
  const upper = {
    p0: { x: 0,        y: 1.4, z: 0.25 },
    p1: { x: 1.5,      y: 2.6 + flap * 1.2, z: -0.4 },
    p2: { x: 3.0,      y: 1.0 + flap * 2.0, z: -1.2 }
  };
  // ---- Outer edge: lower lobe curve ----
  const lower = {
    p0: { x: 3.0,      y: 1.0 + flap * 2.0, z: -1.2 },
    p1: { x: 2.2,      y: -0.4 + flap * 0.8, z: -0.6 },
    p2: { x: 0,        y: 0.4, z: 0.3 }
  };

  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;

    // Edges: bright flame particles tracing the silhouette
    const ue = bezier(upper.p0, upper.p1, upper.p2, t);
    const le = bezier(lower.p0, lower.p1, lower.p2, t);
    for (const e of [ue, le]) {
      const w = orient(e, yawCos, yawSin);
      w.x *= side;
      dimension.spawnParticle(P.edge, {
        x: origin.x + w.x,
        y: origin.y + w.y,
        z: origin.z + w.z
      });
    }

    // Inner veins: intricate curved patterns inside the wing
    // Two veins per step, scaled toward the body
    for (const [scale, particle] of [[0.55, P.vein], [0.82, P.energy]]) {
      const uv = bezier(
        { x: upper.p0.x * scale, y: upper.p0.y, z: upper.p0.z * scale },
        { x: upper.p1.x * scale, y: upper.p1.y * scale, z: upper.p1.z * scale },
        { x: upper.p2.x * scale, y: upper.p2.y * scale, z: upper.p2.z * scale },
        t
      );
      const lv = bezier(
        { x: lower.p0.x * scale, y: lower.p0.y, z: lower.p0.z * scale },
        { x: lower.p1.x * scale, y: lower.p1.y * scale, z: lower.p1.z * scale },
        { x: lower.p2.x * scale, y: lower.p2.y * scale, z: lower.p2.z * scale },
        t
      );
      for (const v of [uv, lv]) {
        const w = orient(v, yawCos, yawSin);
        w.x *= side;
        dimension.spawnParticle(particle, {
          x: origin.x + w.x,
          y: origin.y + w.y,
          z: origin.z + w.z
        });
      }
    }
  }

  // ---- Energy streams flowing along the wing (moving highlights) ----
  const streamCount = 3;
  for (let s = 0; s < streamCount; s++) {
    // Each stream runs along a slightly offset copy of the upper curve
    const phase = ((frame * 0.02) + s * 0.33) % 1;
    const off = 0.18 * (s - 1);
    const sp = bezier(
      { x: upper.p0.x, y: upper.p0.y + off, z: upper.p0.z },
      { x: upper.p1.x, y: upper.p1.y + off, z: upper.p1.z },
      { x: upper.p2.x, y: upper.p2.y + off, z: upper.p2.z },
      phase
    );
    const w = orient(sp, yawCos, yawSin);
    w.x *= side;
    dimension.spawnParticle(P.energy, {
      x: origin.x + w.x,
      y: origin.y + w.y,
      z: origin.z + w.z
    });
    // Trailing tail of the stream
    const tailT = Math.max(0, phase - 0.08);
    const tail = bezier(upper.p0, upper.p1, upper.p2, tailT);
    const tw = orient(tail, yawCos, yawSin);
    tw.x *= side;
    dimension.spawnParticle(P.motes, {
      x: origin.x + tw.x,
      y: origin.y + tw.y,
      z: origin.z + tw.z
    });
  }
}

function drawBody(dimension, origin, frame) {
  // Slim glowing abdomen + thorax + antennae
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    dimension.spawnParticle(P.body, {
      x: origin.x,
      y: origin.y + 1.5 - t * 1.4 + Math.sin(frame * 0.3) * 0.05,
      z: origin.z + 0.1 * Math.sin(t * Math.PI)
    });
  }
  // Antennae: small curved threads
  for (const side of [1, -1]) {
    for (let i = 1; i <= 4; i++) {
      const t = i / 4;
      dimension.spawnParticle(P.body, {
        x: origin.x + side * t * 0.35,
        y: origin.y + 1.9 + t * 0.35,
        z: origin.z
      });
    }
  }
}

function drawAmbientMotes(dimension, origin, frame) {
  // Loose supernatural motes drifting around the whole formation
  for (let i = 0; i < 5; i++) {
    const a = (frame * 0.06 + i * (Math.PI * 2 / 5)) % (Math.PI * 2);
    const r = 2.6 + Math.sin(frame * 0.08 + i) * 0.4;
    dimension.spawnParticle(P.motes, {
      x: origin.x + Math.cos(a) * r,
      y: origin.y + 1.0 + Math.sin(frame * 0.1 + i * 1.7) * 0.8,
      z: origin.z + Math.sin(a) * r
    });
  }
}

function tickFrame(frame) {
  const t = easeInOut((frame % CYCLE_FRAMES) / CYCLE_FRAMES);
  // Wing flap angle: -0.6 .. +0.6 in y-offset
  const flap = lerp(-0.6, 0.6, t);

  for (const player of world.getAllPlayers()) {
    const dimension = player.dimension;
    const loc = player.location;
    const rot = player.getRotation();
    const yawRad = (rot.y * Math.PI) / 180;
    const yawCos = Math.cos(yawRad);
    const yawSin = Math.sin(yawRad);
    const origin = { x: loc.x, y: loc.y + 0.2, z: loc.z };

    drawBody(dimension, origin, frame);
    drawWing(dimension, origin, yawCos, yawSin, 1, flap, frame);
    drawWing(dimension, origin, yawCos, yawSin, -1, flap, frame);
    drawAmbientMotes(dimension, origin, frame);
  }
}

let frame = 0;
system.runInterval(() => {
  frame = (frame + 1) % 100000;
  try {
    tickFrame(frame);
  } catch (e) {
    console.warn("Butterfly aura frame failed: " + e);
  }
}, SPAWN_INTERVAL);

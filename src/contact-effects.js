// The planted foot stays at the gameplay root. Recoil follows the incoming
// direction, including hits from behind and mirrored sprites.
export function drawRecoil(renderer, entity, facing) {
  const recoil = entity.recoil;
  if (!recoil || entity.state !== 'hurt' || renderer.motionReduced()) return;
  const c = renderer.c;
  const elapsed = recoil.duration - entity.hitstun;
  const recovery = Math.max(0, elapsed - recoil.hold) / (recoil.duration - recoil.hold);
  const amount = Math.cos(recovery * Math.PI * .5) ** 2;
  const angle = recoil.heavy ? .165 : .085;
  c.rotate(angle * recoil.direction * facing * amount);
}

export function drawFall(renderer, entity, facing) {
  const c = renderer.c;
  const falling = entity.state === 'dead' && Number.isFinite(entity.deadTime);
  const elapsed = falling ? Math.max(0, .6 - entity.deadTime) : .6;
  const progress = renderer.motionReduced() ? 1 : Math.min(1, elapsed / .27);
  const angle = progress * (.24 + .76 * progress) * Math.PI / 2;
  const direction = falling && entity.vx ? Math.sign(entity.vx) * facing : -1;
  const lift = Math.sin(progress * Math.PI) * (entity.hardFall ? 26 : 9);
  c.translate(0, -lift - 18 * progress);
  c.rotate(direction * angle);
  c.scale(1 - .1 * progress, 1 - .1 * progress);
}

// Each confirmed contact owns a short-lived flash in world space. Only the
// trailing flecks travel. The initial white core stays at the point of impact.
export function drawContactBurst(renderer, effect) {
  const c = renderer.c;
  const t = 1 - effect.life / effect.maxLife;
  const quiet = renderer.motionReduced();
  const strength = effect.heavy ? 1.18 : .82;
  c.save();
  c.translate(effect.x - renderer.camera, effect.y);
  c.scale(effect.direction * strength, strength);
  c.globalAlpha *= Math.min(1, (1 - t) * 1.65);
  if (!quiet) {
    const travel = 1 - (1 - t) ** 2;
    for (let i = 0; i < 9; i++) {
      const angle = (i - 4.2) * .44;
      const radius = (i % 3 === 0 ? 93 : 62) * travel;
      const length = (i % 2 ? 23 : 38) * (1 - t);
      c.save();
      c.rotate(angle);
      c.translate(radius, 0);
      renderer.path([[0, -2.4], [length, 0], [0, 2.4], [-6, 0]],
        i % 3 ? '#ffddb1' : effect.color, null);
      c.restore();
    }
  }
  const size = quiet ? .52 : Math.max(0, 1 - t * 1.55);
  if (size > 0) {
    c.scale(size, size);
    renderer.path([[-37, 3], [-9, -5], [-17, -27], [3, -12], [33, -32],
      [18, -6], [59, -4], [20, 6], [27, 24], [5, 13], [-9, 23], [-7, 9]],
      '#ff995c', '#512028', 1.8);
    renderer.path([[-28, 3], [-4, -3], [0, -17], [7, -5], [38, -7],
      [13, 3], [16, 15], [2, 7], [-8, 11]], '#fffce1', null);
  }
  c.restore();
}

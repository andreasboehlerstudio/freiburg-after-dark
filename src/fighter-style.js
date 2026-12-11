import { nextLine, LINE_DELAY } from './signature-lines.js';

// Distances are world pixels over the first 130 ms of a grounded combo.
// The contact hold is a pose accent. World and co-op clocks keep running.
const styles = {
  nico:    { steps: [19, 17, 22], hold: .035 },
  stefan:  { steps: [12, 14, 14], hold: .024 },
  torsten: { steps: [9, 10, 15], hold: .040 },
  andreas: { steps: [12, 12, 17], hold: .030 }
};

export function quip(game, hero, trigger) {
  if (hero.hp <= 0 || game.time < game.nextLineAt) return;
  const line = nextLine(game.lineCounts, hero.heroId, trigger);
  if (!line) return;
  const key = hero.heroId + '/' + trigger;
  game.lineCounts.set(key, (game.lineCounts.get(key) || 0) + 1);
  const duration = Math.max(2.25, LINE_DELAY + line.duration + .3);
  game.nextLineAt = game.time + Math.max(9, duration);
  game.fighterLine = { speaker: hero.name, text: line.text, until: game.time + duration };
  game.emit('quip', {
    hero: hero.heroId, uid: hero.uid, x: hero.x, text: line.text, trigger,
    lineId: line.id, nextLineId: nextLine(game.lineCounts, hero.heroId, trigger).id
  });
}

export function advancePunch(hero, elapsed, dt) {
  const distance = styles[hero.heroId].steps[hero.comboStep - 1];
  const progress = t => Math.max(0, Math.min(1, t / .13));
  hero.x += hero.attackFacing * distance * (progress(elapsed) - progress(elapsed - dt));
}

export function confirmStrike(game, hero) {
  if (hero.attackKind === 'special') {
    quip(game, hero, 'special');
    return;
  }
  const finish = hero.attackKind === 'light' && hero.comboStep === 3;
  if (hero.attackKind === 'heavy' || hero.attackKind === 'light') {
    hero.contactHold = styles[hero.heroId].hold + (finish || hero.attackKind === 'heavy' ? .016 : 0);
  }
  if (!finish) return;
  if (hero.heroId === 'andreas' && hero.chainHits === 3) {
    for (const ally of game.heroes) {
      if (ally === hero || ally.hp <= 0 || ally.energy >= ally.maxEnergy) continue;
      const gain = Math.min(5, ally.maxEnergy - ally.energy);
      ally.energy += gain;
      game.effect('heal', ally.x, ally.y - 185, { text: '+' + Math.ceil(gain) + ' EN', color: '#82ffe0' });
    }
  }
  quip(game, hero, 'finish');
}

// Keep only the newest deliberate press during recovery. Holding a button
// already repeats via the ordinary input path and must not queue a release.
export function bufferedInput(hero, input, now) {
  if (!hero.isHuman) return input;
  const pressed = (input.attack ? 1 : 0) | (input.heavy ? 2 : 0) |
    (input.special ? 4 : 0) | (input.dodge ? 8 : 0);
  const edge = pressed & ~hero.lastButtons;
  hero.lastButtons = pressed;
  if (hero.hp <= 0 || hero.hitstun > 0 || hero.z > 0 || hero.heldItem || input.interact || input.revive || input.jump) {
    hero.queuedMove = null;
    return input;
  }
  if (edge) {
    const action = edge & 8 ? 'dodge' : edge & 4 ? 'special' : edge & 2 ? 'heavy' : 'attack';
    const remaining = Math.max(hero.attackTime, hero.dodgeTime || 0, hero.landingRecovery,
      action === 'dodge' ? hero.dodgeCooldown : hero.cooldown);
    hero.queuedMove = remaining > 0 && remaining <= .14
      ? { action, until: now + .18, x: input.x, y: input.y } : null;
  }
  const queued = hero.queuedMove;
  if (!queued) return input;
  if (now > queued.until) {
    hero.queuedMove = null;
    return input;
  }
  const recovery = queued.action === 'dodge' ? hero.dodgeCooldown : hero.cooldown;
  if (hero.attackTime > 0 || hero.state === 'dodge' || recovery > 0 || hero.landingRecovery > 0) return input;
  hero.queuedMove = null;
  return { ...input, attack: false, heavy: false, special: false, dodge: false,
    [queued.action]: true, x: input.x || queued.x, y: input.y || queued.y };
}

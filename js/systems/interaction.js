(function () {
  'use strict';

  const JG = window.JingyanGame;

  function showBanner(state, text) {
    state.banner.text = text;
    state.banner.timer = 0.9;
    if (JG.hud && JG.hud.triggerBanner) {
      JG.hud.triggerBanner(text);
    }
  }

  function applyDamage(state, baseDmg, opts) {
    const o = opts || {};
    const j = state.jingyan;
    const isSuperCounter = state.dialogue.superTauntActive && !o.skipCounter;

    // Combo update
    state.combo += 1;
    state.comboTimer = 2.6;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;

    let mult = 1 + Math.min(1.5, state.combo * 0.06);
    if (state.feverActive) mult *= 1.8;
    if (isSuperCounter) {
      mult *= 3.0;
      state.dialogue.superTauntActive = false;
      state.dialogue.superTauntTimer = 0;
      state.stats.superCounters += 1;
      state.hitstop = 0.065;
      state.flashAlpha = 0.45;
      state.flashColor = '#ffd447';
      JG.sfx.counterCrit();
      showBanner(state, '⚡ 精准反击 ×3 !!');
      JG.dialogue.say(state, 'counterHit', 'panic', true);
    }

    const finalDmg = Math.max(1, Math.round(baseDmg * mult));
    const scoreGain = finalDmg * 10;
    state.score += scoreGain;

    // Pride HP bar (only drains if not already KO)
    if (j.koTimer <= 0) {
      state.pride = Math.max(0, state.pride - finalDmg);
    }

    // Build Fever meter
    if (!state.feverActive) {
      state.fever = Math.min(100, state.fever + (o.feverGain || 8));
      if (state.fever >= 100) {
        state.feverActive = true;
        state.feverTimer = JG.CONFIG.FEVER_DURATION;
        state.flashAlpha = 0.5;
        state.flashColor = '#ff5d73';
        JG.sfx.feverStart();
        showBanner(state, '🔥 狂薅时间 FEVER!!');
        JG.dialogue.say(state, 'fever', 'panic', true);
      }
    }

    // Visual impact juice
    state.shakeMag = Math.max(state.shakeMag, o.shake || 3.5);
    state.posterVel += (o.side || 1) * (o.shake || 3.5) * 0.14;

    const fxX = o.x !== undefined ? o.x : j.x + j.offsetX;
    const fxY = o.y !== undefined ? o.y : j.y + j.offsetY - 20;
    JG.particles.spawnText(
      fxX,
      fxY - 12,
      o.label ? `${o.label} +${scoreGain}` : `-${finalDmg}`,
      isSuperCounter ? '#ffd447' : o.textColor || '#ff8192'
    );

    // Trigger KO if pride hits 0!
    if (state.pride === 0 && j.koTimer <= 0) {
      j.koTimer = JG.CONFIG.KO_DURATION;
      j.expression = 'ko';
      j.expressionTimer = JG.CONFIG.KO_DURATION;
      j.pawPose = 'surrender';
      j.bandAidCount = Math.min(2, j.bandAidCount + 1);
      state.stats.kos += 1;
      state.hitstop = 0.08;
      state.shakeMag = 7;
      JG.physics.impulseBody(state, 0, -75, 2.4, -2.6, 1.4);
      JG.particles.spawnImpactStars(j.x, j.y - 25, 10, '#ffd447');
      JG.sfx.koFanfare();
      showBanner(state, '🏳️ 晶焰彻底老实!!');
      JG.dialogue.say(state, 'ko', 'ko', true);
    }

    // Check comedy achievements!
    JG.checkAchievements(state, (ach) => {
      JG.sfx.achievement();
      if (JG.hud && JG.hud.showAchievementToast) {
        JG.hud.showAchievementToast(ach);
      }
    });

    if (JG.hud && JG.hud.pulseCombo) {
      JG.hud.pulseCombo();
    }
    return isSuperCounter;
  }

  function triggerPropFx(state, type, x, y, duration, side) {
    state.propFx.type = type;
    state.propFx.x = x;
    state.propFx.y = y;
    state.propFx.duration = duration || 0.25;
    state.propFx.timer = duration || 0.25;
    state.propFx.side = side || 1;
  }

  function pluckFeathers(state, wing, x, y, count) {
    const bonus = state.feverActive ? Math.ceil(count * 1.6) : count;
    state.feathersPlucked += bonus;
    JG.particles.spawnFeatherBurst(x, y, bonus, wing.seasonedTimer > 0);
  }

  JG.interaction = {
    startWingGrab(state, side, x, y) {
      const j = state.jingyan;
      const wing = side < 0 ? j.leftWing : j.rightWing;
      wing.grabbed = true;
      state.pointer.grabTarget = side < 0 ? 'leftWing' : 'rightWing';
      state.pointer.shakeAccum = 0;
      state.stats.wingPulls += 1;

      j.expression = 'shocked';
      j.expressionTimer = 2.0;
      j.pawPose = 'panicUp';
      JG.sfx.wingGrab();
      JG.particles.spawnSweat(j.x + j.offsetX, j.y + j.offsetY - 30, 3);
      JG.dialogue.say(state, 'wingGrab', 'panic', true);
      this.dragWing(state, x, y);
    },

    dragWing(state, x, y) {
      const target = state.pointer.grabTarget;
      if (target !== 'leftWing' && target !== 'rightWing') return;
      const side = target === 'leftWing' ? -1 : 1;
      const j = state.jingyan;
      const wing = side < 0 ? j.leftWing : j.rightWing;

      const geom = JG.wingsRenderer.getGeometry(state, side);
      const rawDx = x - geom.restTipX;
      const rawDy = y - geom.restTipY;
      const rawDist = Math.hypot(rawDx, rawDy);

      // Soft rubbery clamp past max stretch
      const maxD = JG.CONFIG.WING_STRETCH_MAX;
      const clampedDist = Math.min(rawDist, maxD);
      const scale = rawDist > 0.001 ? clampedDist / rawDist : 0;

      wing.pullX = rawDx * scale;
      wing.pullY = rawDy * scale;
      wing.stretchRatio = clampedDist / JG.CONFIG.WING_SNAP_DIST;

      // Detect frantic wing shaking ("拿晶焰当鸡毛掸子甩!")
      const moveDelta = Math.hypot(x - state.pointer.prevX, y - state.pointer.prevY);
      if (moveDelta > 5) {
        state.pointer.shakeAccum += moveDelta;
        if (state.pointer.shakeAccum > 78 && state.pointer.shakeCooldown <= 0) {
          state.pointer.shakeAccum = 0;
          state.pointer.shakeCooldown = 0.7;
          j.dizzyTimer = JG.CONFIG.DIZZY_DURATION;
          j.expression = 'dizzy';
          j.expressionTimer = 2.2;
          state.stats.dizzyShakes += 1;
          pluckFeathers(state, wing, geom.tipX, geom.tipY, 5);
          JG.sfx.meowShriek();
          const countered = applyDamage(state, 10, {
            x: geom.tipX,
            y: geom.tipY,
            label: '狂甩晕龙!',
            shake: 4.5,
            side,
            feverGain: 12,
            textColor: '#6be3ff'
          });
          if (!countered && j.koTimer <= 0) {
            JG.dialogue.say(state, 'wingShake', 'panic', true);
          }
        }
      }

      // Dramatic stretch dialogue mid-pull
      if (wing.stretchRatio > 0.52 && state.dialogue.tone !== 'panic') {
        JG.dialogue.say(state, 'wingStretch', 'panic', false);
      }

      // SNAP THRESHOLD! Pulling past the elastic limit snaps the chicken wing!
      if (clampedDist >= JG.CONFIG.WING_SNAP_DIST) {
        this.snapWing(state, side, geom.tipX, geom.tipY);
      }
    },

    snapWing(state, side, tipX, tipY) {
      const j = state.jingyan;
      const wing = side < 0 ? j.leftWing : j.rightWing;
      wing.grabbed = false;
      state.pointer.grabTarget = null;
      JG.sfx.updateStretch(0, false);

      // Violent snap-back velocity!
      wing.vx = -wing.pullX * 14;
      wing.vy = -wing.pullY * 14;
      wing.plucks += 1;
      state.stats.wingSnaps += 1;

      j.expression = 'hurt';
      j.expressionTimer = 1.4;
      j.pawPose = 'panicUp';
      state.hitstop = 0.048;
      JG.physics.impulseBody(state, -side * 125, -90, 2.8, -2.4, -side * 4.5);
      JG.sfx.wingSnap();
      pluckFeathers(state, wing, tipX, tipY, 10);
      JG.particles.spawnImpactStars(tipX, tipY, 6, '#ffd447');
      JG.particles.spawnSweat(j.x + j.offsetX, j.y + j.offsetY - 28, 4);

      // Check if wing becomes comically half-bald!
      let wentBald = false;
      if (wing.plucks >= JG.CONFIG.WING_BALD_PLUCKS && wing.baldTimer <= 0) {
        wing.baldTimer = JG.CONFIG.WING_BALD_DURATION;
        state.stats.baldTriggered += 1;
        wentBald = true;
        showBanner(state, '🍗 扯成秃鸡翅啦!!');
      }

      const countered = applyDamage(state, wentBald ? 22 : 16, {
        x: tipX,
        y: tipY,
        label: wentBald ? '扯秃啦!' : '扯爆龙翼!',
        shake: 6.2,
        side,
        feverGain: 15,
        textColor: '#ffd447'
      });

      if (!countered && j.koTimer <= 0) {
        JG.dialogue.say(state, wentBald ? 'wingBald' : 'wingSnap', 'panic', true);
      }
    },

    releaseWing(state) {
      const target = state.pointer.grabTarget;
      if (target !== 'leftWing' && target !== 'rightWing') {
        state.pointer.grabTarget = null;
        return;
      }
      const side = target === 'leftWing' ? -1 : 1;
      const j = state.jingyan;
      const wing = side < 0 ? j.leftWing : j.rightWing;
      const geom = JG.wingsRenderer.getGeometry(state, side);
      const ratio = wing.stretchRatio;

      wing.grabbed = false;
      state.pointer.grabTarget = null;
      JG.sfx.updateStretch(0, false);

      // Even a partial tug gives a juicy rebound twang & feathers!
      if (ratio >= 0.25) {
        wing.vx = -wing.pullX * 11;
        wing.vy = -wing.pullY * 11;
        state.stats.wingSnaps += 1;
        j.expression = 'hurt';
        j.expressionTimer = 1.0;
        JG.physics.impulseBody(state, -side * 70 * ratio, -45 * ratio, 1.5, -1.4, -side * 2.2);
        JG.sfx.wingSnap();
        pluckFeathers(state, wing, geom.tipX, geom.tipY, Math.max(3, Math.round(ratio * 7)));
        const countered = applyDamage(state, Math.round(6 + ratio * 10), {
          x: geom.tipX,
          y: geom.tipY,
          label: '弹回去啦!',
          shake: 3.5,
          side,
          feverGain: 10
        });
        if (!countered && j.koTimer <= 0) {
          JG.dialogue.say(state, 'wingStretch', 'panic', true);
        }
      } else {
        // Quick tap on wing -> cheeky wing-flick!
        pluckFeathers(state, wing, geom.tipX, geom.tipY, 3);
        JG.sfx.slap();
        JG.physics.impulseBody(state, -side * 45, -30, 1.1, -1.0, -side * 1.2);
        const countered = applyDamage(state, 6, {
          x: geom.tipX,
          y: geom.tipY,
          label: '弹鸡翅!',
          shake: 2.5,
          side,
          feverGain: 6
        });
        if (!countered && j.koTimer <= 0) {
          JG.dialogue.say(state, 'wingGrab', 'panic', true);
        }
      }
    },

    useToolOnPart(state, part, x, y) {
      const tool = state.activeTool;
      const j = state.jingyan;
      const side = x < j.x ? -1 : 1;

      if (tool === 'hammer') {
        state.stats.hammerBonks += 1;
        triggerPropFx(state, 'hammer', x, y, 0.28, side);
        j.expression = 'hurt';
        j.expressionTimer = 1.3;
        j.bumpTimer = 4.5;
        j.pawPose = 'panicUp';
        state.hitstop = 0.045;
        // Squash flat like a blue pixel pancake!
        j.scaleX = 1.38;
        j.scaleY = 0.58;
        JG.physics.impulseBody(state, 0, 75, 2.2, -3.5, side * 1.4);
        JG.particles.spawnImpactStars(x, y - 10, 7, '#ffd447');
        JG.sfx.hammerSqueak();
        const countered = applyDamage(state, 14, {
          x,
          y,
          label: '100t 压扁!',
          shake: 6,
          side,
          feverGain: 12
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'hammer', 'panic', true);
        return;
      }

      if (tool === 'spray') {
        state.stats.sprays += 1;
        triggerPropFx(state, 'spray', x, y, 0.32, side);
        j.frizzTimer = JG.CONFIG.FRIZZ_DURATION;
        j.expression = 'frizz';
        j.expressionTimer = 2.0;
        j.pawPose = 'panicUp';
        JG.physics.impulseBody(state, -side * 50, -95, 2.2, 2.2, -side * 1.2);
        JG.particles.spawnWaterDrops(x, y, 12);
        JG.sfx.spray();
        const countered = applyDamage(state, 9, {
          x,
          y,
          label: '嘶哈炸毛!',
          shake: 3.5,
          side,
          feverGain: 10,
          textColor: '#6be3ff'
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'spray', 'panic', true);
        return;
      }

      if (tool === 'feather') {
        triggerPropFx(state, 'feather', x, y, 0.38, side);
        j.expression = 'tickle';
        j.expressionTimer = 1.4;
        j.blushTimer = 2.4;
        j.pawPose = 'panicUp';
        JG.physics.impulseBody(state, JG.math.rand(-55, 55), -45, -1.6, 1.8, JG.math.rand(-2.5, 2.5));
        JG.particles.spawnFeatherBurst(x, y, 3, false);
        JG.sfx.tickle();
        const countered = applyDamage(state, 8, {
          x,
          y,
          label: '哈哈痒死!',
          shake: 2.2,
          side,
          feverGain: 9,
          textColor: '#53e3a6'
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'feather', 'panic', true);
        return;
      }

      if (tool === 'fan') {
        triggerPropFx(state, 'fan', x, y, 0.24, side);
        j.expression = 'hurt';
        j.expressionTimer = 1.2;
        j.slapMarkTimer = 3.0;
        j.slapMarkSide = side;
        state.hitstop = 0.04;
        JG.physics.impulseBody(state, -side * 115, -35, -2.0, 2.2, -side * 3.8);
        JG.particles.spawnImpactStars(x, y, 6, '#ffffff');
        JG.sfx.paperFan();
        const countered = applyDamage(state, 13, {
          x,
          y,
          label: '啪! 吐槽!',
          shake: 5.2,
          side,
          feverGain: 12,
          textColor: '#ffffff'
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'fan', 'panic', true);
        return;
      }

      if (tool === 'bbq') {
        state.stats.bbqBrushes += 1;
        triggerPropFx(state, 'bbq', x, y, 0.36, side);
        // Season the clicked wing (or both if clicked body!)
        if (part === 'leftWing') {
          j.leftWing.seasonedTimer = JG.CONFIG.BBQ_DURATION;
        } else if (part === 'rightWing') {
          j.rightWing.seasonedTimer = JG.CONFIG.BBQ_DURATION;
        } else {
          j.leftWing.seasonedTimer = JG.CONFIG.BBQ_DURATION;
          j.rightWing.seasonedTimer = JG.CONFIG.BBQ_DURATION;
        }
        j.expression = 'bbqPanic';
        j.expressionTimer = 2.6;
        j.pawPose = 'panicUp';
        JG.physics.impulseBody(state, 0, -80, -1.6, 2.0, side * 1.5);
        JG.particles.spawnBbqSparks(x, y, 14);
        JG.particles.spawnSweat(j.x + j.offsetX, j.y + j.offsetY - 28, 4);
        JG.sfx.bbqSizzle();
        const countered = applyDamage(state, 12, {
          x,
          y,
          label: '孜然烤翅!',
          shake: 4.0,
          side,
          feverGain: 14,
          textColor: '#ffb347'
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'bbq', 'panic', true);
        return;
      }

      // Default HAND tool non-wing taps: horn, tail, head, belly!
      if (part === 'horn') {
        j.expression = 'dizzy';
        j.expressionTimer = 1.2;
        JG.physics.impulseBody(state, 0, 20, 1.4, -1.6, side * 2.2);
        JG.particles.spawnImpactStars(x, y, 5, '#cde8fc');
        JG.sfx.hornDong();
        const countered = applyDamage(state, 8, {
          x,
          y,
          label: '咚! 敲龙角',
          shake: 3,
          side,
          feverGain: 7,
          textColor: '#cde8fc'
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'bonkHorn', 'panic', true);
      } else if (part === 'tail') {
        state.stats.tailPulls += 1;
        j.expression = 'shocked';
        j.expressionTimer = 1.3;
        j.tailVel = 18;
        j.pawPose = 'panicUp';
        JG.physics.impulseBody(state, 35, -135, -2.0, 2.8, 1.6);
        JG.particles.spawnFeatherBurst(x, y, 4, false);
        JG.sfx.meowShriek();
        const countered = applyDamage(state, 10, {
          x,
          y,
          label: '喵嗷!! 揪尾巴',
          shake: 4,
          side: -1,
          feverGain: 9,
          textColor: '#ff8da3'
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'pullTail', 'panic', true);
      } else if (part === 'belly') {
        j.expression = 'tickle';
        j.expressionTimer = 1.0;
        j.blushTimer = 1.8;
        JG.physics.impulseBody(state, 0, -30, 2.0, -1.8, JG.math.rand(-1.5, 1.5));
        JG.sfx.tickle();
        const countered = applyDamage(state, 7, {
          x,
          y,
          label: '戳猫肚皮!',
          shake: 2.4,
          side,
          feverGain: 7,
          textColor: '#b8dff9'
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'pokeBelly', 'panic', true);
      } else if (part === 'head') {
        j.expression = 'hurt';
        j.expressionTimer = 1.0;
        j.slapMarkTimer = 2.4;
        j.slapMarkSide = side;
        JG.physics.impulseBody(state, -side * 85, -25, -1.6, 1.6, -side * 3.0);
        JG.particles.spawnImpactStars(x, y, 5, '#ffd447');
        JG.sfx.slap();
        const countered = applyDamage(state, 9, {
          x,
          y,
          label: '啪叽!',
          shake: 3.8,
          side,
          feverGain: 8
        });
        if (!countered && j.koTimer <= 0) JG.dialogue.say(state, 'slapHead', 'panic', true);
      }
    }
  };
})();

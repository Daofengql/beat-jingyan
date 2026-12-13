(function () {
  'use strict';

  const JG = window.JingyanGame;

  function stepSpring(val, vel, target, stiffness, damping, dt) {
    const force = (target - val) * stiffness;
    vel += force * dt;
    vel *= Math.exp(-damping * dt);
    val += vel * dt;
    return [val, vel];
  }

  function updateWing(wing, j, dt, time) {
    if (wing.baldTimer > 0) {
      wing.baldTimer = Math.max(0, wing.baldTimer - dt);
      if (wing.baldTimer === 0) {
        wing.plucks = 0;
        // Fluffy poof regrowth!
        JG.particles.spawnFeatherBurst(
          j.x + j.offsetX + wing.side * 50,
          j.y + j.offsetY - 4,
          6,
          wing.seasonedTimer > 0
        );
      }
    }
    if (wing.seasonedTimer > 0) {
      wing.seasonedTimer = Math.max(0, wing.seasonedTimer - dt);
    }

    if (!wing.grabbed) {
      const [px, vx] = stepSpring(wing.pullX, wing.vx, 0, 210, 11, dt);
      const [py, vy] = stepSpring(wing.pullY, wing.vy, 0, 210, 11, dt);
      wing.pullX = px;
      wing.vx = vx;
      wing.pullY = py;
      wing.vy = vy;
    }

    const pullDist = Math.hypot(wing.pullX, wing.pullY);
    wing.stretchRatio = pullDist / JG.CONFIG.WING_SNAP_DIST;

    // Idle or frantic wing flapping
    let flapSpeed = 3.2;
    let flapAmp = 0.08;
    if (wing.seasonedTimer > 0 || j.expression === 'bbqPanic' || j.expression === 'shocked') {
      flapSpeed = 19;
      flapAmp = 0.28;
    } else if (j.expression === 'super') {
      flapSpeed = 7;
      flapAmp = 0.16;
    } else if (j.koTimer > 0) {
      flapSpeed = 1.2;
      flapAmp = 0.03;
    }

    const targetFlap = wing.grabbed ? 0 : Math.sin(time * flapSpeed + (wing.side > 0 ? 0.5 : 0)) * flapAmp;
    const [fa, fv] = stepSpring(wing.flapAngle, wing.flapVel, targetFlap, 110, 10, dt);
    wing.flapAngle = fa;
    wing.flapVel = fv;
  }

  JG.physics = {
    impulseBody(state, vx, vy, sx, sy, rotVel) {
      const j = state.jingyan;
      j.vx += vx || 0;
      j.vy += vy || 0;
      j.scaleVx += sx || 0;
      j.scaleVy += sy || 0;
      j.rotVel += rotVel || 0;
    },

    update(state, dt) {
      const j = state.jingyan;
      const clampedDt = Math.min(dt, 0.05);

      // Hitstop pauses spring physics briefly for punchy impact feel
      if (state.hitstop > 0) {
        state.hitstop = Math.max(0, state.hitstop - clampedDt);
        state.shakeMag *= Math.exp(-10 * clampedDt);
        state.flashAlpha = Math.max(0, state.flashAlpha - clampedDt * 4);
        return;
      }

      state.time += clampedDt;
      state.shakeMag *= Math.exp(-16 * clampedDt);
      if (state.shakeMag < 0.15) state.shakeMag = 0;
      state.flashAlpha = Math.max(0, state.flashAlpha - clampedDt * 3.6);

      // Wall poster pendulum
      [state.posterTilt, state.posterVel] = stepSpring(
        state.posterTilt,
        state.posterVel,
        0,
        24,
        2.6,
        clampedDt
      );

      // Wings pull Jingyan off-balance while grabbed!
      let targetX = 0;
      let targetY = Math.sin(state.time * 3.2) * 1.6;
      let targetRot = 0;

      if (j.leftWing.grabbed) {
        targetX = j.leftWing.pullX * 0.34;
        targetY = j.leftWing.pullY * 0.22;
        targetRot = JG.math.clamp(j.leftWing.pullX * 0.006, -0.32, 0.32);
      } else if (j.rightWing.grabbed) {
        targetX = j.rightWing.pullX * 0.34;
        targetY = j.rightWing.pullY * 0.22;
        targetRot = JG.math.clamp(j.rightWing.pullX * 0.006, -0.32, 0.32);
      } else if (j.koTimer > 0) {
        targetY = 9;
        targetRot = 0.08 * Math.sin(state.time * 2.5);
      } else if (j.expression === 'super') {
        targetX = Math.sin(state.time * 8) * 3.5;
        targetY = Math.abs(Math.sin(state.time * 8)) * -3.5;
        targetRot = Math.sin(state.time * 8) * 0.06;
      }

      [j.offsetX, j.vx] = stepSpring(j.offsetX, j.vx, targetX, 165, 11, clampedDt);
      [j.offsetY, j.vy] = stepSpring(j.offsetY, j.vy, targetY, 175, 11, clampedDt);
      [j.scaleX, j.scaleVx] = stepSpring(j.scaleX, j.scaleVx, 1, 220, 12, clampedDt);
      [j.scaleY, j.scaleVy] = stepSpring(j.scaleY, j.scaleVy, 1, 220, 12, clampedDt);
      [j.rot, j.rotVel] = stepSpring(j.rot, j.rotVel, targetRot, 140, 10, clampedDt);

      // Tail wag spring
      const tailTarget =
        j.koTimer > 0
          ? -0.35
          : Math.sin(state.time * (j.expression === 'super' ? 11 : 4.2)) * 0.24;
      [j.tailAngle, j.tailVel] = stepSpring(j.tailAngle, j.tailVel, tailTarget, 90, 8, clampedDt);

      // Wings physics
      updateWing(j.leftWing, j, clampedDt, state.time);
      updateWing(j.rightWing, j, clampedDt, state.time);

      // Update stretch tension audio smoothly
      const activeWing = j.leftWing.grabbed
        ? j.leftWing
        : j.rightWing.grabbed
        ? j.rightWing
        : null;
      JG.sfx.updateStretch(activeWing ? activeWing.stretchRatio : 0, Boolean(activeWing));

      // Blink & status timers
      j.blinkTimer -= clampedDt;
      if (j.blinkTimer <= 0) {
        j.isBlinking = !j.isBlinking;
        j.blinkTimer = j.isBlinking ? 0.11 : JG.math.rand(2.2, 4.4);
      }

      if (j.frizzTimer > 0) j.frizzTimer = Math.max(0, j.frizzTimer - clampedDt);
      if (j.dizzyTimer > 0) j.dizzyTimer = Math.max(0, j.dizzyTimer - clampedDt);
      if (j.bumpTimer > 0) j.bumpTimer = Math.max(0, j.bumpTimer - clampedDt);
      if (j.blushTimer > 0) j.blushTimer = Math.max(0, j.blushTimer - clampedDt);
      if (j.slapMarkTimer > 0) j.slapMarkTimer = Math.max(0, j.slapMarkTimer - clampedDt);

      if (j.expressionTimer > 0) {
        j.expressionTimer = Math.max(0, j.expressionTimer - clampedDt);
        if (j.expressionTimer === 0 && !activeWing) {
          this.refreshDefaultExpression(state);
        }
      }

      // KO recovery
      if (j.koTimer > 0) {
        j.koTimer = Math.max(0, j.koTimer - clampedDt);
        if (j.koTimer === 0) {
          state.round += 1;
          state.prideMax = 100 + (state.round - 1) * 25;
          state.pride = state.prideMax;
          j.bandAidCount = Math.min(2, j.bandAidCount);
          j.expression = 'smug';
          j.pawPose = 'idle';
          this.impulseBody(state, 0, -90, -2.5, 3.2, 0);
          JG.dialogue.say(state, 'recover', 'smug');
        }
      }

      // Combo decay
      if (state.comboTimer > 0) {
        state.comboTimer = Math.max(0, state.comboTimer - clampedDt);
        if (state.comboTimer === 0) {
          state.combo = 0;
        }
      }

      // Fever mode countdown
      if (state.feverActive) {
        state.feverTimer = Math.max(0, state.feverTimer - clampedDt);
        state.fever = (state.feverTimer / JG.CONFIG.FEVER_DURATION) * 100;
        if (state.feverTimer === 0) {
          state.feverActive = false;
          state.fever = 0;
        }
      }

      // Active tool VFX countdown
      if (state.propFx.timer > 0) {
        state.propFx.timer = Math.max(0, state.propFx.timer - clampedDt);
      }
      if (state.banner.timer > 0) {
        state.banner.timer = Math.max(0, state.banner.timer - clampedDt);
      }
    },

    refreshDefaultExpression(state) {
      const j = state.jingyan;
      if (j.koTimer > 0) {
        j.expression = 'ko';
        j.pawPose = 'surrender';
      } else if (j.dizzyTimer > 0) {
        j.expression = 'dizzy';
        j.pawPose = 'panicUp';
      } else if (j.frizzTimer > 0) {
        j.expression = 'frizz';
        j.pawPose = 'panicUp';
      } else if (j.leftWing.seasonedTimer > 0 || j.rightWing.seasonedTimer > 0) {
        j.expression = 'bbqPanic';
        j.pawPose = 'panicUp';
      } else if (state.dialogue.superTauntActive) {
        j.expression = 'super';
        j.pawPose = 'smugCheeks';
      } else {
        j.expression = 'smug';
        j.pawPose = 'idle';
      }
    }
  };
})();

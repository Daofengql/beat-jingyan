(function () {
  'use strict';

  const JG = window.JingyanGame;

  JG.dialogue = {
    say(state, category, tone, forceShake) {
      const list = JG.DIALOGUES[category];
      if (!list || list.length === 0) return;
      const line = JG.math.pick(list, state.dialogue.lastLine);
      state.dialogue.lastLine = line;
      state.dialogue.fullText = line;
      state.dialogue.shownChars = 0;
      state.dialogue.typeTimer = 0;
      state.dialogue.tone = tone || 'smug';
      state.dialogue.nextTauntTimer = JG.math.rand(4.2, 6.8);

      if (JG.hud && JG.hud.pulseSpeechBubble && forceShake) {
        JG.hud.pulseSpeechBubble();
      }
    },

    triggerSuperTaunt(state) {
      if (state.jingyan.koTimer > 0) return;
      if (state.jingyan.leftWing.grabbed || state.jingyan.rightWing.grabbed) return;

      state.dialogue.superTauntActive = true;
      state.dialogue.superTauntTimer = 3.8;
      state.jingyan.expression = 'super';
      state.jingyan.expressionTimer = 3.8;
      state.jingyan.pawPose = 'smugCheeks';
      JG.physics.impulseBody(state, 0, -55, -1.6, 2.0, 0);
      this.say(state, 'superTaunts', 'super', true);
      JG.sfx.talkBlip(true);
    },

    provokeNow(state) {
      if (state.jingyan.koTimer > 0) return;
      if (Math.random() < 0.55) {
        this.triggerSuperTaunt(state);
      } else {
        state.jingyan.expression = 'smug';
        state.jingyan.expressionTimer = 0;
        state.jingyan.pawPose = 'idle';
        JG.physics.impulseBody(state, 0, -35, -1, 1.2, 0.4);
        this.say(state, 'taunts', 'smug', true);
        JG.sfx.talkBlip(false);
      }
    },

    update(state, dt) {
      const d = state.dialogue;
      const j = state.jingyan;
      const clampedDt = Math.min(dt, 0.05);

      // Typewriter reveal
      if (d.shownChars < d.fullText.length) {
        d.typeTimer += clampedDt;
        const speed = d.tone === 'panic' ? 0.018 : 0.03;
        while (d.typeTimer >= speed && d.shownChars < d.fullText.length) {
          d.typeTimer -= speed;
          d.shownChars += 1;
          if (d.shownChars % 4 === 1) {
            JG.sfx.talkBlip(d.tone === 'panic' || d.tone === 'super');
          }
        }
      }

      // Super Taunt window countdown
      if (d.superTauntActive) {
        d.superTauntTimer = Math.max(0, d.superTauntTimer - clampedDt);
        if (d.superTauntTimer === 0) {
          d.superTauntActive = false;
          JG.physics.refreshDefaultExpression(state);
        }
      }

      // Auto-provoke when player leaves Jingyan unpunished
      const busy =
        j.koTimer > 0 ||
        j.leftWing.grabbed ||
        j.rightWing.grabbed ||
        d.superTauntActive;

      if (!busy) {
        d.nextTauntTimer -= clampedDt;
        if (d.nextTauntTimer <= 0) {
          if (Math.random() < 0.38) {
            this.triggerSuperTaunt(state);
          } else {
            this.say(state, 'taunts', 'smug', false);
          }
        }
      }
    }
  };
})();

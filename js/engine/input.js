(function () {
  'use strict';

  const JG = window.JingyanGame;

  function toLogicalCoords(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * JG.CONFIG.WIDTH;
    const y = ((clientY - rect.top) / rect.height) * JG.CONFIG.HEIGHT;
    return { x, y };
  }

  JG.input = {
    bind(canvas, state) {
      const updateHover = (x, y) => {
        const part = JG.jingyanRenderer.hitTestPart(state, x, y);
        state.pointer.hoverPart = part;
        state.jingyan.leftWing.hovered = part === 'leftWing';
        state.jingyan.rightWing.hovered = part === 'rightWing';

        canvas.classList.toggle(
          'grabbing',
          state.pointer.grabTarget === 'leftWing' || state.pointer.grabTarget === 'rightWing'
        );
        canvas.classList.toggle('tool-cursor', state.activeTool !== 'hand');
      };

      canvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        JG.sfx.unlock();
        if (canvas.setPointerCapture) {
          try {
            canvas.setPointerCapture(e.pointerId);
          } catch (_) {
            // Ignore capture errors on synthetic events
          }
        }
        const pos = toLogicalCoords(canvas, e.clientX, e.clientY);
        state.pointer.x = pos.x;
        state.pointer.y = pos.y;
        state.pointer.prevX = pos.x;
        state.pointer.prevY = pos.y;
        state.pointer.down = true;
        state.pointer.inside = true;

        const part = JG.jingyanRenderer.hitTestPart(state, pos.x, pos.y);
        updateHover(pos.x, pos.y);

        // Signature mechanic: grabbing either white wing with the Hand tool!
        if (state.activeTool === 'hand' && (part === 'leftWing' || part === 'rightWing')) {
          JG.interaction.startWingGrab(state, part === 'leftWing' ? -1 : 1, pos.x, pos.y);
          canvas.classList.add('grabbing');
          return;
        }

        if (part) {
          JG.interaction.useToolOnPart(state, part, pos.x, pos.y);
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        const pos = toLogicalCoords(canvas, e.clientX, e.clientY);
        state.pointer.prevX = state.pointer.x;
        state.pointer.prevY = state.pointer.y;
        state.pointer.x = pos.x;
        state.pointer.y = pos.y;
        state.pointer.inside = true;

        if (state.pointer.down && state.pointer.grabTarget) {
          JG.interaction.dragWing(state, pos.x, pos.y);
        } else {
          updateHover(pos.x, pos.y);
        }
      });

      const handlePointerEnd = () => {
        if (state.pointer.grabTarget) {
          JG.interaction.releaseWing(state);
        }
        state.pointer.down = false;
        canvas.classList.remove('grabbing');
      };

      canvas.addEventListener('pointerup', handlePointerEnd);
      canvas.addEventListener('pointercancel', handlePointerEnd);
      canvas.addEventListener('pointerleave', () => {
        state.pointer.inside = false;
        if (!state.pointer.down) {
          state.jingyan.leftWing.hovered = false;
          state.jingyan.rightWing.hovered = false;
        }
      });

      // Keyboard shortcuts: 1-6 select tools, Space provokes Jingyan, M mutes
      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        const tools = JG.CONFIG.TOOLS;
        for (let i = 0; i < tools.length; i += 1) {
          if (e.key === tools[i].hotkey) {
            JG.hud.selectTool(state, tools[i].id);
            return;
          }
        }
        if (e.code === 'Space') {
          e.preventDefault();
          JG.sfx.unlock();
          JG.dialogue.provokeNow(state);
        } else if (e.key === 'm' || e.key === 'M') {
          JG.hud.toggleMute(state);
        }
      });
    },

    updateCooldowns(state, dt) {
      if (state.pointer.shakeCooldown > 0) {
        state.pointer.shakeCooldown = Math.max(0, state.pointer.shakeCooldown - dt);
      }
    }
  };
})();

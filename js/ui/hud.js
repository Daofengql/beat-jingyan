(function () {
  'use strict';

  const JG = window.JingyanGame;

  const dom = {};

  function cacheDom() {
    dom.stageFrame = document.getElementById('stage-frame');
    dom.roundBadge = document.getElementById('round-badge');
    dom.prideFill = document.getElementById('pride-fill');
    dom.prideText = document.getElementById('pride-text');
    dom.feverBadge = document.getElementById('fever-badge');
    dom.feverFill = document.getElementById('fever-fill');
    dom.feverText = document.getElementById('fever-text');
    dom.scoreValue = document.getElementById('score-value');
    dom.feathersValue = document.getElementById('feathers-value');
    dom.moodValue = document.getElementById('mood-value');
    dom.speechBubble = document.getElementById('speech-bubble');
    dom.speechText = document.getElementById('speech-text');
    dom.superBadge = document.getElementById('super-taunt-badge');
    dom.comboDisplay = document.getElementById('combo-display');
    dom.comboCount = document.getElementById('combo-count');
    dom.bannerOverlay = document.getElementById('banner-overlay');
    dom.bannerText = document.getElementById('banner-text');
    dom.stageHint = document.getElementById('stage-hint');
    dom.toolDock = document.getElementById('tool-dock');
    dom.btnProvoke = document.getElementById('btn-provoke');
    dom.btnMute = document.getElementById('btn-mute');
    dom.btnReset = document.getElementById('btn-reset');
    dom.btnAchievements = document.getElementById('btn-achievements');
    dom.achCount = document.getElementById('ach-count');
    dom.toastContainer = document.getElementById('toast-container');
    dom.achModal = document.getElementById('ach-modal');
    dom.achList = document.getElementById('ach-list');
    dom.achStatsSummary = document.getElementById('ach-stats-summary');
    dom.btnCloseAch = document.getElementById('btn-close-ach');
  }

  function getMoodLabel(state) {
    const j = state.jingyan;
    if (j.koTimer > 0) return '彻底老实 🏳️';
    if (j.leftWing.grabbed || j.rightWing.grabbed) return '翅被扯中 😱';
    if (j.leftWing.baldTimer > 0 || j.rightWing.baldTimer > 0) return '秃翅危机 🍗';
    if (j.leftWing.seasonedTimer > 0 || j.rightWing.seasonedTimer > 0) return '奥尔良恐慌 🔥';
    if (j.dizzyTimer > 0) return '天旋地转 🌀';
    if (j.frizzTimer > 0) return '炸毛嘶哈 💦';
    if (state.dialogue.superTauntActive) return '极度欠揍 ⚠️';
    return '嚣张挑衅 😏';
  }

  JG.hud = {
    init(state, onReset) {
      cacheDom();
      this.renderToolDock(state);

      dom.btnProvoke.addEventListener('click', () => {
        JG.sfx.unlock();
        JG.dialogue.provokeNow(state);
      });

      dom.btnMute.addEventListener('click', () => this.toggleMute(state));
      dom.btnReset.addEventListener('click', () => {
        JG.sfx.unlock();
        if (typeof onReset === 'function') onReset();
      });

      dom.btnAchievements.addEventListener('click', () => {
        this.renderAchievementsModal(state);
        dom.achModal.classList.remove('hidden');
      });

      dom.btnCloseAch.addEventListener('click', () => {
        dom.achModal.classList.add('hidden');
      });

      dom.achModal.addEventListener('click', (e) => {
        if (e.target === dom.achModal) dom.achModal.classList.add('hidden');
      });

      this.sync(state);
    },

    renderToolDock(state) {
      dom.toolDock.innerHTML = '';
      JG.CONFIG.TOOLS.forEach((tool) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tool-btn' + (state.activeTool === tool.id ? ' active' : '');
        btn.dataset.toolId = tool.id;
        const iconHtml = tool.sprite
          ? `<img class="tool-sprite" src="${tool.sprite}" alt="" />`
          : tool.icon;
        btn.innerHTML = `
          <span class="tool-hotkey">[${tool.hotkey}]</span>
          <span class="tool-icon" aria-hidden="true">${iconHtml}</span>
          <span class="tool-name">${tool.name}</span>
          <span class="tool-desc">${tool.desc}</span>
        `;
        btn.addEventListener('click', () => {
          JG.sfx.unlock();
          this.selectTool(state, tool.id);
        });
        dom.toolDock.appendChild(btn);
      });
    },

    selectTool(state, toolId) {
      state.activeTool = toolId;
      const buttons = dom.toolDock.querySelectorAll('.tool-btn');
      buttons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.toolId === toolId);
      });
      const def = JG.CONFIG.TOOLS.find((t) => t.id === toolId);
      if (def && dom.stageHint) {
        dom.stageHint.innerHTML = `当前道具【<strong>${def.name}</strong>】：${def.hint}`;
      }
      JG.sfx.talkBlip(true);
    },

    toggleMute(state) {
      state.muted = !state.muted;
      dom.btnMute.textContent = state.muted ? '🔇' : '🔊';
      if (state.muted) JG.sfx.updateStretch(0, false);
    },

    pulseSpeechBubble() {
      if (!dom.speechBubble) return;
      dom.speechBubble.classList.remove('bubble-shake');
      void dom.speechBubble.offsetWidth;
      dom.speechBubble.classList.add('bubble-shake');
    },

    pulseCombo() {
      if (!dom.comboDisplay) return;
      dom.comboDisplay.classList.remove('combo-pop');
      void dom.comboDisplay.offsetWidth;
      dom.comboDisplay.classList.add('combo-pop');
    },

    triggerBanner(text) {
      if (!dom.bannerOverlay) return;
      dom.bannerText.textContent = text;
      dom.bannerOverlay.classList.remove('hidden', 'banner-active');
      void dom.bannerOverlay.offsetWidth;
      dom.bannerOverlay.classList.add('banner-active');
    },

    showAchievementToast(ach) {
      const toast = document.createElement('div');
      toast.className = 'ach-toast';
      toast.innerHTML = `
        <div class="ach-toast-title">🏆 解锁搞笑成就！</div>
        <div class="ach-toast-name">${ach.icon} ${ach.name}</div>
        <div class="ach-toast-desc">${ach.desc}</div>
      `;
      dom.toastContainer.appendChild(toast);
      setTimeout(() => {
        toast.remove();
      }, 3600);
    },

    renderAchievementsModal(state) {
      dom.achList.innerHTML = '';
      let unlockedCount = 0;
      JG.ACHIEVEMENTS.forEach((ach) => {
        const unlocked = Boolean(state.unlockedAchievements[ach.id]);
        if (unlocked) unlockedCount += 1;
        const item = document.createElement('div');
        item.className = 'ach-item' + (unlocked ? ' unlocked' : '');
        item.innerHTML = `
          <div class="ach-item-head">
            <span>${unlocked ? ach.icon : '🔒'}</span>
            <span>${ach.name}</span>
          </div>
          <p class="ach-item-desc">${ach.desc}</p>
        `;
        dom.achList.appendChild(item);
      });
      dom.achStatsSummary.textContent =
        `已解锁 ${unlockedCount}/${JG.ACHIEVEMENTS.length} · 最高连击 ${state.maxCombo} · 扯断翅 ${state.stats.wingSnaps} 次 · 彻底老实 ${state.stats.kos} 次`;
    },

    sync(state) {
      const pridePct = Math.round((state.pride / state.prideMax) * 100);
      dom.prideFill.style.width = `${pridePct}%`;
      dom.prideText.textContent = `${state.pride} / ${state.prideMax}`;
      dom.roundBadge.textContent = `嚣张 Lv.${state.round}`;

      const feverPct = Math.round(state.fever);
      dom.feverFill.style.width = `${feverPct}%`;
      dom.feverText.textContent = state.feverActive ? '🔥 FEVER!!' : `${feverPct}%`;
      dom.feverBadge.textContent = state.feverActive ? '狂薅中!' : '蓄力中';
      dom.feverBadge.className = `pixel-tag ${state.feverActive ? 'tag-hot' : 'tag-gold'}`;
      dom.stageFrame.classList.toggle('fever-mode', state.feverActive);

      dom.scoreValue.textContent = String(state.score);
      dom.feathersValue.textContent = String(state.feathersPlucked);
      dom.moodValue.textContent = getMoodLabel(state);

      // Speech bubble text & style
      const visibleText = state.dialogue.fullText.slice(0, state.dialogue.shownChars);
      if (dom.speechText.textContent !== visibleText) {
        dom.speechText.textContent = visibleText;
      }
      dom.speechBubble.classList.toggle('super-taunt', state.dialogue.superTauntActive);
      dom.speechBubble.classList.toggle('panic', state.dialogue.tone === 'panic');
      dom.superBadge.classList.toggle('hidden', !state.dialogue.superTauntActive);

      // Combo badge
      if (state.combo >= 2) {
        dom.comboDisplay.classList.remove('hidden');
        dom.comboCount.textContent = String(state.combo);
      } else {
        dom.comboDisplay.classList.add('hidden');
      }

      if (state.banner.timer <= 0) {
        dom.bannerOverlay.classList.add('hidden');
      }

      const unlockedTotal = Object.keys(state.unlockedAchievements).length;
      dom.achCount.textContent = `${unlockedTotal}/${JG.ACHIEVEMENTS.length}`;
    }
  };
})();

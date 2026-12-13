(function () {
  'use strict';

  const JG = window.JingyanGame;

  function createWingState(side) {
    return {
      side, // -1 left, +1 right
      pullX: 0,
      pullY: 0,
      vx: 0,
      vy: 0,
      grabbed: false,
      stretchRatio: 0, // 0..1+
      flapAngle: 0,
      flapVel: 0,
      plucks: 0,
      baldTimer: 0,
      seasonedTimer: 0,
      hovered: false
    };
  }

  JG.createInitialState = function createInitialState() {
    return {
      time: 0,
      round: 1,
      prideMax: 100,
      pride: 100,
      score: 0,
      feathersPlucked: 0,
      combo: 0,
      comboTimer: 0,
      maxCombo: 0,
      fever: 0, // 0..100
      feverActive: false,
      feverTimer: 0,

      activeTool: 'hand',
      muted: false,

      // Juice timers
      hitstop: 0,
      shakeMag: 0,
      flashAlpha: 0,
      flashColor: '#ffffff',
      posterTilt: 0,
      posterVel: 0,

      // Dialogue & Super Taunt system
      dialogue: {
        fullText: '哼，就凭你也敢扯本大爷高贵的龙翼？',
        shownChars: 99,
        typeTimer: 0,
        tone: 'smug', // smug | super | panic | ko
        nextTauntTimer: 4.5,
        superTauntActive: false,
        superTauntTimer: 0,
        lastLine: ''
      },

      // Banner popup
      banner: {
        text: '',
        timer: 0
      },

      // Jingyan rig & mood
      jingyan: {
        x: JG.CONFIG.JINGYAN_X,
        y: JG.CONFIG.JINGYAN_Y,
        offsetX: 0,
        offsetY: 0,
        vx: 0,
        vy: 0,
        scaleX: 1,
        scaleY: 1,
        scaleVx: 0,
        scaleVy: 0,
        rot: 0,
        rotVel: 0,

        // Expression state: smug | super | shocked | hurt | dizzy | frizz | tickle | ko | bbqPanic
        expression: 'smug',
        expressionTimer: 0,
        blinkTimer: 2.6,
        isBlinking: false,

        // Status timers
        frizzTimer: 0,
        dizzyTimer: 0,
        koTimer: 0,
        bumpTimer: 0,
        bandAidCount: 0,
        blushTimer: 0,
        slapMarkTimer: 0,
        slapMarkSide: 1,
        tailAngle: 0,
        tailVel: 0,
        pawPose: 'idle', // idle | smugCheeks | panicUp | surrender

        leftWing: createWingState(-1),
        rightWing: createWingState(1)
      },

      // Pointer / drag state
      pointer: {
        x: JG.CONFIG.JINGYAN_X,
        y: JG.CONFIG.JINGYAN_Y,
        prevX: JG.CONFIG.JINGYAN_X,
        prevY: JG.CONFIG.JINGYAN_Y,
        down: false,
        inside: false,
        grabTarget: null, // 'leftWing' | 'rightWing' | 'tail' | null
        hoverPart: null,
        shakeAccum: 0,
        shakeCooldown: 0,
        dragStartX: 0,
        dragStartY: 0,
        movedDist: 0
      },

      // Active animated canvas prop effect
      propFx: {
        type: null, // hammer | fan | spray | feather | bbq | slap
        x: 0,
        y: 0,
        timer: 0,
        duration: 0.25,
        side: 1
      },

      // Dynamic entities
      particles: [],
      floatingTexts: [],

      // Stats for achievements
      stats: {
        wingPulls: 0,
        wingSnaps: 0,
        superCounters: 0,
        sprays: 0,
        bbqBrushes: 0,
        hammerBonks: 0,
        kos: 0,
        dizzyShakes: 0,
        tailPulls: 0,
        baldTriggered: 0
      },
      unlockedAchievements: {}
    };
  };
})();

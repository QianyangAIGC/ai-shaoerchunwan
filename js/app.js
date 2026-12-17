// ============================================================================
// 《魔法小导演》100% 数据驱动前端渲染与互动引擎
// ============================================================================
(function () {
  const STORAGE_KEY = 'ai_kids_courseware_custom_v1';
  const DEFAULT_SNAPSHOT = JSON.parse(JSON.stringify(window.DEFAULT_COURSEWARE_DATA));

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function stripLeadingEmoji(str) {
    return String(str == null ? '' : str).replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*/u, '');
  }

  function migrateSavedData(parsed) {
    // 1. Ensure all default nav items exist & migrate scroll targets to focused storybook views
    const defaultNav = DEFAULT_SNAPSHOT.nav || [];
    if (!Array.isArray(parsed.nav)) {
      parsed.nav = deepClone(defaultNav);
    } else {
      defaultNav.forEach((defItem, defIdx) => {
        const existing = parsed.nav.find(n => n.id === defItem.id);
        if (!existing) {
          if (defItem.id === 'anim') {
            const jIdx = parsed.nav.findIndex(n => n.id === 'journey');
            if (jIdx >= 0) parsed.nav.splice(jIdx + 1, 0, deepClone(defItem));
            else parsed.nav.push(deepClone(defItem));
          } else {
            parsed.nav.push(deepClone(defItem));
          }
        } else {
          if (!existing.iconKey) existing.iconKey = defItem.iconKey;
          existing.label = stripLeadingEmoji(existing.label);
          if (existing.id === 'home' && existing.target === '#top') {
            existing.action = 'view';
            existing.target = 'home';
            if (existing.label === '首页') existing.label = '封面';
          } else if (existing.id === 'warmup' && existing.target === '#warmup') {
            existing.action = 'view';
            existing.target = 'warmup';
            if (existing.label === '热身魔术') existing.label = '热身玩具';
          } else if (existing.id === 'journey' && existing.target === '#journey') {
            existing.action = 'view';
            existing.target = 'stage';
            if (existing.label === '6步冒险') existing.label = '6步闯关';
          }
          if (!parsed._v2NavSimplified && (existing.id === 'styles' || existing.id === 'lego')) {
            existing.visible = false;
          }
        }
      });
    }
    parsed._v2NavSimplified = true;
    // 2. Ensure hero/warmup/stage/story audio slots exist cleanly
    if (parsed.hero && typeof parsed.hero.welcomeAudio !== 'string') parsed.hero.welcomeAudio = '';
    if (parsed.warmup) {
      if (typeof parsed.warmup.audio !== 'string') parsed.warmup.audio = '';
      if (Array.isArray(parsed.warmup.mascots)) {
        parsed.warmup.mascots.forEach(m => { if (typeof m.audio !== 'string') m.audio = ''; });
      }
    }
    // 3. Ensure stage iconKeys, sound iconKeys, audio slots, and clean leading emojis on SVG-prefixed fields
    if (Array.isArray(parsed.stages)) {
      parsed.stages.forEach((st, idx) => {
        const defSt = DEFAULT_SNAPSHOT.stages[idx];
        if (!defSt) return;
        if (!st.iconKey) st.iconKey = defSt.iconKey;
        if (typeof st.audio !== 'string') st.audio = '';
        ['metaphorTag', 'parentTitle', 'completeBtn', 'doodleTitle', 'safetyTitle', 'certHeading'].forEach(f => {
          if (typeof st[f] === 'string') st[f] = stripLeadingEmoji(st[f]);
        });
        if (Array.isArray(st.sounds) && Array.isArray(defSt.sounds)) {
          st.sounds.forEach((snd, sIdx) => {
            if (!snd.iconKey && defSt.sounds[sIdx]) snd.iconKey = defSt.sounds[sIdx].iconKey;
          });
        }
      });
    }
    if (Array.isArray(parsed.stories)) {
      parsed.stories.forEach(story => {
        if (Array.isArray(story.voices)) {
          story.voices.forEach(v => { if (typeof v.audio !== 'string') v.audio = ''; });
        }
      });
    }
    if (parsed.warmup) {
      if (typeof parsed.warmup.heading === 'string') parsed.warmup.heading = stripLeadingEmoji(parsed.warmup.heading);
      if (parsed.warmup.flipbook) {
        parsed.warmup.flipbook.title = stripLeadingEmoji(parsed.warmup.flipbook.title);
        parsed.warmup.flipbook.tag = stripLeadingEmoji(parsed.warmup.flipbook.tag);
      }
      if (parsed.warmup.icebreaker) {
        parsed.warmup.icebreaker.title = stripLeadingEmoji(parsed.warmup.icebreaker.title);
        parsed.warmup.icebreaker.tag = stripLeadingEmoji(parsed.warmup.icebreaker.tag);
      }
    }
    if (typeof parsed.journeyTitle === 'string') parsed.journeyTitle = stripLeadingEmoji(parsed.journeyTitle);
    return parsed;
  }

  function loadInitialData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.meta && Array.isArray(parsed.stages) && Array.isArray(parsed.stories)) {
          return migrateSavedData(parsed);
        }
      }
    } catch (e) {
      console.warn('读取本地自定义配置失败，使用默认配置:', e);
    }
    return deepClone(DEFAULT_SNAPSHOT);
  }

  let data = loadInitialData();

  // Runtime interactive state (8-Page Focused Storybook Mode)
  const state = {
    activeView: 'home',         // 'home' | 'warmup' | 'stage'
    activeWarmupTab: 'mascots', // 'mascots' | 'flipbook' | 'icebreaker'
    activeStage3Tab: 'cards',   // 'cards' | 'lego' | 'doodle'
    customBrainstormOpen: false,
    metaphorExpanded: false,
    activeStep: 1,
    activeStoryKey: data.stories[0] ? data.stories[0].key : 'bear',
    activeStyleKey: data.styles[0] ? data.styles[0].key : 'plush',
    activeMotionIdx: 0,
    completedStages: new Set(),
    globalParentOpen: false,    // Collapsed by default so parents aren't hit by walls of text
    legoSelected: {
      shot: 0,
      who: 0,
      where: 0,
      what: 0
    },
    customBrainstorm: { who: '', where: '', what: '' },
    certKidName: (data.stages[5] && data.stages[5].certDefaultKid) || '乐乐',
    certMovieName: data.stories[0] ? data.stories[0].title : '草莓小熊找星星',
    certMovieManuallyEdited: false,
    flipTimer: null,
    flipIdx: 0,
    flipSpeedMs: 190,
    currentSpeakingBtn: null,
    currentAudio: null,
    stageVisualMode: {},
    icebreakerMode: 'silly'
  };

  // ==================== PATH HELPERS ====================
  function getByPath(obj, path) {
    return path.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
  }

  function setByPath(obj, path, value) {
    const parts = path.split('.');
    let cur = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null) cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      showToast('⚠️ 浏览器本地存储空间已满（音频或图片过大），建议改用 ./assets/audio/ 相对路径并导出 courseware-data.js！');
      return false;
    }
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== WEB AUDIO FUN FX ====================
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playFx(type) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (type === 'magic' || type === 'star') {
      const notes = type === 'star' ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 880, 1046.5, 1318.5, 1568];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, now + i * 0.075);
        gain.gain.setValueAtTime(0.001, now + i * 0.075);
        gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.075 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + i * 0.075); osc.stop(now + i * 0.075 + 0.38);
      });
    } else if (type === 'pop') {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.11);
      gain.gain.setValueAtTime(0.22, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain).connect(ctx.destination); osc.start(now); osc.stop(now + 0.16);
    } else if (type === 'xylophone') {
      [523.25, 587.33, 659.25, 783.99, 880, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, now + i * 0.11);
        gain.gain.setValueAtTime(0.22, now + i * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.28);
        osc.connect(gain).connect(ctx.destination); osc.start(now + i * 0.11); osc.stop(now + i * 0.11 + 0.3);
      });
    } else if (type === 'cheer') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, now + i * 0.05);
        gain.gain.setValueAtTime(0.15, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain).connect(ctx.destination); osc.start(now + i * 0.05); osc.stop(now + 0.7);
      });
    }
  }

  // ==================== CUSTOM AUDIO & SPEECH SYNTHESIS ====================
  function stopAllAudio() {
    if (state.currentAudio) {
      try {
        state.currentAudio.pause();
        state.currentAudio.currentTime = 0;
      } catch (e) {}
      state.currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (state.currentSpeakingBtn) {
      state.currentSpeakingBtn.classList.remove('speaking');
      state.currentSpeakingBtn = null;
    }
  }

  function speakText(text, btn) {
    if (!('speechSynthesis' in window)) {
      showToast('当前浏览器暂不支持语音朗读，可以上传真人录音或由家长念给宝贝听哦！');
      return;
    }
    if (state.currentSpeakingBtn === btn && window.speechSynthesis.speaking) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN'; utter.rate = 0.96; utter.pitch = 1.15;
    state.currentSpeakingBtn = btn;
    if (btn) btn.classList.add('speaking');
    utter.onend = utter.onerror = () => {
      if (btn) btn.classList.remove('speaking');
      if (state.currentSpeakingBtn === btn) state.currentSpeakingBtn = null;
    };
    window.speechSynthesis.speak(utter);
  }

  function playAudioOrSpeak(audioSrc, fallbackText, btn) {
    const src = String(audioSrc || '').trim();
    if (btn && state.currentSpeakingBtn === btn && (state.currentAudio || ('speechSynthesis' in window && window.speechSynthesis.speaking))) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    if (!src) {
      if (fallbackText) speakText(fallbackText, btn);
      return;
    }
    const audio = new Audio(src);
    state.currentAudio = audio;
    state.currentSpeakingBtn = btn || null;
    if (btn) btn.classList.add('speaking');
    audio.onended = () => {
      if (btn) btn.classList.remove('speaking');
      if (state.currentSpeakingBtn === btn) state.currentSpeakingBtn = null;
      if (state.currentAudio === audio) state.currentAudio = null;
    };
    audio.onerror = () => {
      if (state.currentAudio === audio) state.currentAudio = null;
      if (btn) btn.classList.remove('speaking');
      state.currentSpeakingBtn = null;
      showToast('自定义语音暂未加载成功，已自动切回系统甜美朗读！');
      if (fallbackText) speakText(fallbackText, btn);
    };
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (state.currentAudio === audio) state.currentAudio = null;
        if (btn) btn.classList.remove('speaking');
        state.currentSpeakingBtn = null;
        if (fallbackText) speakText(fallbackText, btn);
      });
    }
  }

  // ==================== TOAST & CLIPBOARD ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2700);
  }

  function copyText(text) {
    const clean = String(text || '').trim();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(clean).then(() => {
        playFx('pop');
        showToast('📋 魔法咒语已复制！快去粘贴给 AI 点点吧！');
      }).catch(() => fallbackCopy(clean));
    } else {
      fallbackCopy(clean);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    playFx('pop');
    showToast('📋 魔法咒语已复制！快去粘贴给 AI 点点吧！');
  }

  // ==================== CONFETTI ====================
  let confettiPieces = [], confettiRunning = false;
  function launchConfetti(count) {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const colors = ['#FF6B81', '#FFB830', '#45AAF2', '#2BCBBA', '#8854D0', '#FFE66D'];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: Math.random() * canvas.width, y: -15 - Math.random() * 140,
        w: 8 + Math.random() * 7, h: 6 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 4, vy: 2.8 + Math.random() * 4.2,
        rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.16,
        color: colors[Math.floor(Math.random() * colors.length)], alpha: 1
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const cctx = canvas.getContext('2d');
    cctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiPieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vrot;
      if (p.y > canvas.height * 0.78) p.alpha -= 0.025;
      cctx.save(); cctx.globalAlpha = Math.max(0, p.alpha);
      cctx.translate(p.x, p.y); cctx.rotate(p.rot); cctx.fillStyle = p.color;
      cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cctx.restore();
    });
    confettiPieces = confettiPieces.filter(p => p.alpha > 0 && p.y < canvas.height + 30);
    if (confettiPieces.length > 0) requestAnimationFrame(tickConfetti);
    else confettiRunning = false;
  }

  // ==================== HELPERS FOR ACTIVE ITEMS ====================
  function getActiveStoryIndex() {
    const idx = data.stories.findIndex(s => s.key === state.activeStoryKey);
    if (idx >= 0) return idx;
    if (data.stories.length > 0) {
      state.activeStoryKey = data.stories[0].key;
      return 0;
    }
    return 0;
  }

  function getActiveStyleIndex() {
    const idx = data.styles.findIndex(s => s.key === state.activeStyleKey);
    if (idx >= 0) return idx;
    if (data.styles.length > 0) {
      state.activeStyleKey = data.styles[0].key;
      return 0;
    }
    return 0;
  }

  function getPrintUrl() {
    return `./print.html?name=${encodeURIComponent(state.certKidName || '乐乐')}&movie=${encodeURIComponent(state.certMovieName || '草莓小熊找星星')}`;
  }

  function kIcon(name, size) {
    return (window.KawaiiIcons && window.KawaiiIcons.render(name, size)) || '';
  }

  function imgReplaceBtnHtml(imgPath, label) {
    return `<button type="button" class="img-replace-btn" data-img-path="${escHtml(imgPath)}" data-img-label="${escHtml(label)}" onclick="event.stopPropagation(); window.CoursewareEditor && window.CoursewareEditor.openImageModal('${escHtml(imgPath)}', '${escHtml(label)}')">${kIcon('photo', 'k-xs')} 换图</button>`;
  }

  function audioReplaceBtnHtml(audioPath, label, fallbackTextPath) {
    return `<button type="button" class="audio-replace-btn" onclick="event.stopPropagation(); window.CoursewareEditor && window.CoursewareEditor.openAudioModal('${escHtml(audioPath)}', '${escHtml(label)}', '${escHtml(fallbackTextPath || '')}')">${kIcon('mic', 'k-xs')}<span>换语音</span></button>`;
  }

  function getStageVisualMode(stepNum, sIdx) {
    if (state.stageVisualMode[stepNum]) return state.stageVisualMode[stepNum];
    const st = data.stages[sIdx];
    const defSt = DEFAULT_SNAPSHOT.stages[sIdx];
    if (st && defSt && st.image !== defSt.image) return 'image';
    return 'anim';
  }

  // ==================== FLIPBOOK SVGs ====================
  const FLIP_F1 = `<svg viewBox="0 0 140 130" width="110" height="102">
    <circle cx="46" cy="40" r="14" fill="#D49A64"/><circle cx="94" cy="40" r="14" fill="#D49A64"/>
    <ellipse cx="70" cy="64" rx="34" ry="29" fill="#DBA16B"/>
    <path d="M38 52 C42 22 98 22 102 52 Q70 42 38 52 Z" fill="#EC5363"/>
    <circle cx="57" cy="62" r="4.5" fill="#2E1B12"/><circle cx="83" cy="62" r="4.5" fill="#2E1B12"/>
    <ellipse cx="70" cy="72" rx="14" ry="10" fill="#FFF3E0"/>
    <path d="M62 74 Q70 81 78 74" fill="none" stroke="#4E2D1B" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="70" cy="108" rx="30" ry="20" fill="#C98D56"/>
    <ellipse cx="36" cy="106" rx="11" ry="8" fill="#C98D56"/><ellipse cx="104" cy="106" rx="11" ry="8" fill="#C98D56"/>
  </svg>`;
  const FLIP_F2 = `<svg viewBox="0 0 140 130" width="110" height="102">
    <circle cx="46" cy="24" r="14" fill="#D49A64"/><circle cx="94" cy="24" r="14" fill="#D49A64"/>
    <ellipse cx="70" cy="48" rx="34" ry="29" fill="#DBA16B"/>
    <path d="M38 36 C42 6 98 6 102 36 Q70 26 38 36 Z" fill="#EC5363"/>
    <path d="M52 46 Q57 40 62 46" fill="none" stroke="#2E1B12" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M78 46 Q83 40 88 46" fill="none" stroke="#2E1B12" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="70" cy="56" rx="14" ry="10" fill="#FFF3E0"/>
    <path d="M60 56 Q70 67 80 56" fill="#D94A64" stroke="#4E2D1B" stroke-width="2.5"/>
    <ellipse cx="70" cy="92" rx="28" ry="20" fill="#C98D56"/>
    <ellipse cx="34" cy="76" rx="10" ry="16" fill="#C98D56" transform="rotate(-35 34 76)"/>
    <ellipse cx="106" cy="76" rx="10" ry="16" fill="#C98D56" transform="rotate(35 106 76)"/>
    <text x="115" y="34" font-size="20">✨</text>
  </svg>`;

  function renderFlipTick() {
    state.flipIdx = 1 - state.flipIdx;
    const stageEl = document.getElementById('flip-stage-svg');
    const f1 = document.getElementById('mini-f1');
    const f2 = document.getElementById('mini-f2');
    if (stageEl) stageEl.innerHTML = state.flipIdx === 0 ? FLIP_F1 : FLIP_F2;
    if (f1) f1.classList.toggle('lit', state.flipIdx === 0);
    if (f2) f2.classList.toggle('lit', state.flipIdx === 1);
  }

  function setFlipSpeed(ms, fromClick) {
    state.flipSpeedMs = ms;
    clearInterval(state.flipTimer);
    const btnSlow = document.getElementById('btn-flip-slow');
    const btnFast = document.getElementById('btn-flip-fast');
    const btnStop = document.getElementById('btn-flip-stop');
    [btnSlow, btnFast, btnStop].forEach(b => b && b.classList.remove('active'));
    if (ms === 650 && btnSlow) btnSlow.classList.add('active');
    else if (ms === 190 && btnFast) btnFast.classList.add('active');
    else if (ms === 0 && btnStop) btnStop.classList.add('active');

    const status = document.getElementById('flip-status');
    if (ms === 0) {
      if (status) status.textContent = '⏹️ 停下来啦！你看，它本来只是一张静止的画哦！';
      return;
    }
    renderFlipTick();
    state.flipTimer = setInterval(renderFlipTick, ms);
    if (status) {
      status.textContent = ms < 300
        ? '🚀 哇塞！翻得飞快时，2 张静止的画真的变成蹦蹦跳跳的动画片啦！'
        : '🐢 慢慢翻的时候，能清楚看到其实是 2 张静止画在轮流出现！';
    }
    if (fromClick) playFx('pop');
  }

  // ==================== RENDERING ENGINE ====================
  function renderNavbar() {
    document.title = data.meta.pageTitle || '魔法小导演';
    const urlParams = new URLSearchParams(window.location.search);
    const forceEditParam = urlParams.get('edit') === '1';
    const isEditActive = document.body.classList.contains('edit-mode-active');
    const showEditButton = !data.meta.hideEditorForVisitors || forceEditParam || isEditActive;

    const navIconFallback = { home: 'home', warmup: 'rainbow', journey: 'map', anim: 'film', styles: 'dress', lego: 'lego', print: 'print', report: 'slides' };
    const visibleNavs = (data.nav || []).filter(n => n.visible !== false);
    const navItemsHtml = visibleNavs.map(item => {
      const iKey = item.iconKey || navIconFallback[item.id] || 'sparkle';
      const icHtml = kIcon(iKey, 'k-sm');
      const cleanLabel = stripLeadingEmoji(item.label || '');
      if (item.action === 'link') {
        const href = item.target.includes('print.html') ? getPrintUrl() : item.target;
        return `<a class="nav-link-item" href="${escHtml(href)}" target="_blank">${icHtml}<span>${escHtml(cleanLabel)}</span></a>`;
      }
      if (item.action === 'view') {
        const activeCls = state.activeView === item.target ? ' active' : '';
        return `<button type="button" class="nav-link-item${activeCls}" onclick="window.CoursewareApp.goView('${escHtml(item.target)}')">${icHtml}<span>${escHtml(cleanLabel)}</span></button>`;
      }
      if (item.action === 'step') {
        const activeCls = state.activeView === 'stage' && state.activeStep === Number(item.target) ? ' active' : '';
        return `<button type="button" class="nav-link-item${activeCls}" onclick="window.CoursewareApp.goStep(${Number(item.target)}, true)">${icHtml}<span>${escHtml(cleanLabel)}</span></button>`;
      }
      return `<button type="button" class="nav-link-item" onclick="window.CoursewareApp.scrollToTarget('${escHtml(item.target)}')">${icHtml}<span>${escHtml(cleanLabel)}</span></button>`;
    }).join('');

    const starCount = state.completedStages.size;
    let starIconsHtml = '';
    for (let i = 0; i < 6; i++) {
      starIconsHtml += kIcon(i < starCount ? 'star' : 'starEmpty', 'k-xs');
    }

    const navbarEl = document.getElementById('site-navbar');
    navbarEl.innerHTML = `
      <div class="navbar-inner">
        <a href="#top" class="brand" onclick="window.CoursewareApp.goView('home'); return false;">
          <span class="brand-badge">${kIcon('clapper', 'k-md')}</span>
          <span class="brand-text">
            <span class="brand-name" data-edit-path="meta.brandName">${escHtml(data.meta.brandName)}</span>
            <span class="brand-sub" data-edit-path="meta.brandSub">${escHtml(data.meta.brandSub)}</span>
          </span>
        </a>
        <nav class="nav-links" aria-label="主导航">${navItemsHtml}</nav>
        <div class="navbar-actions">
          <div class="star-counter" title="集齐6颗魔法星成为小小AI动画大导演！">
            <span class="star-dots-wrap star-dots-hide-sm" id="header-stars">${starIconsHtml}</span>
            <span id="star-count-text">${starCount}/6</span>
          </div>
          <button type="button" class="toggle-btn ${state.globalParentOpen ? 'active' : ''}" id="parent-global-toggle" onclick="window.CoursewareApp.toggleAllParentTips()" title="切换家长辅导锦囊">
            ${kIcon('parent', 'k-sm')}<span class="toggle-label">家长锦囊${state.globalParentOpen ? '：开' : '：关'}</span>
          </button>
          ${showEditButton ? `
            <button type="button" class="btn-editor-launch ${isEditActive ? 'editing' : ''}" id="btn-toggle-editor" onclick="window.CoursewareEditor && window.CoursewareEditor.toggleEditMode()">
              ${kIcon(isEditActive ? 'check' : 'edit', 'k-sm')}<span>${isEditActive ? '退出编辑' : '编辑内容'}</span>
            </button>` : ''}
          <button type="button" class="mobile-menu-btn" onclick="window.CoursewareApp.toggleMobileMenu()">☰</button>
        </div>
      </div>
      <div class="mobile-nav-drawer" id="mobile-nav-drawer">
        <div class="mobile-nav-grid">${navItemsHtml}</div>
      </div>
    `;
  }

  function renderParentCoachHtml(stage, stageIdx) {
    const isEditActive = document.body.classList.contains('edit-mode-active');
    const isOpen = state.globalParentOpen || isEditActive;
    const tipsHtml = (stage.parentTips || []).map((tip, tIdx) => `
      <div class="parent-tip-box ${tip.rescue ? 'rescue' : ''}">
        <h5 data-edit-path="stages.${stageIdx}.parentTips.${tIdx}.title">${escHtml(tip.title)}</h5>
        <p data-edit-path="stages.${stageIdx}.parentTips.${tIdx}.body">${escHtml(tip.body)}</p>
      </div>
    `).join('');
    return `
      <div class="parent-coach ${isOpen ? 'open' : ''}">
        <div class="parent-coach-header" onclick="window.CoursewareApp.toggleParentCoach(this)">
          <span style="display:inline-flex;align-items:center;gap:8px;">${kIcon('parent', 'k-sm')}<span data-edit-path="stages.${stageIdx}.parentTitle">${escHtml(stripLeadingEmoji(stage.parentTitle))}</span></span>
          <span class="coach-arrow">${isOpen ? '收起 ▲' : '展开 ▾'}</span>
        </div>
        <div class="parent-coach-body">
          <div class="parent-tips-grid">${tipsHtml}</div>
        </div>
      </div>
    `;
  }

  function buildLegoOutputText() {
    const shotItem = (data.lego.shot && data.lego.shot[state.legoSelected.shot]) || { val: '近景特写' };
    const whoItem = (data.lego.who && data.lego.who[state.legoSelected.who]) || { val: '' };
    const whereItem = (data.lego.where && data.lego.where[state.legoSelected.where]) || { val: '' };
    const whatItem = (data.lego.what && data.lego.what[state.legoSelected.what]) || { val: '' };
    const styleObj = data.styles[getActiveStyleIndex()] || data.styles[0];

    const who = (state.customBrainstorm.who || '').trim() || whoItem.val;
    const where = (state.customBrainstorm.where || '').trim() || whereItem.val;
    const what = (state.customBrainstorm.what || '').trim() || whatItem.val;
    return `${shotItem.val}，${who}，${where}，${what}。${styleObj ? styleObj.prompt : ''}。`;
  }

  function renderHomeView() {
    return `
      <section class="storybook-cover">
        <div class="cover-visual">
          <img src="${escHtml(data.hero.coverImage)}" alt="课程封面插画" />
          ${imgReplaceBtnHtml('hero.coverImage', '首页封面大图')}
          <div class="hero-ribbon" data-edit-path="hero.ribbon">${escHtml(data.hero.ribbon)}</div>
        </div>
        <div class="cover-copy">
          <h1 class="hero-title">
            <span data-edit-path="hero.titlePrefix">${escHtml(data.hero.titlePrefix)}</span><span class="hl" data-edit-path="hero.titleHighlight">${escHtml(data.hero.titleHighlight)}</span><span data-edit-path="hero.titleSuffix">${escHtml(data.hero.titleSuffix)}</span>
          </h1>
          <p class="hero-subtitle" data-edit-path="hero.subtitle">${escHtml(data.hero.subtitle)}</p>
          <div class="hero-actions">
            <button type="button" class="btn-candy btn-coral" onclick="window.CoursewareApp.goView('stage', 1)">
              ${kIcon('rocket', 'k-md')}<span>${escHtml(stripLeadingEmoji(data.hero.ctaPrimary))}</span>
            </button>
            <button type="button" class="btn-candy btn-sun" onclick="window.CoursewareApp.speakByPath('hero.welcomeSpeech', this, 'hero.welcomeAudio')">
              ${kIcon('speaker', 'k-md')}<span>${escHtml(stripLeadingEmoji(data.hero.ctaSpeak))}</span>
            </button>
            ${audioReplaceBtnHtml('hero.welcomeAudio', '封面欢迎语音', 'hero.welcomeSpeech')}
          </div>
          <div class="cover-secondary-row">
            <button type="button" class="btn-soft-link" onclick="window.CoursewareApp.goView('warmup')">
              ${kIcon('rainbow', 'k-sm')}<span>先玩 30 秒课前热身 →</span>
            </button>
          </div>
        </div>
      </section>
      <div class="cover-highlights">
        <div class="highlight-pill">${kIcon('speaker', 'k-sm')}<span>免识字 · 全程语音</span></div>
        <div class="highlight-pill">${kIcon('book', 'k-sm')}<span>一页一玩 · 不累眼</span></div>
        <div class="highlight-pill">${kIcon('parent', 'k-sm')}<span>家长 30 秒速懂</span></div>
      </div>
    `;
  }

  function renderWarmupView() {
    const mascotsHtml = (data.warmup.mascots || []).map((m, idx) => `
      <div class="mascot-card ${escHtml(m.theme || 'blue')}">
        <div class="mascot-avatar">
          <img src="${escHtml(m.avatar)}" alt="${escHtml(m.name)}" />
          ${imgReplaceBtnHtml(`warmup.mascots.${idx}.avatar`, `主角头像：${m.name}`)}
        </div>
        <h3 data-edit-path="warmup.mascots.${idx}.name">${escHtml(m.name)}</h3>
        <span class="mascot-role" data-edit-path="warmup.mascots.${idx}.role">${escHtml(m.role)}</span>
        <p class="mascot-bio" data-edit-path="warmup.mascots.${idx}.bio">${escHtml(m.bio)}</p>
        <div class="mascot-speak-row">
          <button type="button" class="btn-mini-speak mascot-speak-btn" onclick="window.CoursewareApp.speakMascot(${idx}, this)">
            ${kIcon('speaker', 'k-xs')}<span>听我打招呼</span>
          </button>
          ${audioReplaceBtnHtml(`warmup.mascots.${idx}.audio`, `小伙伴打招呼：${m.name}`, `warmup.mascots.${idx}.bio`)}
        </div>
      </div>
    `).join('');

    let tabBodyHtml = '';
    if (state.activeWarmupTab === 'mascots') {
      tabBodyHtml = `<div class="mascot-grid">${mascotsHtml}</div>`;
    } else if (state.activeWarmupTab === 'flipbook') {
      tabBodyHtml = `
        <div class="flipbook-box">
          <div class="subtab-head-row">
            <h3 style="display:flex;align-items:center;gap:8px;">${kIcon('clapper', 'k-md')}<span data-edit-path="warmup.flipbook.title">${escHtml(stripLeadingEmoji(data.warmup.flipbook.title))}</span></h3>
            <span class="parent-hint-pill" style="display:inline-flex;align-items:center;gap:5px;">${kIcon('bulb', 'k-xs')}<span data-edit-path="warmup.flipbook.tag">${escHtml(stripLeadingEmoji(data.warmup.flipbook.tag))}</span></span>
          </div>
          <p class="subtab-desc" data-edit-path="warmup.flipbook.desc">${escHtml(data.warmup.flipbook.desc)}</p>
          <div class="flipbook-grid">
            <div class="flip-frames-pair">
              <div class="mini-frame-card lit" id="mini-f1">${FLIP_F1}<div data-edit-path="warmup.flipbook.frame1Label">${escHtml(data.warmup.flipbook.frame1Label)}</div></div>
              <div class="mini-frame-card" id="mini-f2">${FLIP_F2}<div data-edit-path="warmup.flipbook.frame2Label">${escHtml(data.warmup.flipbook.frame2Label)}</div></div>
            </div>
            <div class="flip-screen">
              <div id="flip-stage-svg" style="height:118px;display:flex;align-items:center;justify-content:center;">${FLIP_F1}</div>
              <div id="flip-status" style="font-size:14.5px;font-weight:800;color:#215B96;margin-top:4px;">点下面的按钮，看看 2 张静止画怎么变动画！</div>
              <div class="flip-controls">
                <button type="button" class="pill-choice" id="btn-flip-slow" onclick="window.CoursewareApp.setFlipSpeed(650, true)">🐢 慢慢翻（是2张画）</button>
                <button type="button" class="pill-choice active" id="btn-flip-fast" onclick="window.CoursewareApp.setFlipSpeed(190, true)">🚀 哗啦啦快翻（动起来啦！）</button>
                <button type="button" class="pill-choice" id="btn-flip-stop" onclick="window.CoursewareApp.setFlipSpeed(0, true)">⏹️ 停下来</button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      tabBodyHtml = `
        <div class="icebreaker-box">
          <div class="subtab-head-row">
            <h3 style="display:flex;align-items:center;gap:8px;">${kIcon('sparkle', 'k-md')}<span data-edit-path="warmup.icebreaker.title">${escHtml(stripLeadingEmoji(data.warmup.icebreaker.title))}</span></h3>
            <span class="parent-hint-pill" style="display:inline-flex;align-items:center;gap:5px;">${kIcon('bulb', 'k-xs')}<span data-edit-path="warmup.icebreaker.tag">${escHtml(stripLeadingEmoji(data.warmup.icebreaker.tag))}</span></span>
          </div>
          <p class="subtab-desc" data-edit-path="warmup.icebreaker.desc">${escHtml(data.warmup.icebreaker.desc)}</p>
          <div class="icebreaker-grid">
            <div class="compare-panel ${state.icebreakerMode === 'silly' ? 'active-silly' : ''}" id="panel-silly" onclick="window.CoursewareApp.selectIcebreaker('silly')">
              <div style="font-weight:900;font-size:17px;color:#2A7BB5;" data-edit-path="warmup.icebreaker.sillyTitle">${escHtml(data.warmup.icebreaker.sillyTitle)}</div>
              <div style="background:#EFF7FF;padding:8px 12px;border-radius:10px;margin-top:8px;font-weight:800;" data-edit-path="warmup.icebreaker.sillyQuote">${escHtml(data.warmup.icebreaker.sillyQuote)}</div>
              <div class="compare-visual">
                <svg viewBox="0 0 220 150" width="210" height="145" aria-label="简单糊涂小熊简笔画">
                  <circle cx="76" cy="42" r="16" fill="none" stroke="#8C7B75" stroke-width="5"/>
                  <circle cx="144" cy="42" r="16" fill="none" stroke="#8C7B75" stroke-width="5"/>
                  <circle cx="110" cy="82" r="45" fill="#FFFDF9" stroke="#8C7B75" stroke-width="5"/>
                  <circle cx="94" cy="74" r="4" fill="#8C7B75"/><circle cx="126" cy="74" r="4" fill="#8C7B75"/>
                  <ellipse cx="110" cy="89" rx="7" ry="5" fill="#8C7B75"/>
                  <path d="M98 102 Q110 96 122 102" fill="none" stroke="#8C7B75" stroke-width="4" stroke-linecap="round"/>
                  <text x="110" y="143" text-anchor="middle" font-size="13" fill="#8C7B75" font-weight="bold">光秃秃，没穿衣服也没微笑…</text>
                </svg>
              </div>
              <p style="font-size:14px;color:var(--ink-muted);" data-edit-path="warmup.icebreaker.sillyCaption">${escHtml(data.warmup.icebreaker.sillyCaption)}</p>
            </div>

            <div class="compare-panel ${state.icebreakerMode === 'good' ? 'active-good' : ''}" id="panel-good" onclick="window.CoursewareApp.selectIcebreaker('good')">
              <div style="font-weight:900;font-size:17px;color:#D63B57;" data-edit-path="warmup.icebreaker.goodTitle">${escHtml(data.warmup.icebreaker.goodTitle)}</div>
              <div style="background:#FFF0F3;padding:8px 12px;border-radius:10px;margin-top:8px;font-weight:800;" data-edit-path="warmup.icebreaker.goodQuote">${escHtml(data.warmup.icebreaker.goodQuote)}</div>
              <div class="compare-visual">
                <img src="${escHtml(data.warmup.icebreaker.goodImage)}" alt="魔法咒语示范小熊" />
                ${imgReplaceBtnHtml('warmup.icebreaker.goodImage', '破冰对比图：魔法咒语效果')}
              </div>
              <p style="font-size:14px;color:#B32D48;font-weight:700;" data-edit-path="warmup.icebreaker.goodCaption">${escHtml(data.warmup.icebreaker.goodCaption)}</p>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <section class="storybook-card" id="warmup">
        <div class="storybook-card-head">
          <div class="storybook-title-row">
            <span class="step-medallion m2" style="margin:0;width:48px;height:48px;">${kIcon('rainbow', 'k-md')}</span>
            <div>
              <span class="stage-badge">课前热身 · 一次玩 1 个小玩具</span>
              <h2 class="stage-title" data-edit-path="warmup.heading">${escHtml(stripLeadingEmoji(data.warmup.heading))}</h2>
            </div>
          </div>
          <div class="voice-actions-inline">
            <button type="button" class="btn-speak-hero" onclick="window.CoursewareApp.speakByPath('warmup.speech', this, 'warmup.audio')">
              ${kIcon('speaker', 'k-sm')}<span>点点读给你听</span>
            </button>
            ${audioReplaceBtnHtml('warmup.audio', '课前热身总语音', 'warmup.speech')}
          </div>
        </div>

        <div class="subtab-bar" role="tablist">
          <button type="button" class="subtab-btn ${state.activeWarmupTab === 'mascots' ? 'active' : ''}" onclick="window.CoursewareApp.setWarmupTab('mascots')">
            ${kIcon('star', 'k-sm')}<span>认识 3 位小伙伴</span>
          </button>
          <button type="button" class="subtab-btn ${state.activeWarmupTab === 'flipbook' ? 'active' : ''}" onclick="window.CoursewareApp.setWarmupTab('flipbook')">
            ${kIcon('clapper', 'k-sm')}<span>手翻书小魔术</span>
          </button>
          <button type="button" class="subtab-btn ${state.activeWarmupTab === 'icebreaker' ? 'active' : ''}" onclick="window.CoursewareApp.setWarmupTab('icebreaker')">
            ${kIcon('sparkle', 'k-sm')}<span>魔法咒语对比</span>
          </button>
        </div>

        <div class="storybook-tab-body">${tabBodyHtml}</div>

        <div class="storybook-pager">
          <button type="button" class="btn-nav-step" onclick="window.CoursewareApp.goView('home')">← 回到封面</button>
          <span class="pager-hint">课前热身 · 选个玩具玩一玩</span>
          <button type="button" class="btn-nav-step primary" onclick="window.CoursewareApp.goView('stage', 1)">开始第 1 关 →</button>
        </div>
      </section>
    `;
  }

  function renderStageView(storyIdx, story, styleIdx, styleObj) {
    const isEditActive = document.body.classList.contains('edit-mode-active');
    const stageIconKeys = ['gift', 'dress', 'brush', 'wand', 'music', 'popcorn'];

    const stepperHtml = data.stages.map((st, idx) => {
      const iKey = st.iconKey || stageIconKeys[idx] || 'sparkle';
      const activeCls = state.activeStep === st.num ? 'active' : '';
      const doneCls = state.completedStages.has(st.num) ? 'completed' : '';
      return `
        <button type="button" class="stepper-pill ${activeCls} ${doneCls}" data-step="${st.num}" onclick="window.CoursewareApp.goStep(${st.num}, true)">
          <span class="stepper-badge">${st.num}</span>
          ${kIcon(iKey, 'k-sm')}
          <span class="stepper-name" data-edit-path="stages.${idx}.tabName">${escHtml(st.tabName)}</span>
          <span class="stepper-star">${kIcon('star', 'k-xs')}</span>
        </button>
      `;
    }).join('');

    const sIdx = Math.max(0, Math.min(state.activeStep - 1, data.stages.length - 1));
    const st = data.stages[sIdx];
    const done = state.completedStages.has(st.num);
    let stageUniqueHtml = '';

    if (st.num === 1) {
      const storyBtns = data.stories.map(item => `
        <button type="button" class="pill-choice ${item.key === story.key ? 'active' : ''}" onclick="window.CoursewareApp.selectStory('${escHtml(item.key)}', true)">
          ${escHtml(item.tabLabel || (item.emoji + ' ' + item.title))}
        </button>
      `).join('');
      stageUniqueHtml = `
        <div class="story-switcher">${storyBtns}</div>
        <div class="bento-grid">
          <div class="bento-box b1"><h4>🟡 第 1 格：谁在哪里</h4><p data-edit-path="stories.${storyIdx}.b1">${escHtml(story.b1)}</p></div>
          <div class="bento-box b2"><h4>🔵 第 2 格：好玩冒险</h4><p data-edit-path="stories.${storyIdx}.b2">${escHtml(story.b2)}</p></div>
          <div class="bento-box b3"><h4>🩷 第 3 格：开心结局</h4><p data-edit-path="stories.${storyIdx}.b3">${escHtml(story.b3)}</p></div>
        </div>
        <div class="prompt-magic-card">
          <div class="prompt-magic-header">
            <h4>${kIcon('wand', 'k-sm')}<span>第 1 关魔法咒语</span><span class="parent-hint-pill">发给豆包 / Kimi / 通义千问帮孩子编童谣故事</span></h4>
            <button type="button" class="btn-copy" onclick="window.CoursewareApp.copyById('prompt-stage-1')">${kIcon('copy', 'k-xs')}<span>一键复制咒语</span></button>
          </div>
          <div class="prompt-text-box" id="prompt-stage-1" data-edit-path="stories.${storyIdx}.prompt1">${escHtml(story.prompt1)}</div>
        </div>
      `;
    } else if (st.num === 2) {
      const styleCardsHtml = data.styles.map((stl, stIdx) => `
        <div class="style-card ${stl.key === styleObj.key ? 'selected' : ''}" onclick="window.CoursewareApp.selectArtStyle('${escHtml(stl.key)}', true)">
          <div class="style-card-img-wrap">
            <img src="${escHtml(stl.image)}" alt="${escHtml(stl.name)}" />
            ${imgReplaceBtnHtml(`styles.${stIdx}.image`, `画风示范图：${stl.name}`)}
          </div>
          <div class="style-card-body">
            <h4 data-edit-path="styles.${stIdx}.name" onclick="if(document.body.classList.contains('edit-mode-active')) event.stopPropagation();">${escHtml(stl.name)}</h4>
            <p data-edit-path="styles.${stIdx}.desc" onclick="if(document.body.classList.contains('edit-mode-active')) event.stopPropagation();">${escHtml(stl.desc)}</p>
          </div>
        </div>
      `).join('');
      const idChipsHtml = (story.idChips || []).map((c, cIdx) => `
        <span class="id-chip" data-edit-path="stories.${storyIdx}.idChips.${cIdx}">${escHtml(c)}</span>
      `).join('');
      stageUniqueHtml = `
        <div class="style-grid" id="style-gallery">${styleCardsHtml}</div>
        <div class="id-card-banner">
          <h4>🪪 《${escHtml(story.title)}》主角“3 记号身份证”（防止点点把主角画变脸！）</h4>
          <div class="id-chips">${idChipsHtml}</div>
        </div>
        <div class="prompt-magic-card">
          <div class="prompt-magic-header">
            <h4>${kIcon('brush', 'k-sm')}<span>第 2 关画画咒语：拍一张“主角变身照”</span><span class="parent-hint-pill">直接粘贴到即梦 / 豆包生图</span></h4>
            <button type="button" class="btn-copy" onclick="window.CoursewareApp.copyById('prompt-stage-2')">${kIcon('copy', 'k-xs')}<span>一键复制咒语</span></button>
          </div>
          <div class="prompt-text-box" id="prompt-stage-2"><span data-edit-path="stories.${storyIdx}.portraitBase">${escHtml(story.portraitBase)}</span>，<span data-edit-path="styles.${styleIdx}.prompt">${escHtml(styleObj.prompt)}</span>。</div>
        </div>
      `;
    } else if (st.num === 3) {
      const mkChips = (part, cls) => (data.lego[part] || []).map((item, idx) => `
        <button type="button" class="lego-chip ${cls} ${state.legoSelected[part] === idx ? 'selected' : ''}" onclick="window.CoursewareApp.pickLego('${part}', ${idx})">${escHtml(item.label)}</button>
      `).join('');
      const styleChips = data.styles.map(stl => `
        <button type="button" class="lego-chip c-purple ${stl.key === styleObj.key ? 'selected' : ''}" onclick="window.CoursewareApp.selectArtStyle('${escHtml(stl.key)}', true)">${escHtml(stl.name)}</button>
      `).join('');
      const shotCards = (story.shots || []).map((sh, shIdx) => `
        <div class="shot-card">
          <div>
            <h5 data-edit-path="stories.${storyIdx}.shots.${shIdx}.t">${escHtml(sh.t)}</h5>
            <p id="shot-${shIdx + 1}-txt"><span data-edit-path="stories.${storyIdx}.shots.${shIdx}.p">${escHtml(sh.p)}</span>。<span data-edit-path="styles.${styleIdx}.prompt">${escHtml(styleObj.prompt)}</span>。</p>
          </div>
          <button type="button" class="btn-copy" onclick="window.CoursewareApp.copyById('shot-${shIdx + 1}-txt')">${kIcon('copy', 'k-xs')}<span>复制画卡 ${shIdx + 1}</span></button>
        </div>
      `).join('');

      const hasCustomText = Boolean((state.customBrainstorm.who || state.customBrainstorm.where || state.customBrainstorm.what).trim());
      const showCustomBox = state.customBrainstormOpen || hasCustomText || isEditActive;

      let stage3SubHtml = '';
      if (state.activeStage3Tab === 'cards') {
        stage3SubHtml = `
          <div class="shot-cards-grid">${shotCards}</div>
        `;
      } else if (state.activeStage3Tab === 'lego') {
        stage3SubHtml = `
          <div class="lego-builder">
            <div class="lego-row"><div class="lego-label" style="display:flex;align-items:center;gap:6px;">${kIcon('telescope', 'k-sm')}<span>积木 0：魔法望远镜（画面远近）</span></div><div class="lego-options">${mkChips('shot', '')}</div></div>
            <div class="lego-row"><div class="lego-label">积木 1：主角是谁（带身份证记号）</div><div class="lego-options">${mkChips('who', 'c-pink')}</div></div>
            <div class="lego-row"><div class="lego-label">积木 2：在什么漂亮地方</div><div class="lego-options">${mkChips('where', 'c-sun')}</div></div>
            <div class="lego-row"><div class="lego-label">积木 3：正在做什么开心动作</div><div class="lego-options">${mkChips('what', 'c-mint')}</div></div>
            <div class="lego-row"><div class="lego-label">积木 4：穿什么画风魔法外套</div><div class="lego-options">${styleChips}</div></div>

            <div class="custom-toggle-bar">
              <button type="button" class="btn-soft-link" onclick="window.CoursewareApp.toggleCustomBrainstorm()">
                ${kIcon('edit', 'k-xs')}<span>${showCustomBox ? '收起自由脑洞输入框 ▲' : '+ 换成宝贝自己的脑洞 ▾'}</span>
              </button>
            </div>

            ${showCustomBox ? `
              <div class="custom-idea-box">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                  <strong style="display:inline-flex;align-items:center;gap:6px;">${kIcon('edit', 'k-sm')}<span>家长帮打字（留空则用上面选好的积木）</span></strong>
                  <button type="button" class="pill-choice" style="padding:4px 12px;font-size:13px;display:inline-flex;align-items:center;gap:5px;" onclick="window.CoursewareApp.clearCustomBrainstorm()">${kIcon('refresh', 'k-xs')}<span>清空自由词</span></button>
                </div>
                <div class="custom-idea-inputs">
                  <input type="text" id="custom-who" value="${escHtml(state.customBrainstorm.who)}" placeholder="自定义主角（如：穿红披风的小狗）" oninput="window.CoursewareApp.updateCustomBrainstorm('who', this.value)" />
                  <input type="text" id="custom-where" value="${escHtml(state.customBrainstorm.where)}" placeholder="自定义地点（如：在草莓云朵上）" oninput="window.CoursewareApp.updateCustomBrainstorm('where', this.value)" />
                  <input type="text" id="custom-what" value="${escHtml(state.customBrainstorm.what)}" placeholder="自定义动作（如：开心地跳舞）" oninput="window.CoursewareApp.updateCustomBrainstorm('what', this.value)" />
                </div>
              </div>
            ` : ''}

            <div class="prompt-magic-card" style="margin-bottom:0;">
              <div class="prompt-magic-header">
                <h4>${kIcon('sparkle', 'k-sm')}<span>拼好的神奇画画咒语</span><span class="parent-hint-pill">粘贴到即梦/豆包生图并点选横屏</span></h4>
                <button type="button" class="btn-copy" onclick="window.CoursewareApp.copyById('lego-output')">${kIcon('copy', 'k-xs')}<span>一键复制咒语</span></button>
              </div>
              <div class="prompt-text-box" id="lego-output">${escHtml(buildLegoOutputText())}</div>
            </div>
          </div>
        `;
      } else {
        stage3SubHtml = `
          <div class="doodle-magic-box">
            <div class="prompt-magic-header" style="margin-bottom:8px;">
              <h4 style="color:#B82648;">${kIcon('brush', 'k-sm')}<span data-edit-path="stages.2.doodleTitle">${escHtml(stripLeadingEmoji(st.doodleTitle))}</span></h4>
              <button type="button" class="btn-copy" style="background:var(--coral);box-shadow:0 3px 0 var(--coral-dark);" onclick="window.CoursewareApp.copyById('doodle-prompt-box')">${kIcon('copy', 'k-xs')}<span>复制涂鸦变立体咒语</span></button>
            </div>
            <p style="font-size:15px;color:#5D444A;margin-bottom:10px;" data-edit-path="stages.2.doodleDesc">${escHtml(st.doodleDesc)}</p>
            <div class="prompt-text-box" id="doodle-prompt-box" data-edit-path="styles.${styleIdx}.doodlePrompt" style="border-color:#FFC4D2;">${escHtml(styleObj.doodlePrompt)}</div>
          </div>
        `;
      }

      stageUniqueHtml = `
        <div class="subtab-bar" role="tablist">
          <button type="button" class="subtab-btn ${state.activeStage3Tab === 'cards' ? 'active' : ''}" onclick="window.CoursewareApp.setStage3Tab('cards')">
            ${kIcon('photo', 'k-sm')}<span>直接抄作业（3张画卡）</span>
          </button>
          <button type="button" class="subtab-btn ${state.activeStage3Tab === 'lego' ? 'active' : ''}" onclick="window.CoursewareApp.setStage3Tab('lego')">
            ${kIcon('lego', 'k-sm')}<span>魔法积木拼咒语</span>
          </button>
          <button type="button" class="subtab-btn ${state.activeStage3Tab === 'doodle' ? 'active' : ''}" onclick="window.CoursewareApp.setStage3Tab('doodle')">
            ${kIcon('brush', 'k-sm')}<span>纸上涂鸦变 3D</span>
          </button>
        </div>
        <div class="storybook-tab-body">${stage3SubHtml}</div>
      `;
    } else if (st.num === 4) {
      const motions = story.motions || [];
      const safeIdx = Math.min(state.activeMotionIdx, Math.max(0, motions.length - 1));
      const activeMotion = motions[safeIdx] || { cls: 'anim-tilt', p: '' };
      const motionBtns = motions.map((m, idx) => `
        <button type="button" class="lego-chip c-mint ${idx === safeIdx ? 'selected' : ''}" onclick="window.CoursewareApp.selectMotion(${idx})">${escHtml(m.label)}</button>
      `).join('');
      stageUniqueHtml = `
        <div class="action-playground">
          <div class="motion-stage">
            <img id="motion-bear-img" src="${escHtml(styleObj.image)}" class="${escHtml(activeMotion.cls || 'anim-tilt')}" alt="动起来的小主角预览" />
          </div>
          <div>
            <h3 style="margin-bottom:8px;display:flex;align-items:center;gap:7px;">${kIcon('wand', 'k-sm')}<span>点一点看小主角表演，再一键复制动动咒语！</span></h3>
            <div class="lego-options" style="margin-bottom:14px;">${motionBtns}</div>
            <div class="prompt-magic-card" style="margin:0;">
              <div class="prompt-magic-header">
                <h4>${kIcon('sparkle', 'k-sm')}<span>《${escHtml(story.title)}》动动魔法咒语</span><span class="parent-hint-pill">上传画卡到即梦 / 可灵视频生成后粘贴</span></h4>
                <button type="button" class="btn-copy" onclick="window.CoursewareApp.copyById('motion-prompt-box')">${kIcon('copy', 'k-xs')}<span>一键复制动作咒语</span></button>
              </div>
              <div class="prompt-text-box" id="motion-prompt-box" data-edit-path="stories.${storyIdx}.motions.${safeIdx}.p">${escHtml(activeMotion.p)}</div>
            </div>
          </div>
        </div>
      `;
    } else if (st.num === 5) {
      const sndIconFallback = { magic: 'wand', pop: 'bubble', xylophone: 'xylophone', cheer: 'party' };
      const soundsHtml = (st.sounds || []).map((snd, idx) => `
        <button type="button" class="sound-candy-btn" onclick="window.CoursewareApp.playFx('${escHtml(snd.key)}')">
          <span class="sound-medallion">${kIcon(snd.iconKey || sndIconFallback[snd.key] || 'music', 'k-lg')}</span>
          <strong data-edit-path="stages.4.sounds.${idx}.title" onclick="if(document.body.classList.contains('edit-mode-active')) event.stopPropagation();">${escHtml(snd.title)}</strong>
          <span data-edit-path="stages.4.sounds.${idx}.sub" onclick="if(document.body.classList.contains('edit-mode-active')) event.stopPropagation();">${escHtml(snd.sub)}</span>
        </button>
      `).join('');
      const voicesHtml = (story.voices || []).map((v, idx) => `
        <div class="voice-card">
          <div class="voice-card-head">
            <span style="font-weight:900;color:${idx === 0 ? '#D63B57' : idx === 1 ? '#217BB8' : '#1D8E7E'};" data-edit-path="stories.${storyIdx}.voices.${idx}.role">${escHtml(v.role)}</span>
            <span style="display:inline-flex;align-items:center;gap:4px;">
              <button type="button" class="btn-mini-speak" onclick="window.CoursewareApp.speakStoryVoice(${storyIdx}, ${idx}, this)">${kIcon('speaker', 'k-xs')}<span>听示范</span></button>
              ${audioReplaceBtnHtml(`stories.${storyIdx}.voices.${idx}.audio`, `配音示范：${v.role}`, `stories.${storyIdx}.voices.${idx}.line`)}
            </span>
          </div>
          <p class="voice-card-line" data-edit-path="stories.${storyIdx}.voices.${idx}.line">${escHtml(v.line)}</p>
        </div>
      `).join('');
      stageUniqueHtml = `
        <h3 style="margin-bottom:8px;display:flex;align-items:center;gap:8px;">${kIcon('xylophone', 'k-md')}<span>点一点试听“声音糖果屋”可爱音效！</span></h3>
        <div class="sound-board">${soundsHtml}</div>
        <h3 style="margin:14px 0 8px;display:flex;align-items:center;gap:8px;">${kIcon('speaker', 'k-md')}<span>《${escHtml(story.title)}》亲子配音小剧本（点“听示范”，宝贝跟着学）</span></h3>
        <div class="voice-lines">${voicesHtml}</div>
        <div class="prompt-magic-card">
          <div class="prompt-magic-header">
            <h4>${kIcon('music', 'k-sm')}<span>AI 快乐背景音乐咒语</span><span class="parent-hint-pill">复制到海绵音乐 / 天工音乐 / Suno</span></h4>
            <button type="button" class="btn-copy" onclick="window.CoursewareApp.copyById('prompt-stage-5')">${kIcon('copy', 'k-xs')}<span>一键复制音乐咒语</span></button>
          </div>
          <div class="prompt-text-box" id="prompt-stage-5" data-edit-path="stories.${storyIdx}.music">${escHtml(story.music)}</div>
        </div>
      `;
    } else if (st.num === 6) {
      const beads = story.beads || ['片段 1', '片段 2', '片段 3'];
      stageUniqueHtml = `
        <div class="necklace-flow">
          <div class="bead"><strong style="display:inline-flex;align-items:center;gap:5px;">${kIcon('clapper', 'k-xs')}片头名牌</strong><br/><span style="font-size:13px;">导演：${escHtml(state.certKidName)}</span></div>
          <span class="bead-arrow">➔</span>
          <div class="bead"><strong>彩珠 1</strong><br/><span style="font-size:13px;" data-edit-path="stories.${storyIdx}.beads.0">${escHtml(beads[0])}</span></div>
          <span class="bead-arrow">➔</span>
          <div class="bead"><strong>彩珠 2</strong><br/><span style="font-size:13px;" data-edit-path="stories.${storyIdx}.beads.1">${escHtml(beads[1])}</span></div>
          <span class="bead-arrow">➔</span>
          <div class="bead"><strong>彩珠 3</strong><br/><span style="font-size:13px;" data-edit-path="stories.${storyIdx}.beads.2">${escHtml(beads[2])}</span></div>
          <span class="bead-arrow">+</span>
          <div class="bead" style="border-color:var(--purple);"><strong style="display:inline-flex;align-items:center;gap:5px;">${kIcon('music', 'k-xs')}声音糖果</strong><br/><span style="font-size:13px;">配音 + 木琴音乐</span></div>
        </div>

        <div class="cert-builder">
          <h3 style="display:flex;align-items:center;gap:8px;">${kIcon('trophy', 'k-md')}<span data-edit-path="stages.5.certHeading">${escHtml(stripLeadingEmoji(st.certHeading))}</span></h3>
          <p style="font-size:14.5px;color:var(--ink-muted);margin-top:4px;" data-edit-path="stages.5.certSubtitle">${escHtml(st.certSubtitle)}</p>
          <div class="cert-inputs">
            <input type="text" id="cert-kid-name" placeholder="输入小朋友的昵称" value="${escHtml(state.certKidName)}" oninput="window.CoursewareApp.updateCertInputs()" />
            <input type="text" id="cert-movie-name" placeholder="输入动画片名字" value="${escHtml(state.certMovieName)}" oninput="window.CoursewareApp.updateCertInputs(true)" />
            <button type="button" class="btn-candy btn-coral" style="padding:10px 22px;font-size:15px;" onclick="window.CoursewareApp.celebrateBig()">${kIcon('party', 'k-sm')}<span>放烟花颁奖！</span></button>
          </div>
          <div class="cert-preview">
            <div style="display:flex;justify-content:center;gap:10px;margin-bottom:8px;">${kIcon('star', 'k-md')}${kIcon('trophy', 'k-xl')}${kIcon('star', 'k-md')}</div>
            <h3 data-edit-path="stages.5.certTitle">${escHtml(st.certTitle)}</h3>
            <p style="font-size:16.5px;margin:10px 0;">
              特此表扬超级有想象力的
              <span class="cert-name-highlight" id="out-kid-name">${escHtml(state.certKidName)}</span>
              小朋友！
            </p>
            <p style="font-size:15.5px;max-width:580px;margin:0 auto 12px;color:#5A463E;">
              成功闯过 6 大魔法关卡，与 AI 小画师点点合作创作了人生第一部原创动画片
              《<span class="cert-movie-highlight" id="out-movie-name">${escHtml(state.certMovieName)}</span>》！
            </p>
            <p style="font-size:14.5px;font-weight:800;color:#B86300;display:inline-flex;align-items:center;gap:6px;">${kIcon('star', 'k-xs')}<span data-edit-path="stages.5.certMotto">${escHtml(st.certMotto)}</span>${kIcon('star', 'k-xs')}</p>
            <div style="margin-top:14px;display:flex;justify-content:center;gap:14px;flex-wrap:wrap;">
              <a id="print-cert-link" href="${escHtml(getPrintUrl())}" target="_blank" class="btn-candy btn-mint" style="padding:10px 20px;font-size:15px;">${kIcon('print', 'k-sm')}<span>打开 A4 精美打印版奖状</span></a>
            </div>
          </div>
        </div>

        <div class="safety-banner">
          <h4 style="color:#0D6E62;margin-bottom:6px;display:flex;align-items:center;gap:8px;">${kIcon('shield', 'k-md')}<span data-edit-path="stages.5.safetyTitle">${escHtml(stripLeadingEmoji(st.safetyTitle))}</span></h4>
          <p style="font-size:14.5px;color:#2D4E4A;margin-bottom:4px;" data-edit-path="stages.5.safetyLine1">${escHtml(st.safetyLine1)}</p>
          <p style="font-size:14.5px;color:#2D4E4A;" data-edit-path="stages.5.safetyLine2">${escHtml(st.safetyLine2)}</p>
        </div>
      `;
    }

    const prevBtn = st.num > 1
      ? `<button type="button" class="btn-nav-step" onclick="window.CoursewareApp.goStep(${st.num - 1}, true)">← 上一关</button>`
      : `<button type="button" class="btn-nav-step" onclick="window.CoursewareApp.goView('warmup')">← 热身玩具</button>`;
    const nextBtn = st.num < data.stages.length
      ? `<button type="button" class="btn-nav-step primary" onclick="window.CoursewareApp.goStep(${st.num + 1}, true)">下一关 →</button>`
      : `<button type="button" class="btn-nav-step" onclick="window.CoursewareApp.goView('home')">回到封面 ↑</button>`;

    const stIconKey = st.iconKey || stageIconKeys[sIdx] || 'sparkle';
    const showMetaphorDetail = state.metaphorExpanded || state.globalParentOpen || isEditActive;

    return `
      <div class="stepper-wrap" id="journey">
        <div class="stepper-bar" role="tablist">${stepperHtml}</div>
      </div>

      <article class="stage-panel active" id="stage-${st.num}">
        <div class="stage-header s${st.num}">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="step-medallion m${st.num}" style="margin:0;width:54px;height:54px;">${kIcon(stIconKey, 'k-lg')}</span>
            <div>
              <div class="stage-badge-row">
                <span class="stage-badge" data-edit-path="stages.${sIdx}.badge">${escHtml(st.badge)}</span>
                <button type="button" class="active-story-pill" title="点击切换到第 1 关更换动画故事" onclick="window.CoursewareApp.goStep(1, true)">
                  ${kIcon('clapper', 'k-xs')}<span>当前：《${escHtml(story.title)}》</span>
                </button>
              </div>
              <h2 class="stage-title" data-edit-path="stages.${sIdx}.title">${escHtml(st.title)}</h2>
            </div>
          </div>
          <div class="voice-actions-inline">
            <button type="button" class="btn-speak-hero" onclick="window.CoursewareApp.speakStage(${sIdx}, this)">
              ${kIcon('speaker', 'k-sm')}<span>点点读给你听</span>
            </button>
            ${audioReplaceBtnHtml(`stages.${sIdx}.audio`, `第 ${st.num} 关讲解语音`, `stages.${sIdx}.speech`)}
          </div>
        </div>
        <div class="stage-content">
          <div class="stage-top-grid">
            ${(() => {
              const vMode = getStageVisualMode(st.num, sIdx);
              const showAnim = vMode === 'anim' && window.StepAnimations;
              const visualBody = showAnim
                ? `<div class="stage-anim-clickwrap" id="stage-anim-box-${st.num}" onclick="window.StepAnimations && window.StepAnimations.triggerBurst(this); window.CoursewareApp.playFx('magic');">${window.StepAnimations.render(st.num, { compact: true })}</div>`
                : `<img src="${escHtml(st.image)}" alt="${escHtml(st.title)}" />`;
              return `
                <div class="stage-illus">
                  ${visualBody}
                  ${imgReplaceBtnHtml(`stages.${sIdx}.image`, `第 ${st.num} 关插画`)}
                  <div class="stage-illus-toolbar">
                    <button type="button" class="illus-mode-btn" onclick="event.stopPropagation(); window.CoursewareApp.toggleStageVisualMode(${st.num})">
                      ${kIcon(showAnim ? 'photo' : 'film', 'k-xs')}<span>${showAnim ? '切静态图' : '播步骤动画'}</span>
                    </button>
                    ${showAnim ? `<button type="button" class="illus-mode-btn" onclick="event.stopPropagation(); window.CoursewareApp.replayStageAnim(${st.num})">${kIcon('refresh', 'k-xs')}<span>重播</span></button>` : ''}
                  </div>
                </div>
              `;
            })()}
            <div class="metaphor-bubble">
              <span class="metaphor-tag">${kIcon('bulb', 'k-xs')}<span data-edit-path="stages.${sIdx}.metaphorTag">${escHtml(stripLeadingEmoji(st.metaphorTag))}</span></span>
              <h3 data-edit-path="stages.${sIdx}.metaphorTitle">${escHtml(st.metaphorTitle)}</h3>
              <div class="kid-quote" data-edit-path="stages.${sIdx}.kidQuote">${escHtml(st.kidQuote)}</div>
              <div class="metaphor-detail ${showMetaphorDetail ? 'open' : ''}">
                <div class="metaphor-body" data-edit-path="stages.${sIdx}.metaphorBody">${escHtml(st.metaphorBody)}</div>
              </div>
              <button type="button" class="metaphor-toggle-btn" onclick="window.CoursewareApp.toggleMetaphorDetail()">
                ${showMetaphorDetail ? '收起比喻 ▴' : '展开趣味比喻 ▾'}
              </button>
            </div>
          </div>
          ${stageUniqueHtml}
          ${renderParentCoachHtml(st, sIdx)}
          <div class="stage-footer">
            ${prevBtn}
            <button type="button" class="btn-complete-stage ${done ? 'done' : ''}" onclick="window.CoursewareApp.completeStage(${st.num})">
              ${kIcon(done ? 'check' : 'star', 'k-sm')}<span>${done ? `第 ${st.num} 颗魔法星已点亮！` : escHtml(stripLeadingEmoji(st.completeBtn))}</span>
            </button>
            ${nextBtn}
          </div>
        </div>
      </article>
    `;
  }

  function renderMainContent() {
    const storyIdx = getActiveStoryIndex();
    const story = data.stories[storyIdx];
    const styleIdx = getActiveStyleIndex();
    const styleObj = data.styles[styleIdx];
    if (!state.certMovieManuallyEdited && story) {
      state.certMovieName = story.title;
    }

    let pageHtml = '';
    if (state.activeView === 'home') {
      pageHtml = renderHomeView();
    } else if (state.activeView === 'warmup') {
      pageHtml = renderWarmupView();
    } else {
      pageHtml = renderStageView(storyIdx, story, styleIdx, styleObj);
    }

    const appRoot = document.getElementById('app-main');
    appRoot.innerHTML = `
      ${pageHtml}
      <footer class="site-footer" ondblclick="window.CoursewareEditor && window.CoursewareEditor.secretUnlock()" title="双击可随时开启内容编辑器">
        <span data-edit-path="meta.footerText">${escHtml(data.meta.footerText)}</span>
      </footer>
    `;

    // Only animate flipbook timer when actively viewing Warmup -> Flipbook toy
    if (state.activeView === 'warmup' && state.activeWarmupTab === 'flipbook') {
      setFlipSpeed(state.flipSpeedMs, false);
    } else {
      clearInterval(state.flipTimer);
      state.flipTimer = null;
    }

    // Sync inline editor attributes if active
    if (window.CoursewareEditor && typeof window.CoursewareEditor.syncInlineEditables === 'function') {
      window.CoursewareEditor.syncInlineEditables();
    }
  }

  function renderAll() {
    renderNavbar();
    renderMainContent();
  }

  // ==================== PUBLIC ACTIONS ====================
  function scrollToTarget(selector) {
    const mobile = document.getElementById('mobile-nav-drawer');
    if (mobile) mobile.classList.remove('open');
    if (selector === '#top') {
      goView('home');
      return;
    }
    if (selector === '#warmup') {
      goView('warmup');
      return;
    }
    if (selector === '#journey') {
      goView('stage', state.activeStep || 1);
      return;
    }
    const el = document.querySelector(selector);
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

  function goView(view, stepNum) {
    stopAllAudio();
    state.activeView = view;
    if (typeof stepNum === 'number') state.activeStep = stepNum;
    const mobile = document.getElementById('mobile-nav-drawer');
    if (mobile) mobile.classList.remove('open');
    renderAll();
    playFx('pop');
    if (stepNum !== false) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function setWarmupTab(tab) {
    stopAllAudio();
    state.activeWarmupTab = tab;
    renderAll();
    playFx('pop');
  }

  function toggleStageVisualMode(stepNum) {
    const sIdx = stepNum - 1;
    const current = getStageVisualMode(stepNum, sIdx);
    state.stageVisualMode[stepNum] = current === 'anim' ? 'image' : 'anim';
    renderAll();
    playFx('pop');
  }

  function setStageVisualMode(stepNum, mode) {
    state.stageVisualMode[stepNum] = mode;
  }

  function replayStageAnim(stepNum) {
    const box = document.getElementById(`stage-anim-box-${stepNum}`);
    if (box && window.StepAnimations) {
      window.StepAnimations.replay(box);
      playFx('magic');
    }
  }

  function setStage3Tab(tab) {
    state.activeStage3Tab = tab;
    renderAll();
    playFx('pop');
  }

  function toggleCustomBrainstorm() {
    state.customBrainstormOpen = !state.customBrainstormOpen;
    renderAll();
    playFx('pop');
  }

  function toggleMetaphorDetail() {
    state.metaphorExpanded = !state.metaphorExpanded;
    renderAll();
  }

  function goStep(stepNum, scrollTopFlag) {
    stopAllAudio();
    state.activeView = 'stage';
    state.activeStep = stepNum;
    const mobile = document.getElementById('mobile-nav-drawer');
    if (mobile) mobile.classList.remove('open');
    renderAll();
    playFx('pop');
    if (scrollTopFlag !== false) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function selectStory(key, notify) {
    state.activeStoryKey = key;
    state.activeMotionIdx = 0;
    state.certMovieManuallyEdited = false;
    const story = data.stories[getActiveStoryIndex()];
    if (story) state.certMovieName = story.title;

    // Sync Lego selections to matching storyLink if found
    ['who', 'where', 'what'].forEach(part => {
      const idx = (data.lego[part] || []).findIndex(item => item.storyLink === key);
      if (idx >= 0) state.legoSelected[part] = idx;
    });

    renderAll();
    if (notify && story) {
      playFx('magic');
      showToast(`🎬 已切换为《${story.title}》！第 1–6 关内容已全部自动联动！`);
    }
  }

  function selectArtStyle(key, notify) {
    state.activeStyleKey = key;
    renderAll();
    if (notify) {
      playFx('magic');
      showToast('👗 换装成功！已自动更新整部动画的画风魔法咒语！');
    }
  }

  function pickLego(part, idx) {
    state.legoSelected[part] = idx;
    renderAll();
    playFx('pop');
  }

  function updateCustomBrainstorm(field, val) {
    state.customBrainstorm[field] = val;
    const out = document.getElementById('lego-output');
    if (out) out.textContent = buildLegoOutputText();
  }

  function clearCustomBrainstorm() {
    state.customBrainstorm = { who: '', where: '', what: '' };
    renderAll();
    playFx('pop');
  }

  function selectMotion(idx) {
    state.activeMotionIdx = idx;
    renderAll();
    playFx('magic');
  }

  function selectIcebreaker(mode) {
    if (document.body.classList.contains('edit-mode-active')) return;
    state.icebreakerMode = mode;
    const ps = document.getElementById('panel-silly');
    const pg = document.getElementById('panel-good');
    if (ps) ps.classList.toggle('active-silly', mode === 'silly');
    if (pg) pg.classList.toggle('active-good', mode === 'good');
    playFx(mode === 'good' ? 'magic' : 'pop');
    showToast(mode === 'good'
      ? '✨ 魔法成功！悄悄话说得越清楚，点点画得越可爱！'
      : '😅 哈哈！只说三个字，点点只会画个光秃秃圆圈哦！');
  }

  function toggleParentCoach(headerEl) {
    if (document.body.classList.contains('edit-mode-active')) return;
    const box = headerEl.parentElement;
    const isOpen = box.classList.toggle('open');
    const arrow = headerEl.querySelector('.coach-arrow');
    if (arrow) arrow.textContent = isOpen ? '收起 ▲' : '展开 ▾';
  }

  function toggleAllParentTips() {
    state.globalParentOpen = !state.globalParentOpen;
    renderAll();
  }

  function toggleMobileMenu() {
    const drawer = document.getElementById('mobile-nav-drawer');
    if (drawer) drawer.classList.toggle('open');
  }

  function completeStage(num) {
    state.completedStages.add(num);
    renderAll();
    playFx('star');
    launchConfetti(state.completedStages.size === data.stages.length ? 140 : 45);
    showToast(state.completedStages.size === data.stages.length
      ? '🏆 太棒啦！集齐全部魔法星！你是小小 AI 动画大导演！'
      : `⭐ 耶！成功点亮第 ${num} 颗魔法星！`);
  }

  function updateCertInputs(isMovie) {
    const kidEl = document.getElementById('cert-kid-name');
    const movieEl = document.getElementById('cert-movie-name');
    if (kidEl) state.certKidName = kidEl.value.trim() || '小小魔法师';
    if (movieEl) {
      state.certMovieName = movieEl.value.trim() || '草莓小熊找星星';
      if (isMovie) state.certMovieManuallyEdited = true;
    }
    const outKid = document.getElementById('out-kid-name');
    const outMovie = document.getElementById('out-movie-name');
    const printLink = document.getElementById('print-cert-link');
    if (outKid) outKid.textContent = state.certKidName;
    if (outMovie) outMovie.textContent = state.certMovieName;
    if (printLink) printLink.href = getPrintUrl();
  }

  function celebrateBig() {
    updateCertInputs(false);
    playFx('cheer');
    launchConfetti(160);
    showToast(`🎉 恭喜 ${state.certKidName} 小导演！动画片大功告成、正式上映啦！`);
  }

  function copyById(id) {
    const el = document.getElementById(id);
    if (el) copyText(el.textContent);
  }

  function speakStage(stageIdx, btn) {
    const st = data.stages[stageIdx];
    if (st) playAudioOrSpeak(st.audio, st.speech, btn);
  }

  function speakMascot(idx, btn) {
    const m = (data.warmup.mascots || [])[idx];
    if (m) playAudioOrSpeak(m.audio, `你好呀！我是${m.name}，${m.role}。${m.bio}`, btn);
  }

  function speakStoryVoice(storyIdx, voiceIdx, btn) {
    const st = data.stories[storyIdx];
    const v = st && st.voices && st.voices[voiceIdx];
    if (v) playAudioOrSpeak(v.audio, v.line, btn);
  }

  function speakLine(text, btn) {
    if (text) speakText(text, btn);
  }

  function speakByPath(path, btn, audioPath) {
    const text = getByPath(data, path);
    const audioSrc = audioPath ? getByPath(data, audioPath) : '';
    if (text || audioSrc) playAudioOrSpeak(audioSrc, text, btn);
  }

  // ==================== EXPOSE API ====================
  window.CoursewareApp = {
    STORAGE_KEY,
    getData: () => data,
    setData: (newData) => {
      data = newData;
      saveData();
      renderAll();
    },
    resetToDefault: () => {
      stopAllAudio();
      data = deepClone(DEFAULT_SNAPSHOT);
      localStorage.removeItem(STORAGE_KEY);
      state.activeView = 'home';
      state.activeWarmupTab = 'mascots';
      state.activeStage3Tab = 'cards';
      state.stageVisualMode = {};
      state.activeStoryKey = data.stories[0].key;
      state.activeStyleKey = data.styles[0].key;
      state.activeMotionIdx = 0;
      state.certMovieManuallyEdited = false;
      renderAll();
    },
    getDefaultByPath: (path) => getByPath(DEFAULT_SNAPSHOT, path),
    getByPath: (path) => getByPath(data, path),
    setByPath: (path, value) => {
      setByPath(data, path, value);
      saveData();
    },
    saveData,
    renderAll,
    renderNavbar,
    getState: () => state,
    scrollToTarget,
    goView,
    setWarmupTab,
    setStage3Tab,
    toggleStageVisualMode,
    setStageVisualMode,
    replayStageAnim,
    toggleCustomBrainstorm,
    toggleMetaphorDetail,
    goStep,
    selectStory,
    selectArtStyle,
    pickLego,
    updateCustomBrainstorm,
    clearCustomBrainstorm,
    selectMotion,
    selectIcebreaker,
    toggleParentCoach,
    toggleAllParentTips,
    toggleMobileMenu,
    completeStage,
    updateCertInputs,
    celebrateBig,
    copyById,
    copyText,
    playFx,
    speakText,
    playAudioOrSpeak,
    stopAllAudio,
    speakStage,
    speakMascot,
    speakStoryVoice,
    speakLine,
    speakByPath,
    setFlipSpeed,
    showToast
  };

  // ==================== BOOTSTRAP ====================
  function initCanvasResize() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize);
    resize();
  }

  function initKeyboardFlip() {
    document.addEventListener('keydown', (e) => {
      const ae = document.activeElement;
      if (ae && (['INPUT', 'TEXTAREA', 'SELECT'].includes(ae.tagName) || ae.isContentEditable)) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (e.key === 'ArrowRight') {
        if (state.activeView === 'home') goView('warmup');
        else if (state.activeView === 'warmup') goView('stage', 1);
        else if (state.activeView === 'stage' && state.activeStep < data.stages.length) goStep(state.activeStep + 1, true);
      } else {
        if (state.activeView === 'warmup') goView('home');
        else if (state.activeView === 'stage' && state.activeStep > 1) goStep(state.activeStep - 1, true);
        else if (state.activeView === 'stage' && state.activeStep === 1) goView('warmup');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCanvasResize();
    initKeyboardFlip();
    renderAll();
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('edit') === '1' && window.CoursewareEditor) {
      window.CoursewareEditor.enterEditMode(true);
    }
  });
})();

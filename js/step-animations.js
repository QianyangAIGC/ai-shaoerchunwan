// ============================================================================
// 《魔法小导演》6 步插画级网页代码动画引擎 (SVG + CSS Choreography + Interactive FX)
// 同时驱动独立剧场页 (animation-steps.html) 与主课件第 1–6 关实时插画区
// ============================================================================
(function () {
  const S = 'stroke="#4E342E" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';

  const STEPS_META = [
    {
      num: 1,
      iconKey: 'gift',
      badge: '第 1 步 · 装满三格小餐盘',
      title: '魔法故事盒：想一个 3 句话小故事',
      caption: '金色魔法盒啪地打开！第 1 格遇见小星星、第 2 格爬云朵梯、第 3 格欢呼星星雨。'
    },
    {
      num: 2,
      iconKey: 'dress',
      badge: '第 2 步 · 挑魔法外套 & 3 记号身份证',
      title: '画风衣橱：一秒试穿 4 件魔法外套',
      caption: '魔法光环扫过团团：毛绒玩具、暖暖水彩、捏捏彩泥、童趣蜡笔轮流变身，牢记 3 个招牌记号！'
    },
    {
      num: 3,
      iconKey: 'brush',
      badge: '第 3 步 · 搭魔法积木变出 3 张画卡',
      title: '彩虹画画卡：积木咔嗒拼成连环画',
      caption: '彩色积木咔嗒拼在一起，点点挥动彩虹画笔，立刻刷出 3 张甜甜的故事小画卡！'
    },
    {
      num: 4,
      iconKey: 'wand',
      badge: '第 4 步 · 123 木头人不许不动啦',
      title: '动动大魔法：静静画卡蹦着跳出来',
      caption: '魔法棒画出金闪闪的弧线，静止画纸里的小熊立刻蹦蹦跳跳、小星星欢快转圈圈！'
    },
    {
      num: 5,
      iconKey: 'music',
      badge: '第 5 步 · 撒下三颗声音魔法糖',
      title: '声音糖果屋：宝贝配音 + 敲彩色木琴',
      caption: '棉花糖小兔叮叮咚咚敲响彩虹木琴，加上奶声奶气的角色配音，动画立刻热闹起来！'
    },
    {
      num: 6,
      iconKey: 'popcorn',
      badge: '第 6 步 · 串成动画项链开播颁奖',
      title: '穿珠首映礼：拉开幕布领大导演奖杯',
      caption: '彩色动画彩珠串上金丝线，红丝绒大幕缓缓拉开，闪闪金奖杯和漫天彩带为你庆祝！'
    }
  ];

  // Reusable cute character helper: Strawberry Bear Tuantuan (centered at 0,0)
  function bearSvg(hatColor, scarfColor, furColor, extraCoatSvg) {
    return `
      <g>
        <circle cx="-26" cy="-32" r="13" fill="${furColor}" ${S}/>
        <circle cx="26" cy="-32" r="13" fill="${furColor}" ${S}/>
        <ellipse cx="0" cy="40" rx="34" ry="26" fill="${furColor}" ${S}/>
        <ellipse cx="-30" cy="34" rx="11" ry="8" fill="${furColor}" ${S}/>
        <ellipse cx="30" cy="34" rx="11" ry="8" fill="${furColor}" ${S}/>
        <ellipse cx="0" cy="0" rx="36" ry="30" fill="${furColor}" ${S}/>
        <path d="M-32 -8 C-28 -44 28 -44 32 -8 Q0 -18 -32 -8 Z" fill="${hatColor}" ${S}/>
        <path d="M-9 -35 L0 -46 L9 -35 Q0 -31 -9 -35 Z" fill="#63D89A" stroke="#4E342E" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="-13" cy="-2" r="4.2" fill="#4E342E"/><circle cx="-14.5" cy="-3.5" r="1.4" fill="#fff"/>
        <circle cx="13" cy="-2" r="4.2" fill="#4E342E"/><circle cx="11.5" cy="-3.5" r="1.4" fill="#fff"/>
        <ellipse cx="-21" cy="7" rx="5.5" ry="3" fill="#FF9AA9" opacity="0.7"/>
        <ellipse cx="21" cy="7" rx="5.5" ry="3" fill="#FF9AA9" opacity="0.7"/>
        <ellipse cx="0" cy="8" rx="13" ry="9" fill="#FFF3DF" stroke="#4E342E" stroke-width="2"/>
        <ellipse cx="0" cy="5" rx="4.5" ry="3" fill="#4E342E"/>
        <path d="M-6 11 Q0 16 6 11" fill="none" stroke="#4E342E" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-24 22 Q0 31 24 22 Q18 35 0 34 Q-18 35 -24 22 Z" fill="${scarfColor}" ${S}/>
        ${extraCoatSvg || ''}
      </g>
    `;
  }

  function starSvg(cx, cy, scale, color) {
    return `<g transform="translate(${cx},${cy}) scale(${scale || 1})">
      <path d="M0 -22 L6 -7 L22 -5 L10 6 L13 22 L0 14 L-13 22 L-10 6 L-22 -5 L-6 -7 Z" fill="${color || '#FFE066'}" stroke="#4E342E" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="-4" cy="-2" r="1.8" fill="#4E342E"/><circle cx="4" cy="-2" r="1.8" fill="#4E342E"/>
      <path d="M-3 3 Q0 6 3 3" fill="none" stroke="#4E342E" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  }

  function sparkDot(cx, cy, color, cls) {
    return `<path class="sa-twinkle ${cls || ''}" d="M${cx} ${cy - 10} L${cx + 3} ${cy - 3} L${cx + 10} ${cy} L${cx + 3} ${cy + 3} L${cx} ${cy + 10} L${cx - 3} ${cy + 3} L${cx - 10} ${cy} L${cx - 3} ${cy - 3} Z" fill="${color || '#FFE066'}"/>`;
  }

  function scene1Svg() {
    return `<svg class="step-anim-svg" viewBox="0 0 800 450" role="img" aria-label="第1步魔法故事盒动画演示">
      <defs>
        <linearGradient id="sa1-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF9E6"/><stop offset="100%" stop-color="#FFEBD2"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sa1-bg)"/>
      <circle cx="130" cy="85" r="55" fill="#FFF1BD" opacity="0.7"/>
      <circle cx="690" cy="360" r="70" fill="#FFE0EB" opacity="0.65"/>

      ${sparkDot(145, 110, '#FFB830', '')}
      ${sparkDot(665, 95, '#FF7D91', 'd2')}
      ${sparkDot(405, 58, '#45AAF2', 'd3')}

      <!-- 3 Bento Story Plates Rising Above Gift Box -->
      <g class="sa1-plate sa1-p1">
        <rect x="75" y="66" width="196" height="176" rx="26" fill="#FFF8DC" stroke="#FFB830" stroke-width="4"/>
        <rect x="93" y="80" width="105" height="28" rx="14" fill="#FFE066" stroke="#4E342E" stroke-width="2.2"/>
        <text x="145" y="99" text-anchor="middle" font-size="14" font-weight="900" fill="#5A3400">1 遇见谁</text>
        <g transform="translate(148,162) scale(0.72)">${bearSvg('#FF6B81', '#FFF3DF', '#DFA36E')}</g>
        <g class="sa-twinkle">${starSvg(222, 184, 0.72, '#FFE066')}</g>
      </g>

      <g class="sa1-plate sa1-p2">
        <rect x="302" y="46" width="196" height="186" rx="26" fill="#ECF7FF" stroke="#5BB5FF" stroke-width="4"/>
        <rect x="320" y="60" width="112" height="28" rx="14" fill="#8CD4FF" stroke="#4E342E" stroke-width="2.2"/>
        <text x="376" y="79" text-anchor="middle" font-size="14" font-weight="900" fill="#0B4775">2 去冒险</text>
        <!-- Cloud ladder & rainbow arc -->
        <path d="M332 192 Q400 120 468 188" fill="none" stroke="#FF8599" stroke-width="8" stroke-linecap="round"/>
        <path d="M342 198 Q400 134 458 194" fill="none" stroke="#FFE066" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="362" cy="196" rx="26" ry="15" fill="#FFFFFF" ${S}/>
        <ellipse cx="436" cy="156" rx="28" ry="16" fill="#FFFFFF" ${S}/>
        <g class="sa-float-slow">${starSvg(432, 128, 0.68, '#FFE066')}</g>
      </g>

      <g class="sa1-plate sa1-p3">
        <rect x="529" y="66" width="196" height="176" rx="26" fill="#FFF0F5" stroke="#FF85A1" stroke-width="4"/>
        <rect x="547" y="80" width="112" height="28" rx="14" fill="#FFB3C6" stroke="#4E342E" stroke-width="2.2"/>
        <text x="603" y="99" text-anchor="middle" font-size="14" font-weight="900" fill="#7D1831">3 开心庆祝</text>
        <g class="sa1-star-drop">
          ${starSvg(575, 134, 0.5, '#FFE066')}
          ${starSvg(675, 140, 0.52, '#FFD166')}
          ${starSvg(625, 118, 0.45, '#9EE8FF')}
        </g>
        <g transform="translate(627,180) scale(0.66)">${bearSvg('#FF6B81', '#FFF3DF', '#DFA36E')}</g>
      </g>

      <!-- Bottom Magic Gift Box -->
      <g transform="translate(278,284)">
        <rect x="26" y="34" width="192" height="106" rx="18" fill="#FF7D91" ${S}/>
        <rect x="106" y="34" width="32" height="106" fill="#FFE066" stroke="#4E342E" stroke-width="2.8"/>
        <g class="sa1-lid">
          <rect x="12" y="8" width="220" height="32" rx="12" fill="#FF6B81" ${S}/>
          <rect x="106" y="8" width="32" height="32" fill="#FFE066" stroke="#4E342E" stroke-width="2.8"/>
          <path d="M122 8 C94 -22 68 -8 82 8 C94 14 122 8 122 8 Z" fill="#FFE066" ${S}/>
          <path d="M122 8 C150 -22 176 -8 162 8 C150 14 122 8 122 8 Z" fill="#FFE066" ${S}/>
        </g>
      </g>
      <text class="sa-hide-compact" x="400" y="422" text-anchor="middle" font-size="16" font-weight="900" fill="#7D4E24">第 1 步：把故事装进“三格小餐盘”</text>
    </svg>`;
  }

  function scene2Svg() {
    return `<svg class="step-anim-svg" viewBox="0 0 800 450" role="img" aria-label="第2步画风换装衣橱动画演示">
      <defs>
        <linearGradient id="sa2-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF0F6"/><stop offset="100%" stop-color="#F5EEFF"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sa2-bg)"/>

      <!-- Stage Turntable -->
      <ellipse cx="400" cy="348" rx="165" ry="30" fill="#FFE6B3" ${S}/>
      <ellipse cx="400" cy="342" rx="135" ry="20" fill="#FFF7DF" stroke="#E5A22E" stroke-width="2"/>

      <!-- Glowing Magic Mirror Frame -->
      <rect x="275" y="64" width="250" height="278" rx="125" fill="#FFFFFF" opacity="0.65" stroke="#FFC0D3" stroke-width="6"/>

      <!-- 4 Cycling Style Coats / Badges -->
      <g class="sa2-coat sa2-c1">
        <circle cx="400" cy="204" r="102" fill="#FFF2DC" opacity="0.8"/>
        <g transform="translate(400,224) scale(1.38)">${bearSvg('#FF6B81', '#FFF3DF', '#DFA36E')}</g>
        <rect x="288" y="28" width="224" height="42" rx="21" fill="#FF7D91" ${S}/>
        <text x="400" y="55" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF">毛绒绒 3D 玩具外套</text>
      </g>

      <g class="sa2-coat sa2-c2">
        <circle cx="400" cy="204" r="102" fill="#E6F5FF" opacity="0.85"/>
        <g transform="translate(400,224) scale(1.38)">${bearSvg('#FF95A8', '#D8F1FF', '#EAC096')}</g>
        <rect x="288" y="28" width="224" height="42" rx="21" fill="#5BB5FF" ${S}/>
        <text x="400" y="55" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF">暖暖水彩绘本外套</text>
      </g>

      <g class="sa2-coat sa2-c3">
        <circle cx="400" cy="204" r="102" fill="#E8FCF5" opacity="0.85"/>
        <g transform="translate(400,224) scale(1.38)">${bearSvg('#FF6B81', '#FFE066', '#D59862')}</g>
        <rect x="288" y="28" width="224" height="42" rx="21" fill="#2BCBBA" ${S}/>
        <text x="400" y="55" text-anchor="middle" font-size="18" font-weight="900" fill="#064E45">捏捏橡皮泥手工作品</text>
      </g>

      <g class="sa2-coat sa2-c4">
        <circle cx="400" cy="204" r="102" fill="#FFF7D6" opacity="0.9"/>
        <g transform="translate(400,224) scale(1.38)">${bearSvg('#FF5C77', '#9EE8FF', '#E5AA70')}</g>
        <rect x="288" y="28" width="224" height="42" rx="21" fill="#FFB830" ${S}/>
        <text x="400" y="55" text-anchor="middle" font-size="18" font-weight="900" fill="#543100">童趣蜡笔涂鸦外套</text>
      </g>

      <!-- Magic Sweep Halo -->
      <ellipse class="sa2-ring-sweep" cx="400" cy="215" rx="122" ry="14" fill="none" stroke="#FFE066" stroke-width="6"/>

      <!-- 3 Fixed Identity Chips -->
      <g class="sa2-id-tag">
        <rect x="46" y="108" width="186" height="48" rx="24" fill="#FFFFFF" stroke="#FF8FA3" stroke-width="3"/>
        <text x="139" y="138" text-anchor="middle" font-size="16" font-weight="900" fill="#B32442">① 红草莓毛线帽</text>
      </g>
      <g class="sa2-id-tag t2">
        <rect x="568" y="142" width="186" height="48" rx="24" fill="#FFFFFF" stroke="#FFB830" stroke-width="3"/>
        <text x="661" y="172" text-anchor="middle" font-size="16" font-weight="900" fill="#9C5700">② 奶油色小围巾</text>
      </g>
      <g class="sa2-id-tag t3">
        <rect x="50" y="250" width="186" height="48" rx="24" fill="#FFFFFF" stroke="#5BB5FF" stroke-width="3"/>
        <text x="143" y="280" text-anchor="middle" font-size="16" font-weight="900" fill="#185C94">③ 胖乎乎蜂蜜熊</text>
      </g>

      ${sparkDot(620, 92, '#FFE066', '')}
      ${sparkDot(675, 290, '#FF7D91', 'd2')}
      <text class="sa-hide-compact" x="400" y="418" text-anchor="middle" font-size="16" font-weight="900" fill="#7D2646">第 2 步：穿上魔法外套 + 记住 3 个记号不认错</text>
    </svg>`;
  }

  function scene3Svg() {
    return `<svg class="step-anim-svg" viewBox="0 0 800 450" role="img" aria-label="第3步彩虹画画卡动画演示">
      <defs>
        <linearGradient id="sa3-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#EAF6FF"/><stop offset="100%" stop-color="#FFF7E4"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sa3-bg)"/>

      <!-- Top Lego Word Blocks Snapping -->
      <g class="sa3-lego-l">
        <rect x="92" y="44" width="142" height="54" rx="16" fill="#70C5FF" ${S}/>
        <text x="163" y="77" text-anchor="middle" font-size="17" font-weight="900" fill="#FFFFFF">🔭 望远镜</text>
        <rect x="242" y="44" width="148" height="54" rx="16" fill="#FF7D91" ${S}/>
        <text x="316" y="77" text-anchor="middle" font-size="17" font-weight="900" fill="#FFFFFF">🐻 草莓小熊</text>
      </g>
      <g class="sa3-lego-r">
        <rect x="398" y="44" width="148" height="54" rx="16" fill="#FFD15C" ${S}/>
        <text x="472" y="77" text-anchor="middle" font-size="17" font-weight="900" fill="#5A3600">🌈 彩虹草地</text>
        <rect x="554" y="44" width="154" height="54" rx="16" fill="#3EDCC7" ${S}/>
        <text x="631" y="77" text-anchor="middle" font-size="17" font-weight="900" fill="#064D45">⭐ 捧起星星</text>
      </g>

      <!-- Cloud Painter Diandian Waving Brush -->
      <g class="sa3-painter" transform="translate(135,235)">
        <circle cx="-18" cy="-12" r="24" fill="#FFFFFF" ${S}/>
        <circle cx="18" cy="-16" r="26" fill="#FFFFFF" ${S}/>
        <circle cx="0" cy="6" r="34" fill="#FFFFFF" ${S}/>
        <circle cx="-11" cy="2" r="3.6" fill="#4E342E"/><circle cx="11" cy="2" r="3.6" fill="#4E342E"/>
        <path d="M-6 12 Q0 18 6 12" fill="none" stroke="#4E342E" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M36 -18 L66 -46 L74 -38 L44 -10 Z" fill="#FFB830" ${S}/>
        <path d="M66 -46 C78 -56 88 -42 74 -38 Z" fill="#FF6B81" ${S}/>
      </g>
      <path d="M210 198 Q268 158 310 195" fill="none" stroke="#FF8599" stroke-width="6" stroke-dasharray="10 8" stroke-linecap="round"/>

      <!-- 3 Polaroid Story Cards Fanning Out -->
      <g class="sa3-card c1">
        <rect x="275" y="162" width="142" height="190" rx="18" fill="#FFFFFF" ${S}/>
        <rect x="289" y="176" width="114" height="114" rx="12" fill="#FFF2CC" stroke="#FFD670" stroke-width="2"/>
        <g transform="translate(346,232) scale(0.56)">${bearSvg('#FF6B81', '#FFF3DF', '#DFA36E')}</g>
        <text x="346" y="324" text-anchor="middle" font-size="16" font-weight="900" fill="#B85B00">画卡 1 · 遇见</text>
      </g>

      <g class="sa3-card c2">
        <rect x="442" y="150" width="142" height="190" rx="18" fill="#FFFFFF" ${S}/>
        <rect x="456" y="164" width="114" height="114" rx="12" fill="#E6F5FF" stroke="#9AD4FF" stroke-width="2"/>
        <path d="M470 250 Q513 195 556 248" fill="none" stroke="#FF8599" stroke-width="6" stroke-linecap="round"/>
        ${starSvg(513, 212, 0.56, '#FFE066')}
        <text x="513" y="312" text-anchor="middle" font-size="16" font-weight="900" fill="#185C94">画卡 2 · 爬梯</text>
      </g>

      <g class="sa3-card c3">
        <rect x="609" y="162" width="142" height="190" rx="18" fill="#FFFFFF" ${S}/>
        <rect x="623" y="176" width="114" height="114" rx="12" fill="#FFF0F5" stroke="#FFB8CA" stroke-width="2"/>
        ${starSvg(652, 206, 0.4, '#FFE066')}
        ${starSvg(708, 212, 0.42, '#FFD166')}
        <g transform="translate(680,248) scale(0.5)">${bearSvg('#FF6B81', '#FFF3DF', '#DFA36E')}</g>
        <text x="680" y="324" text-anchor="middle" font-size="16" font-weight="900" fill="#B32844">画卡 3 · 欢呼</text>
      </g>

      ${sparkDot(235, 130, '#FFE066', '')}
      ${sparkDot(738, 128, '#FF7D91', 'd2')}
      <text class="sa-hide-compact" x="400" y="418" text-anchor="middle" font-size="16" font-weight="900" fill="#1E5B8E">第 3 步：积木拼好咒语，刷出 3 张故事小画卡</text>
    </svg>`;
  }

  function scene4Svg() {
    return `<svg class="step-anim-svg" viewBox="0 0 800 450" role="img" aria-label="第4步动动大魔法动画演示">
      <defs>
        <linearGradient id="sa4-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E7FCF7"/><stop offset="100%" stop-color="#EDF7FF"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sa4-bg)"/>

      <!-- Left Static Card -->
      <g transform="translate(74,94)">
        <rect width="236" height="258" rx="26" fill="#FFFFFF" stroke="#C8CFD6" stroke-width="4"/>
        <rect x="18" y="18" width="200" height="176" rx="18" fill="#F6F7F9" stroke="#DCE2E8" stroke-width="2"/>
        <g transform="translate(118,112) scale(0.9)" opacity="0.72">${bearSvg('#D49DA7', '#ECEFF2', '#CBB8A6')}</g>
        <text x="118" y="230" text-anchor="middle" font-size="17" font-weight="900" fill="#6F7A85">静静不动的画纸</text>
      </g>

      <!-- Center Magic Wand + Sparkle Trail -->
      <path d="M328 214 Q400 156 468 210" fill="none" stroke="#FFB830" stroke-width="5" stroke-dasharray="9 8" stroke-linecap="round"/>
      <g class="sa4-wand" transform="translate(362,190)">
        <line x1="0" y1="68" x2="48" y2="16" stroke="#8854D0" stroke-width="10" stroke-linecap="round"/>
        ${starSvg(54, 10, 0.85, '#FFE066')}
      </g>
      ${sparkDot(398, 128, '#FFE066', '')}
      ${sparkDot(440, 265, '#2BCBBA', 'd2')}

      <!-- Right Alive Animated Movie Card -->
      <g transform="translate(486,78)">
        <rect width="252" height="288" rx="28" fill="#FFFFFF" stroke="#2BCBBA" stroke-width="4.5"/>
        <rect x="18" y="18" width="216" height="206" rx="20" fill="#E8FAFF" stroke="#9EE8FF" stroke-width="2.5"/>
        <ellipse cx="126" cy="204" rx="88" ry="16" fill="#C4F5D8"/>
        <g class="sa4-bear-live" transform="translate(114,132) scale(0.95)">
          ${bearSvg('#FF6B81', '#FFF3DF', '#DFA36E')}
        </g>
        <g class="sa4-star-live">${starSvg(194, 72, 0.72, '#FFE066')}</g>
        <rect x="44" y="236" width="164" height="34" rx="17" fill="#2BCBBA"/>
        <text x="126" y="259" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">动起来啦！</text>
      </g>

      <text class="sa-hide-compact" x="400" y="418" text-anchor="middle" font-size="16" font-weight="900" fill="#0B6B5E">第 4 步：魔法棒一点，123 木头人活过来啦！</text>
    </svg>`;
  }

  function scene5Svg() {
    return `<svg class="step-anim-svg" viewBox="0 0 800 450" role="img" aria-label="第5步声音糖果屋动画演示">
      <defs>
        <linearGradient id="sa5-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F6EEFF"/><stop offset="100%" stop-color="#FFF4E6"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sa5-bg)"/>

      <!-- Speech Bubbles -->
      <g class="sa5-bubble">
        <rect x="78" y="64" width="236" height="64" rx="22" fill="#FFFFFF" stroke="#FF8599" stroke-width="3.5"/>
        <text x="196" y="102" text-anchor="middle" font-size="18" font-weight="900" fill="#B32442">“小星星别怕，我送你！”</text>
      </g>
      <g class="sa5-bubble b2">
        <rect x="486" y="64" width="236" height="64" rx="22" fill="#FFFFFF" stroke="#8854D0" stroke-width="3.5"/>
        <text x="604" y="102" text-anchor="middle" font-size="18" font-weight="900" fill="#5D2EA8">“叮叮咚咚！一起爬云朵！”</text>
      </g>

      <!-- Floating Musical Notes -->
      <text class="sa5-note" x="285" y="185" font-size="36" font-weight="900" fill="#FF6B81">♪</text>
      <text class="sa5-note n2" x="400" y="160" font-size="40" font-weight="900" fill="#8854D0">♫</text>
      <text class="sa5-note n3" x="505" y="182" font-size="34" font-weight="900" fill="#2BCBBA">♪</text>

      <!-- Bear on Left & Bunny on Right -->
      <g transform="translate(174,235) scale(1.05)">${bearSvg('#FF6B81', '#FFF3DF', '#DFA36E')}</g>

      <!-- Bunny Tangtang on Right -->
      <g transform="translate(625,235)">
        <ellipse cx="-16" cy="-54" rx="11" ry="28" transform="rotate(-10 -16 -54)" fill="#FFFFFF" ${S}/>
        <ellipse cx="16" cy="-54" rx="11" ry="28" transform="rotate(10 16 -54)" fill="#FFFFFF" ${S}/>
        <ellipse cx="-16" cy="-54" rx="5.5" ry="18" transform="rotate(-10 -16 -54)" fill="#FFB3C6"/>
        <ellipse cx="16" cy="-54" rx="5.5" ry="18" transform="rotate(10 16 -54)" fill="#FFB3C6"/>
        <ellipse cx="0" cy="40" rx="30" ry="24" fill="#FFFFFF" ${S}/>
        <ellipse cx="0" cy="0" rx="32" ry="27" fill="#FFFFFF" ${S}/>
        <circle cx="-11" cy="-2" r="3.8" fill="#4E342E"/><circle cx="11" cy="-2" r="3.8" fill="#4E342E"/>
        <ellipse cx="-18" cy="6" rx="5" ry="2.8" fill="#FFB3C6"/>
        <ellipse cx="18" cy="6" rx="5" ry="2.8" fill="#FFB3C6"/>
        <path d="M-5 9 Q0 14 5 9" fill="none" stroke="#4E342E" stroke-width="2.4" stroke-linecap="round"/>
      </g>

      <!-- Center Rainbow Xylophone + Mallets -->
      <g transform="translate(274,256)">
        <rect x="0" y="18" width="252" height="58" rx="14" fill="#FFF7DF" ${S}/>
        <rect x="16" y="10" width="38" height="72" rx="10" fill="#FF7D91" ${S}/>
        <rect x="62" y="14" width="38" height="64" rx="10" fill="#FFB830" ${S}/>
        <rect x="108" y="18" width="38" height="56" rx="10" fill="#5FE0C8" ${S}/>
        <rect x="154" y="22" width="38" height="48" rx="10" fill="#70C5FF" ${S}/>
        <rect x="200" y="26" width="36" height="40" rx="10" fill="#C49CFF" ${S}/>
        <g class="sa5-mallet-l">
          <line x1="25" y1="-22" x2="78" y2="26" stroke="#4E342E" stroke-width="4" stroke-linecap="round"/>
          <circle cx="80" cy="28" r="9" fill="#FFE066" ${S}/>
        </g>
        <g class="sa5-mallet-r">
          <line x1="226" y1="-22" x2="172" y2="26" stroke="#4E342E" stroke-width="4" stroke-linecap="round"/>
          <circle cx="170" cy="28" r="9" fill="#FF8599" ${S}/>
        </g>
      </g>

      <!-- Candy Equalizer Wave Bars -->
      <g transform="translate(342,366)">
        <rect class="sa5-wave-bar" x="0" y="-18" width="14" height="24" rx="7" fill="#FF7D91"/>
        <rect class="sa5-wave-bar b2" x="24" y="-26" width="14" height="32" rx="7" fill="#FFB830"/>
        <rect class="sa5-wave-bar b3" x="48" y="-32" width="14" height="38" rx="7" fill="#2BCBBA"/>
        <rect class="sa5-wave-bar b4" x="72" y="-26" width="14" height="32" rx="7" fill="#45AAF2"/>
        <rect class="sa5-wave-bar b5" x="96" y="-18" width="14" height="24" rx="7" fill="#8854D0"/>
      </g>

      <text class="sa-hide-compact" x="400" y="422" text-anchor="middle" font-size="16" font-weight="900" fill="#5D2EA8">第 5 步：录进奶音台词，撒上木琴音乐糖果</text>
    </svg>`;
  }

  function scene6Svg() {
    return `<svg class="step-anim-svg" viewBox="0 0 800 450" role="img" aria-label="第6步穿珠首映礼动画演示">
      <defs>
        <linearGradient id="sa6-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF4DF"/><stop offset="100%" stop-color="#FFE6EC"/>
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#sa6-bg)"/>

      <!-- Top Gold Thread & Sliding Story Beads -->
      <line x1="90" y1="74" x2="710" y2="74" stroke="#FFB830" stroke-width="6" stroke-linecap="round"/>
      <g class="sa6-bead">
        <rect x="115" y="48" width="114" height="52" rx="26" fill="#FFE066" ${S}/>
        <text x="172" y="80" text-anchor="middle" font-size="16" font-weight="900" fill="#5C3600">片头名牌</text>
      </g>
      <g class="sa6-bead b2">
        <rect x="255" y="48" width="102" height="52" rx="26" fill="#FF8599" ${S}/>
        <text x="306" y="80" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">彩珠 1</text>
      </g>
      <g class="sa6-bead b3">
        <rect x="383" y="48" width="102" height="52" rx="26" fill="#70C5FF" ${S}/>
        <text x="434" y="80" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">彩珠 2</text>
      </g>
      <g class="sa6-bead b4">
        <rect x="511" y="48" width="102" height="52" rx="26" fill="#5FE0C8" ${S}/>
        <text x="562" y="80" text-anchor="middle" font-size="16" font-weight="900" fill="#064D45">彩珠 3</text>
      </g>
      <circle cx="662" cy="74" r="24" fill="#C49CFF" ${S}/>
      <text x="662" y="81" text-anchor="middle" font-size="22" font-weight="900" fill="#FFFFFF">♫</text>

      <!-- Cinema Screen Frame -->
      <rect x="130" y="132" width="540" height="248" rx="26" fill="#3A2B26" ${S}/>
      <rect x="150" y="148" width="500" height="214" rx="18" fill="#E8FAFF"/>
      <ellipse cx="400" cy="340" rx="185" ry="22" fill="#C8F5D8"/>
      <g transform="translate(335,260) scale(0.9)">${bearSvg('#FF6B81', '#FFF3DF', '#DFA36E')}</g>
      <g class="sa-twinkle">${starSvg(445, 198, 0.72, '#FFE066')}</g>

      <!-- Golden Trophy -->
      <g class="sa6-trophy" transform="translate(490,228)">
        <path d="M-24 0 H24 L18 42 C14 54 -14 54 -18 42 Z" fill="#FFD94A" ${S}/>
        <path d="M-24 8 C-38 8 -38 28 -20 30" fill="none" stroke="#4E342E" stroke-width="3.2"/>
        <path d="M24 8 C38 8 38 28 20 30" fill="none" stroke="#4E342E" stroke-width="3.2"/>
        <rect x="-8" y="50" width="16" height="18" fill="#FFB830" ${S}/>
        <rect x="-22" y="68" width="44" height="14" rx="5" fill="#FF8C42" ${S}/>
      </g>

      <!-- Parting Velvet Curtains -->
      <g class="sa6-curtain-l">
        <path d="M150 148 H402 V362 H150 Z" fill="#FF6B81" stroke="#4E342E" stroke-width="2.5"/>
        <path d="M210 148 V362 M275 148 V362 M340 148 V362" stroke="#D9455D" stroke-width="4" opacity="0.55"/>
      </g>
      <g class="sa6-curtain-r">
        <path d="M398 148 H650 V362 H398 Z" fill="#FF6B81" stroke="#4E342E" stroke-width="2.5"/>
        <path d="M460 148 V362 M525 148 V362 M590 148 V362" stroke="#D9455D" stroke-width="4" opacity="0.55"/>
      </g>

      ${sparkDot(92, 210, '#FFB830', '')}
      ${sparkDot(712, 224, '#FF6B81', 'd2')}
      ${sparkDot(400, 114, '#FFE066', 'd3')}
      <text class="sa-hide-compact" x="400" y="422" text-anchor="middle" font-size="16" font-weight="900" fill="#B04B00">第 6 步：串起动画项链，家庭星光首映领奖啦！</text>
    </svg>`;
  }

  const RENDERERS = {
    1: scene1Svg,
    2: scene2Svg,
    3: scene3Svg,
    4: scene4Svg,
    5: scene5Svg,
    6: scene6Svg
  };

  function render(stepNum, options) {
    const n = Math.max(1, Math.min(6, Number(stepNum) || 1));
    const compact = options && options.compact ? ' is-compact' : '';
    const svg = (RENDERERS[n] || scene1Svg)();
    return `
      <div class="step-anim-stage step-anim-s${n}${compact}" data-anim-step="${n}">
        ${svg}
        <svg class="sa-burst-layer" viewBox="0 0 800 450" aria-hidden="true">
          ${sparkDot(190, 110, '#FFE066', '')}
          ${sparkDot(610, 105, '#FF7D91', '')}
          ${sparkDot(150, 320, '#45AAF2', '')}
          ${sparkDot(650, 325, '#2BCBBA', '')}
          <circle cx="400" cy="225" r="140" fill="none" stroke="#FFE066" stroke-width="8" stroke-dasharray="16 18" opacity="0.85"/>
        </svg>
      </div>
    `;
  }

  function replay(containerEl) {
    if (!containerEl) return;
    const stage = containerEl.classList.contains('step-anim-stage')
      ? containerEl
      : containerEl.querySelector('.step-anim-stage');
    if (!stage) return;
    const clone = stage.cloneNode(true);
    stage.parentNode.replaceChild(clone, stage);
  }

  function triggerBurst(containerEl) {
    if (!containerEl) return;
    const stage = containerEl.classList.contains('step-anim-stage')
      ? containerEl
      : containerEl.querySelector('.step-anim-stage');
    if (!stage) return;
    stage.classList.remove('bursting');
    void stage.offsetWidth;
    stage.classList.add('bursting');
    setTimeout(() => stage.classList.remove('bursting'), 780);
  }

  window.StepAnimations = {
    STEPS_META,
    render,
    replay,
    triggerBurst
  };
})();

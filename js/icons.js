// ============================================================================
// 《魔法小导演》专属定制糖果绘本风 SVG 图标库 (Kawaii Pastel Glossy Icons)
// 统一暖可可描边 (#4E342E) + 马卡龙立体渐变 + 可爱高光点缀，彻底告别生硬系统 Emoji
// ============================================================================
(function () {
  const S = 'stroke="#4E342E" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';

  const ICONS = {
    clapper: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="6" y="18" width="36" height="24" rx="7" fill="#FF7D91" ${S}/>
      <path d="M8 18 L40 12 L42 18 L10 24 Z" fill="#FFE066" ${S}/>
      <path d="M16 16 L20 22 M26 14 L30 20 M35 13 L38 18" ${S}/>
      <polygon points="24,23 26.4,28 31.8,28.6 27.6,32.2 28.8,37.4 24,34.6 19.2,37.4 20.4,32.2 16.2,28.6 21.6,28" fill="#FFF2A6" stroke="#4E342E" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="13" cy="24" rx="2.5" ry="1.4" fill="#fff" opacity="0.65"/>
    </svg>`,

    home: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M10 22 V39 C10 41 11.5 42 13.5 42 H34.5 C36.5 42 38 41 38 39 V22 Z" fill="#FFF3D1" ${S}/>
      <path d="M5 24 L24 8 L43 24" fill="#FF8599" ${S}/>
      <path d="M19 42 V30 C19 27.5 21 26 24 26 C27 26 29 27.5 29 30 V42 Z" fill="#70C5FF" ${S}/>
      <circle cx="24" cy="18" r="3" fill="#FFE680" stroke="#4E342E" stroke-width="2"/>
      <circle cx="26.2" cy="34.5" r="1.4" fill="#FFF3D1"/>
    </svg>`,

    rainbow: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M7 33 A17 17 0 0 1 41 33" stroke="#FF7D91" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M12 33 A12 12 0 0 1 36 33" stroke="#FFD65C" stroke-width="5" stroke-linecap="round"/>
      <path d="M17 33 A7 7 0 0 1 31 33" stroke="#5FE0C8" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M5 35 C5 31 8.5 29 12 30 C13.5 27 18 27 19.5 30 C22 30 23.5 32 23.5 35 C23.5 37.5 21.5 39 19 39 H9 C6.5 39 5 37.5 5 35 Z" fill="#FFFFFF" ${S}/>
      <path d="M25 35 C25 31.5 28 29.5 31 30.5 C32.5 27.5 37 27.5 38.5 30.5 C41 30.5 43 32.5 43 35 C43 37.5 41 39 38.5 39 H29 C26.5 39 25 37.5 25 35 Z" fill="#FFFFFF" ${S}/>
    </svg>`,

    map: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M6 12 L18 8 L30 13 L42 9 V36 L30 40 L18 35 L6 39 Z" fill="#FFEFA8" ${S}/>
      <path d="M18 8 V35 M30 13 V40" stroke="#D9A84E" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="M12 28 Q20 18 26 25 T36 18" stroke="#FF6B81" stroke-width="2.6" stroke-dasharray="4 4" stroke-linecap="round"/>
      <circle cx="35" cy="18" r="4.5" fill="#FF6B81" stroke="#4E342E" stroke-width="2"/>
      <circle cx="35" cy="18" r="1.5" fill="#fff"/>
    </svg>`,

    dress: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M18 10 Q24 15 30 10 L33 17 L29 22 L38 39 C38 41 36 42 34 42 H14 C12 42 10 41 10 39 L19 22 L15 17 Z" fill="#FF92B0" ${S}/>
      <path d="M19 22 H29" stroke="#FFE066" stroke-width="4" stroke-linecap="round"/>
      <circle cx="24" cy="22" r="3" fill="#FFF2A6" stroke="#4E342E" stroke-width="1.8"/>
      <path d="M16 10 L18 7 M32 10 L30 7" ${S}/>
      <circle cx="20" cy="33" r="2" fill="#FFF5F8" opacity="0.8"/>
      <circle cx="28" cy="35" r="2" fill="#FFF5F8" opacity="0.8"/>
    </svg>`,

    lego: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="8" y="17" width="32" height="23" rx="6" fill="#5BC0FF" ${S}/>
      <rect x="13" y="10" width="9" height="7" rx="3" fill="#FFE066" ${S}/>
      <rect x="26" y="10" width="9" height="7" rx="3" fill="#FF8599" ${S}/>
      <ellipse cx="16" cy="24" rx="4" ry="2" fill="#fff" opacity="0.55"/>
      <circle cx="24" cy="30" r="4" fill="#FFF5CC" stroke="#4E342E" stroke-width="2"/>
    </svg>`,

    print: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="14" y="7" width="20" height="12" rx="3" fill="#FFF8E7" ${S}/>
      <rect x="6" y="17" width="36" height="18" rx="6" fill="#4FD8C6" ${S}/>
      <rect x="14" y="28" width="20" height="13" rx="3" fill="#FFFFFF" ${S}/>
      <path d="M18 33 H30 M18 37 H26" stroke="#8C7A70" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="35" cy="23" r="2.2" fill="#FFE066"/>
    </svg>`,

    star: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 5 L29.6 16.8 L42.6 18.6 L33.1 27.6 L35.5 40.5 L24 34.2 L12.5 40.5 L14.9 27.6 L5.4 18.6 L18.4 16.8 Z" fill="#FFD94D" ${S}/>
      <ellipse cx="20" cy="19" rx="3.8" ry="2" transform="rotate(-25 20 19)" fill="#FFFDF0" opacity="0.8"/>
    </svg>`,

    starEmpty: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 5 L29.6 16.8 L42.6 18.6 L33.1 27.6 L35.5 40.5 L24 34.2 L12.5 40.5 L14.9 27.6 L5.4 18.6 L18.4 16.8 Z" fill="#FFF5D1" stroke="#D9A84E" stroke-width="2.6" stroke-linejoin="round"/>
    </svg>`,

    parent: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 41 C24 41 7 31 7 18.5 C7 12.5 11.8 8 17.5 8 C20.8 8 23.2 9.8 24 11.8 C24.8 9.8 27.2 8 30.5 8 C36.2 8 41 12.5 41 18.5 C41 31 24 41 24 41 Z" fill="#B68CFF" ${S}/>
      <circle cx="19" cy="20" r="4" fill="#FFF4CC" stroke="#4E342E" stroke-width="2"/>
      <circle cx="29" cy="22" r="3.2" fill="#FFE0EA" stroke="#4E342E" stroke-width="2"/>
      <path d="M14 29 Q19 25 24 29 M24.5 30 Q29 27 33 30" stroke="#4E342E" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

    edit: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M9 39 L12 28 L32 8 C34 6 37 6 39 8 L40 9 C42 11 42 14 40 16 L20 36 L9 39 Z" fill="#FFE066" ${S}/>
      <path d="M29 11 L37 19" ${S}/>
      <path d="M12 28 L20 36" ${S}/>
      <path d="M32 8 L39 15 L40 16 L36 20 L28 12 Z" fill="#FF8599" stroke="#4E342E" stroke-width="2"/>
      <circle cx="14" cy="14" r="2.2" fill="#FF7D91"/>
      <circle cx="38" cy="34" r="2.5" fill="#5BC0FF"/>
    </svg>`,

    speaker: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M8 19 H16 L27 10 V38 L16 29 H8 C6.5 29 6 28 6 26.5 V21.5 C6 20 6.5 19 8 19 Z" fill="#FFB830" ${S}/>
      <path d="M33 17 Q38 24 33 31" stroke="#FF6B81" stroke-width="3" stroke-linecap="round"/>
      <path d="M38 12 Q45 24 38 36" stroke="#45AAF2" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="12" cy="23" rx="2.5" ry="1.3" fill="#fff" opacity="0.65"/>
    </svg>`,

    rocket: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 6 C32 13 34 24 31 33 H17 C14 24 16 13 24 6 Z" fill="#FF7D91" ${S}/>
      <path d="M16 25 L9 34 L17 32 Z" fill="#FFD65C" ${S}/>
      <path d="M32 25 L39 34 L31 32 Z" fill="#FFD65C" ${S}/>
      <circle cx="24" cy="20" r="5" fill="#9EE8FF" ${S}/>
      <path d="M20 34 Q24 44 28 34 Z" fill="#FFE066" stroke="#E58A14" stroke-width="2"/>
    </svg>`,

    gift: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="8" y="21" width="32" height="21" rx="5" fill="#FF8599" ${S}/>
      <rect x="6" y="15" width="36" height="8" rx="3.5" fill="#FF6B81" ${S}/>
      <rect x="20.5" y="15" width="7" height="27" fill="#FFE066" stroke="#4E342E" stroke-width="2"/>
      <path d="M24 15 C18 7 11 10 14 15 C16 17 24 15 24 15 Z" fill="#FFE066" ${S}/>
      <path d="M24 15 C30 7 37 10 34 15 C32 17 24 15 24 15 Z" fill="#FFE066" ${S}/>
    </svg>`,

    brush: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M36 6 L42 12 L22 32 L16 26 Z" fill="#70C5FF" ${S}/>
      <path d="M16 26 C11 27 8 32 8 39 C15 39 21 37 22 32 Z" fill="#FF7D91" ${S}/>
      <path d="M14 33 C13 35 11 36 10 37" stroke="#FFE066" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="13" cy="13" r="3" fill="#FFE066"/>
      <circle cx="35" cy="34" r="2.5" fill="#5FE0C8"/>
    </svg>`,

    wand: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M8 40 L26 22" stroke="#FFB830" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M8 40 L26 22" stroke="#4E342E" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M31 6 L33.8 13 L41 13.8 L35.5 18.6 L37 26 L31 22 L25 26 L26.5 18.6 L21 13.8 L28.2 13 Z" fill="#FFE066" ${S}/>
      <circle cx="13" cy="14" r="2.5" fill="#FF7D91"/>
      <circle cx="38" cy="34" r="2.5" fill="#45AAF2"/>
      <circle cx="17" cy="24" r="2" fill="#4FD8C6"/>
    </svg>`,

    music: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M19 34 V14 L38 10 V30" ${S}/>
      <path d="M19 19 L38 15" stroke="#B68CFF" stroke-width="4"/>
      <ellipse cx="14.5" cy="34.5" rx="6" ry="4.5" fill="#FF7D91" ${S}/>
      <ellipse cx="33.5" cy="30.5" rx="6" ry="4.5" fill="#45AAF2" ${S}/>
      <circle cx="10" cy="13" r="2.5" fill="#FFE066"/>
    </svg>`,

    popcorn: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="16" cy="16" r="6" fill="#FFF3B0" ${S}/>
      <circle cx="24" cy="12" r="6.5" fill="#FFF8CC" ${S}/>
      <circle cx="32" cy="16" r="6" fill="#FFF3B0" ${S}/>
      <polygon points="10,19 38,19 34,42 14,42" fill="#FFFFFF" ${S}/>
      <polygon points="16,19 22,19 21,42 17,42" fill="#FF6B81"/>
      <polygon points="27,19 33,19 31,42 26,42" fill="#FF6B81"/>
      <polygon points="10,19 38,19 34,42 14,42" fill="none" ${S}/>
    </svg>`,

    trophy: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M13 10 H35 V21 C35 28 30 32 24 32 C18 32 13 28 13 21 Z" fill="#FFD94D" ${S}/>
      <path d="M13 13 H7 C7 21 10 24 13 24" ${S}/>
      <path d="M35 13 H41 C41 21 38 24 35 24" ${S}/>
      <path d="M24 32 V38 M16 42 H32 L30 38 H18 Z" fill="#FFB830" ${S}/>
      <polygon points="24,14 25.8,18 30,18.4 26.8,21.2 27.6,25.2 24,23.2 20.4,25.2 21.2,21.2 18,18.4 22.2,18" fill="#FFF8CC"/>
    </svg>`,

    shield: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 6 L39 12 V23 C39 33 32 39 24 42 C16 39 9 33 9 23 V12 Z" fill="#5FE0C8" ${S}/>
      <path d="M17 24 L22 29 L32 18" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M17 24 L22 29 L32 18" stroke="#0E6B5E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    copy: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="16" y="12" width="22" height="28" rx="5" fill="#9EE0FF" ${S}/>
      <rect x="10" y="7" width="22" height="28" rx="5" fill="#FFFFFF" ${S}/>
      <path d="M15 15 H27 M15 21 H27 M15 27 H23" stroke="#5B9BD5" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    photo: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="6" y="10" width="36" height="28" rx="6" fill="#FFE8A3" ${S}/>
      <circle cx="17" cy="20" r="4" fill="#FF7D91"/>
      <path d="M9 35 L19 24 L26 30 L32 23 L40 35 Z" fill="#5FE0C8" ${S}/>
    </svg>`,

    bulb: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 7 C16 7 11 13 11 20 C11 25 14 28 17 31 V35 H31 V31 C34 28 37 25 37 20 C37 13 32 7 24 7 Z" fill="#FFE066" ${S}/>
      <rect x="18" y="35" width="12" height="6" rx="2.5" fill="#B8C4D4" ${S}/>
      <path d="M20 20 Q24 15 28 20" stroke="#FFFDF0" stroke-width="3" stroke-linecap="round"/>
    </svg>`,

    book: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M7 12 C13 9 19 10 24 13 C29 10 35 9 41 12 V37 C35 34 29 35 24 38 C19 35 13 34 7 37 Z" fill="#FFF3D1" ${S}/>
      <path d="M24 13 V38" ${S}/>
      <path d="M12 19 H19 M12 25 H19 M29 19 H36 M29 25 H36" stroke="#FF8599" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    slides: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="6" y="9" width="36" height="24" rx="5" fill="#E8DCFF" ${S}/>
      <path d="M24 33 V41 M16 41 H32" ${S}/>
      <rect x="12" y="21" width="5" height="7" rx="1.5" fill="#FF7D91"/>
      <rect x="21" y="16" width="5" height="12" rx="1.5" fill="#FFB830"/>
      <rect x="30" y="13" width="5" height="15" rx="1.5" fill="#45AAF2"/>
    </svg>`,

    check: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="18" fill="#4FD8C6" ${S}/>
      <path d="M15 24 L21 30 L33 18" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    sparkle: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M24 5 L28 19 L42 23 L28 27 L24 41 L20 27 L6 23 L20 19 Z" fill="#FFE066" ${S}/>
      <circle cx="37" cy="11" r="3" fill="#FF7D91"/>
      <circle cx="11" cy="36" r="2.5" fill="#5BC0FF"/>
    </svg>`,

    bubble: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="21" cy="25" r="13" fill="#C4EEFF" ${S}/>
      <circle cx="35" cy="14" r="6.5" fill="#FFE0EE" ${S}/>
      <circle cx="35" cy="34" r="4.5" fill="#FFF3B0" ${S}/>
      <ellipse cx="16" cy="20" rx="3.5" ry="2" transform="rotate(-35 16 20)" fill="#fff"/>
    </svg>`,

    xylophone: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="6" y="15" width="8" height="22" rx="3" fill="#FF7D91" ${S}/>
      <rect x="16" y="17" width="8" height="19" rx="3" fill="#FFD65C" ${S}/>
      <rect x="26" y="19" width="8" height="16" rx="3" fill="#5FE0C8" ${S}/>
      <rect x="36" y="21" width="7" height="13" rx="3" fill="#70C5FF" ${S}/>
      <line x1="18" y1="6" x2="29" y2="16" ${S}/>
      <circle cx="30" cy="17" r="3" fill="#FF6B81"/>
    </svg>`,

    party: `<svg viewBox="0 0 48 48" fill="none">
      <polygon points="8,40 16,18 30,32" fill="#FF8599" ${S}/>
      <path d="M26 14 Q32 8 38 12" stroke="#FFB830" stroke-width="3" stroke-linecap="round"/>
      <path d="M31 24 Q38 22 41 28" stroke="#45AAF2" stroke-width="3" stroke-linecap="round"/>
      <circle cx="25" cy="8" r="2.8" fill="#5FE0C8"/>
      <circle cx="40" cy="19" r="2.8" fill="#FF6B81"/>
      <circle cx="36" cy="36" r="2.5" fill="#FFE066"/>
    </svg>`,

    upload: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M12 34 C7.5 34 5 30.5 5 26.5 C5 22.8 7.8 19.8 11.5 19.5 C12.8 13.2 18.2 9 24.5 9 C31.5 9 37 14.2 37.5 21 C40.8 21.6 43 24.3 43 27.6 C43 31.2 40 34 36 34 Z" fill="#C9ECFF" ${S}/>
      <path d="M24 38 V20 M17 26 L24 19 L31 26" stroke="#FF6B81" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    link: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="8" y="19" width="19" height="11" rx="5.5" transform="rotate(-35 17 24)" fill="#A8E6FF" ${S}/>
      <rect x="21" y="18" width="19" height="11" rx="5.5" transform="rotate(-35 30 23)" fill="#FFD6E0" ${S}/>
      <path d="M20 28 L28 20" stroke="#4E342E" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,

    refresh: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="18" fill="#FFF3CC" ${S}/>
      <path d="M33 22 A9.5 9.5 0 1 0 31.5 30" stroke="#45AAF2" stroke-width="3.2" stroke-linecap="round"/>
      <polygon points="35,14 36,24 27,22" fill="#FF6B81" stroke="#4E342E" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,

    download: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="8" y="30" width="32" height="11" rx="5" fill="#9AECE1" ${S}/>
      <path d="M24 8 V27 M16 20 L24 28 L32 20" stroke="#FF6B81" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="34" cy="35.5" r="2" fill="#FFE066"/>
    </svg>`,

    lock: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M16 21 V15 C16 10.5 19.5 7 24 7 C28.5 7 32 10.5 32 15 V21" ${S}/>
      <rect x="10" y="20" width="28" height="21" rx="6" fill="#FFE066" ${S}/>
      <circle cx="24" cy="29" r="3.2" fill="#FF6B81" stroke="#4E342E" stroke-width="2"/>
      <path d="M24 32 V36" ${S}/>
    </svg>`,

    folder: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M6 15 C6 12.5 8 11 10.5 11 H19 L23 15 H37.5 C40 15 42 17 42 19.5 V35.5 C42 38 40 40 37.5 40 H10.5 C8 40 6 38 6 35.5 Z" fill="#FFD97D" ${S}/>
      <path d="M6 21 H42" stroke="#E5A22E" stroke-width="2.2"/>
    </svg>`,

    plus: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="17" fill="#5FE0C8" ${S}/>
      <path d="M24 15 V33 M15 24 H33" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
    </svg>`,

    trash: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M10 15 H38" ${S}/>
      <path d="M18 15 V10 C18 9 19 8 20 8 H28 C29 8 30 9 30 10 V15" ${S}/>
      <path d="M13 15 L15 39 C15.2 40.5 16.5 41.5 18 41.5 H30 C31.5 41.5 32.8 40.5 33 39 L35 15 Z" fill="#FFB3C1" ${S}/>
      <path d="M20 22 V34 M28 22 V34" stroke="#B82A46" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    telescope: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M10 24 L34 12 L39 22 L15 34 Z" fill="#70C5FF" ${S}/>
      <path d="M31 11 L36 9 L41 19 L36 21 Z" fill="#FFE066" ${S}/>
      <path d="M24 29 L18 41 M24 29 L30 41 M24 29 V41" ${S}/>
      <circle cx="14" cy="11" r="2.5" fill="#FF7D91"/>
    </svg>`,

    toolbox: `<svg viewBox="0 0 48 48" fill="none">
      <path d="M17 17 V12 C17 10.5 18.5 9 20 9 H28 C29.5 9 31 10.5 31 12 V17" ${S}/>
      <rect x="6" y="17" width="36" height="23" rx="6" fill="#C49CFF" ${S}/>
      <path d="M6 27 H42" ${S}/>
      <rect x="20" y="23" width="8" height="7" rx="2" fill="#FFE066" ${S}/>
    </svg>`,

    mic: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="17" y="7" width="14" height="21" rx="7" fill="#FF8599" ${S}/>
      <path d="M19 14 H29 M19 19 H29" stroke="#FFF4F6" stroke-width="2" stroke-linecap="round"/>
      <path d="M11 22 C11 29.5 16.8 35 24 35 C31.2 35 37 29.5 37 22" ${S}/>
      <path d="M24 35 V41 M17 41 H31" ${S}/>
      <circle cx="38" cy="11" r="2.2" fill="#FFE066"/>
    </svg>`,

    play: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="18" fill="#FF7D91" ${S}/>
      <path d="M19.5 15.5 L34 24 L19.5 32.5 Z" fill="#FFF8E7" ${S}/>
      <ellipse cx="17" cy="14" rx="4" ry="2" transform="rotate(-25 17 14)" fill="#FFFFFF" opacity="0.6"/>
    </svg>`,

    pause: `<svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="18" fill="#FFD97D" ${S}/>
      <rect x="16.5" y="15.5" width="5.5" height="17" rx="2.5" fill="#4E342E"/>
      <rect x="26" y="15.5" width="5.5" height="17" rx="2.5" fill="#4E342E"/>
      <ellipse cx="17" cy="13.5" rx="4" ry="1.8" transform="rotate(-25 17 13.5)" fill="#FFFFFF" opacity="0.65"/>
    </svg>`,

    film: `<svg viewBox="0 0 48 48" fill="none">
      <rect x="7" y="11" width="34" height="26" rx="6" fill="#9EE8FF" ${S}/>
      <rect x="13" y="15" width="22" height="18" rx="3" fill="#FFF9E6" ${S}/>
      <path d="M21 19.5 L29.5 24 L21 28.5 Z" fill="#FF6B81" stroke="#4E342E" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="10" cy="17" r="1.5" fill="#4E342E"/><circle cx="10" cy="24" r="1.5" fill="#4E342E"/><circle cx="10" cy="31" r="1.5" fill="#4E342E"/>
      <circle cx="38" cy="17" r="1.5" fill="#4E342E"/><circle cx="38" cy="24" r="1.5" fill="#4E342E"/><circle cx="38" cy="31" r="1.5" fill="#4E342E"/>
    </svg>`
  };

  function render(name, sizeClass) {
    const svg = ICONS[name] || ICONS.sparkle;
    const cls = sizeClass ? `k-icon ${sizeClass}` : 'k-icon';
    return `<span class="${cls}" aria-hidden="true">${svg}</span>`;
  }

  window.KawaiiIcons = { ICONS, render };
})();

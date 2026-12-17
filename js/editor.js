// ============================================================================
// 《魔法小导演》全内容可视化编辑器 (Visual CMS + 图片替换 + Coze 发布导出)
// ============================================================================
(function () {
  let editMode = false;
  let drawerOpen = false;
  let activeTab = 'home';
  let selectedStageIdx = 0;
  let selectedStoryIdx = 0;
  let modalImgPath = '';
  let modalImgLabel = '';
  let modalAudioPath = '';
  let modalAudioLabel = '';
  let modalAudioFallbackPath = '';
  let mediaRecorder = null;
  let recStream = null;
  let recChunks = [];
  let recTimer = null;
  let recSeconds = 0;

  function app() {
    return window.CoursewareApp;
  }

  function escAttr(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function ki(name, sz) {
    return window.KawaiiIcons ? window.KawaiiIcons.render(name, sz || 'k-xs') : '';
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-static-ic]').forEach(el => {
      el.innerHTML = ki(el.dataset.staticIc, el.dataset.sz || 'k-xs');
    });
  }

  // ==================== INLINE TEXT EDITING ====================
  function syncInlineEditables() {
    const nodes = document.querySelectorAll('[data-edit-path]');
    nodes.forEach(node => {
      if (editMode) {
        node.setAttribute('contenteditable', 'true');
        node.setAttribute('spellcheck', 'false');
        if (!node.dataset.edBound) {
          node.dataset.edBound = '1';
          node.addEventListener('click', (e) => {
            if (editMode) e.stopPropagation();
          });
          node.addEventListener('blur', () => {
            if (!editMode) return;
            const path = node.dataset.editPath;
            const newVal = node.innerText.replace(/\r\n/g, '\n');
            app().setByPath(path, newVal);
            // Re-sync drawer & derived prompts cleanly without losing UX flow
            if (drawerOpen) renderDrawerBody();
            app().showToast('✅ 文字修改已实时保存！');
          });
        }
      } else {
        node.removeAttribute('contenteditable');
      }
    });
  }

  // ==================== EDIT MODE & DRAWER CONTROLS ====================
  function enterEditMode(openDrawerToo) {
    editMode = true;
    document.body.classList.add('edit-mode-active');
    app().renderAll();
    if (openDrawerToo) openDrawer();
    else syncInlineEditables();
    app().showToast('✏️ 已开启自由编辑模式：直接点网页改字/换图，或用右侧总控台！');
  }

  function exitEditMode() {
    editMode = false;
    closeDrawer();
    document.body.classList.remove('edit-mode-active');
    app().renderAll();
    app().showToast('✅ 已退出编辑模式，当前修改已自动保存！');
  }

  function toggleEditMode() {
    if (editMode) exitEditMode();
    else enterEditMode(true);
  }

  function secretUnlock() {
    if (!editMode) enterEditMode(true);
    else openDrawer();
  }

  function openDrawer(tab) {
    if (tab) activeTab = tab;
    drawerOpen = true;
    const drawer = document.getElementById('editor-drawer');
    if (drawer) drawer.classList.add('open');
    document.body.classList.add('drawer-open');
    renderDrawerTabs();
    renderDrawerBody();
  }

  function closeDrawer() {
    drawerOpen = false;
    const drawer = document.getElementById('editor-drawer');
    if (drawer) drawer.classList.remove('open');
    document.body.classList.remove('drawer-open');
  }

  function audioSlotRowHtml(audioPath, label, fallbackTextPath) {
    const val = String(app().getByPath(audioPath) || '').trim();
    const isCustom = Boolean(val);
    return `
      <div class="ed-audio-row">
        <div class="ed-audio-meta">
          <strong>${escHtml(label)}</strong>
          <span class="ed-audio-badge ${isCustom ? 'custom' : ''}">${isCustom ? '已上传自定义语音' : '默认系统朗读'}</span>
        </div>
        <div class="ed-row-inline" style="gap:6px;">
          <button type="button" class="ed-btn ed-btn-soft" style="padding:5px 10px;font-size:12px;" onclick="window.CoursewareEditor.previewAudioSlot('${escAttr(audioPath)}', '${escAttr(fallbackTextPath || '')}', this)">${ki('speaker', 'k-xs')}试听</button>
          <button type="button" class="ed-btn ed-btn-primary" style="padding:5px 10px;font-size:12px;" onclick="window.CoursewareEditor.openAudioModal('${escAttr(audioPath)}', '${escAttr(label)}', '${escAttr(fallbackTextPath || '')}')">${ki('mic', 'k-xs')}${isCustom ? '更换语音' : '上传语音'}</button>
        </div>
      </div>
    `;
  }

  function switchTab(tab) {
    activeTab = tab;
    if (tab === 'home') app().goView('home', false);
    else if (tab === 'warmup') app().goView('warmup', false);
    else if (tab === 'stages') app().goStep(selectedStageIdx + 1, false);
    renderDrawerTabs();
    renderDrawerBody();
  }

  function renderDrawerTabs() {
    const k = (name) => (window.KawaiiIcons ? window.KawaiiIcons.render(name, 'k-xs') : '');
    const tabs = [
      { id: 'home', icon: 'home', label: '首页导航' },
      { id: 'warmup', icon: 'rainbow', label: '主角热身' },
      { id: 'stages', icon: 'clapper', label: '6关文案' },
      { id: 'stories', icon: 'book', label: '故事库' },
      { id: 'styles', icon: 'dress', label: '画风积木' },
      { id: 'publish', icon: 'rocket', label: '图库发布' }
    ];
    const el = document.getElementById('drawer-tabs');
    if (!el) return;
    el.innerHTML = tabs.map(t => `
      <button type="button" class="drawer-tab-btn ${activeTab === t.id ? 'active' : ''}" style="display:inline-flex;align-items:center;justify-content:center;gap:5px;" onclick="window.CoursewareEditor.switchTab('${t.id}')">${k(t.icon)}<span>${t.label}</span></button>
    `).join('');
  }

  // ==================== FIELD BINDING HELPERS ====================
  function onFieldChange(path, val, rerenderAll) {
    app().setByPath(path, val);
    if (rerenderAll !== false) app().renderAll();
  }

  function fieldInput(label, path, multiline) {
    const val = app().getByPath(path);
    const safeVal = val == null ? '' : String(val);
    if (multiline) {
      return `
        <div class="ed-field">
          <label>${escHtml(label)}</label>
          <textarea oninput="window.CoursewareEditor.onFieldChange('${escAttr(path)}', this.value, true)">${escHtml(safeVal)}</textarea>
        </div>
      `;
    }
    return `
      <div class="ed-field">
        <label>${escHtml(label)}</label>
        <input type="text" value="${escAttr(safeVal)}" oninput="window.CoursewareEditor.onFieldChange('${escAttr(path)}', this.value, true)" />
      </div>
    `;
  }

  // ==================== RENDER 6 STUDIO TABS ====================
  function renderDrawerBody() {
    const body = document.getElementById('drawer-body');
    if (!body) return;
    const data = app().getData();

    if (activeTab === 'home') {
      const navRows = data.nav.map((n, idx) => `
        <div class="ed-mini-card">
          <div class="ed-row-inline" style="margin-bottom:6px;">
            <input type="text" value="${escAttr(n.label)}" style="flex:1;padding:6px 9px;border:1.5px solid #E2D5F5;border-radius:8px;font-size:13px;" oninput="window.CoursewareEditor.onFieldChange('nav.${idx}.label', this.value, true)" />
            <label class="ed-checkbox-row" style="font-size:12px;">
              <input type="checkbox" ${n.visible !== false ? 'checked' : ''} onchange="window.CoursewareEditor.onFieldChange('nav.${idx}.visible', this.checked, true)" /> 显示
            </label>
          </div>
          <div style="font-size:11.5px;color:#827099;">跳转目标：${escHtml(n.target)}（类型：${escHtml(n.action)}）</div>
        </div>
      `).join('');

      body.innerHTML = `
        <div class="ed-tip-note" style="display:flex;align-items:flex-start;gap:7px;">${ki('bulb', 'k-sm')}<span>提示：这里改完实时生效！也可以直接点击左边网页上的任意文字进行所见即所得修改。</span></div>
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('clapper', 'k-sm')}网站名称与顶部栏</span></h4>
          ${fieldInput('网页浏览器标题', 'meta.pageTitle')}
          ${fieldInput('品牌主标题', 'meta.brandName')}
          ${fieldInput('品牌副标题', 'meta.brandSub')}
          ${fieldInput('页脚版权文字', 'meta.footerText')}
        </div>
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('map', 'k-sm')}导航栏菜单控制</span></h4>
          ${navRows}
        </div>
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('star', 'k-sm')}首页头图与开场文案</span></h4>
          <div class="ed-field">
            <label>首页封面大图</label>
            <button type="button" class="ed-btn ed-btn-soft ed-btn-full" onclick="window.CoursewareEditor.openImageModal('hero.coverImage', '首页封面大图')">${ki('photo', 'k-xs')}<span>更换首页封面大图</span></button>
          </div>
          ${fieldInput('左上角气泡标签', 'hero.ribbon')}
          ${fieldInput('主标题前半句', 'hero.titlePrefix')}
          ${fieldInput('主标题彩色高亮词', 'hero.titleHighlight')}
          ${fieldInput('主标题后半句', 'hero.titleSuffix')}
          ${fieldInput('首页副标题', 'hero.subtitle', true)}
          ${fieldInput('主按钮文字', 'hero.ctaPrimary')}
          ${fieldInput('语音欢迎按钮文字', 'hero.ctaSpeak')}
          ${fieldInput('语音欢迎朗读稿', 'hero.welcomeSpeech', true)}
          ${audioSlotRowHtml('hero.welcomeAudio', '封面欢迎自定义语音', 'hero.welcomeSpeech')}
        </div>
      `;
    } else if (activeTab === 'warmup') {
      const mascotCards = data.warmup.mascots.map((m, idx) => `
        <div class="ed-mini-card">
          <div class="ed-row-inline" style="justify-content:space-between;margin-bottom:8px;">
            <strong>小伙伴 ${idx + 1}：${escHtml(m.name)}</strong>
            <button type="button" class="ed-btn ed-btn-soft" style="padding:5px 10px;font-size:12px;" onclick="window.CoursewareEditor.openImageModal('warmup.mascots.${idx}.avatar', '头像：${escAttr(m.name)}')">${ki('photo', 'k-xs')}换头像</button>
          </div>
          ${fieldInput('昵称', `warmup.mascots.${idx}.name`)}
          ${fieldInput('角色定位', `warmup.mascots.${idx}.role`)}
          ${fieldInput('简介', `warmup.mascots.${idx}.bio`, true)}
          ${audioSlotRowHtml(`warmup.mascots.${idx}.audio`, `打招呼语音：${m.name}`, `warmup.mascots.${idx}.bio`)}
        </div>
      `).join('');

      body.innerHTML = `
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('rainbow', 'k-sm')}三位卡通小伙伴</span></h4>
          ${fieldInput('热身区总标题', 'warmup.heading')}
          ${fieldInput('热身区语音朗读稿', 'warmup.speech', true)}
          ${audioSlotRowHtml('warmup.audio', '课前热身总语音', 'warmup.speech')}
          ${mascotCards}
        </div>
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('clapper', 'k-sm')}第 0 课手翻书魔术文案</span></h4>
          ${fieldInput('魔术 1 标题', 'warmup.flipbook.title')}
          ${fieldInput('右侧提示标签', 'warmup.flipbook.tag')}
          ${fieldInput('说明文字', 'warmup.flipbook.desc', true)}
          ${fieldInput('画纸 1 标签', 'warmup.flipbook.frame1Label')}
          ${fieldInput('画纸 2 标签', 'warmup.flipbook.frame2Label')}
        </div>
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('sparkle', 'k-sm')}破冰对比游戏文案与图片</span></h4>
          ${fieldInput('魔术 2 标题', 'warmup.icebreaker.title')}
          ${fieldInput('糊涂话示例', 'warmup.icebreaker.sillyQuote')}
          ${fieldInput('魔法咒语示例', 'warmup.icebreaker.goodQuote')}
          <button type="button" class="ed-btn ed-btn-soft ed-btn-full" style="margin-bottom:8px;" onclick="window.CoursewareEditor.openImageModal('warmup.icebreaker.goodImage', '破冰对比图')">${ki('photo', 'k-xs')}更换破冰示范小熊图</button>
        </div>
      `;
    } else if (activeTab === 'stages') {
      const stageOpts = data.stages.map((st, idx) => `<option value="${idx}" ${idx === selectedStageIdx ? 'selected' : ''}>第 ${st.num} 关：${escHtml(st.tabName)}</option>`).join('');
      const st = data.stages[selectedStageIdx];
      const tipsHtml = (st.parentTips || []).map((tip, tIdx) => `
        <div class="ed-mini-card">
          ${fieldInput(`锦囊卡片 ${tIdx + 1} 标题`, `stages.${selectedStageIdx}.parentTips.${tIdx}.title`)}
          ${fieldInput(`锦囊卡片 ${tIdx + 1} 内容`, `stages.${selectedStageIdx}.parentTips.${tIdx}.body`, true)}
        </div>
      `).join('');

      let extraFields = '';
      if (st.num === 3) {
        extraFields = `
          <div class="ed-group">
            <h4>🖍️ 第 3 关涂鸦变大片卡片</h4>
            ${fieldInput('卡片标题', 'stages.2.doodleTitle')}
            ${fieldInput('玩法说明', 'stages.2.doodleDesc', true)}
          </div>
        `;
      } else if (st.num === 6) {
        extraFields = `
          <div class="ed-group">
            <h4>🛡️ 安全约定与奖状文案</h4>
            ${fieldInput('安全模块标题', 'stages.5.safetyTitle')}
            ${fieldInput('安全约定 1', 'stages.5.safetyLine1', true)}
            ${fieldInput('安全约定 2', 'stages.5.safetyLine2', true)}
            ${fieldInput('奖状标题', 'stages.5.certTitle')}
            ${fieldInput('奖状底部金句', 'stages.5.certMotto')}
          </div>
        `;
      }

      body.innerHTML = `
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('map', 'k-sm')}选择要编辑的关卡</span></h4>
          <div class="ed-field">
            <select onchange="window.CoursewareEditor.selectEditorStage(Number(this.value))">${stageOpts}</select>
          </div>
          <button type="button" class="ed-btn ed-btn-soft ed-btn-full" onclick="window.CoursewareApp.goStep(${st.num}, true)">${ki('rocket', 'k-xs')}跳转到第 ${st.num} 关实时预览</button>
        </div>
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('clapper', 'k-sm')}第 ${st.num} 关主文案与插画</span></h4>
          <button type="button" class="ed-btn ed-btn-coral ed-btn-full" style="margin-bottom:10px;" onclick="window.CoursewareEditor.openImageModal('stages.${selectedStageIdx}.image', '第 ${st.num} 关插画')">${ki('photo', 'k-xs')}更换第 ${st.num} 关大插画</button>
          ${fieldInput('地图导航短名', `stages.${selectedStageIdx}.tabName`)}
          ${fieldInput('顶部徽章文字', `stages.${selectedStageIdx}.badge`)}
          ${fieldInput('关卡大标题', `stages.${selectedStageIdx}.title`)}
          ${fieldInput('语音朗读逐字稿', `stages.${selectedStageIdx}.speech`, true)}
          ${audioSlotRowHtml(`stages.${selectedStageIdx}.audio`, `第 ${st.num} 关自定义配音`, `stages.${selectedStageIdx}.speech`)}
          ${fieldInput('比喻标题', `stages.${selectedStageIdx}.metaphorTitle`)}
          ${fieldInput('比喻正文', `stages.${selectedStageIdx}.metaphorBody`, true)}
          ${fieldInput('卡通对话引导句', `stages.${selectedStageIdx}.kidQuote`, true)}
          ${fieldInput('底部通关按钮文字', `stages.${selectedStageIdx}.completeBtn`)}
        </div>
        ${extraFields}
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('parent', 'k-sm')}本关家长辅导锦囊</span></h4>
          ${fieldInput('锦囊折叠栏标题', `stages.${selectedStageIdx}.parentTitle`)}
          ${tipsHtml}
        </div>
      `;
    } else if (activeTab === 'stories') {
      if (selectedStoryIdx >= data.stories.length) selectedStoryIdx = 0;
      const storyOpts = data.stories.map((s, idx) => `<option value="${idx}" ${idx === selectedStoryIdx ? 'selected' : ''}>${escHtml(s.tabLabel || s.title)}</option>`).join('');
      const st = data.stories[selectedStoryIdx];

      body.innerHTML = `
        <div class="ed-group">
          <h4>
            <span style="display:inline-flex;align-items:center;gap:6px;">${ki('book', 'k-sm')}管理全站故事库（共 ${data.stories.length} 个）</span>
            <button type="button" class="ed-btn ed-btn-mint" style="padding:5px 10px;font-size:12px;" onclick="window.CoursewareEditor.addNewStory()">${ki('plus', 'k-xs')}新增故事</button>
          </h4>
          <div class="ed-field">
            <select onchange="window.CoursewareEditor.selectEditorStory(Number(this.value))">${storyOpts}</select>
          </div>
          <div class="ed-row-inline">
            <button type="button" class="ed-btn ed-btn-soft" style="flex:1;" onclick="window.CoursewareApp.selectStory('${escAttr(st.key)}', true)">${ki('sparkle', 'k-xs')}在页面激活此故事</button>
            ${data.stories.length > 1 ? `<button type="button" class="ed-btn ed-btn-danger" onclick="window.CoursewareEditor.deleteStory(${selectedStoryIdx})">${ki('trash', 'k-xs')}删除</button>` : ''}
          </div>
        </div>
        <div class="ed-group">
          <h4>🍱 基本信息与三格小餐盘</h4>
          ${fieldInput('按钮显示名（带图标）', `stories.${selectedStoryIdx}.tabLabel`)}
          ${fieldInput('动画片名称', `stories.${selectedStoryIdx}.title`)}
          ${fieldInput('第 1 格：遇见', `stories.${selectedStoryIdx}.b1`, true)}
          ${fieldInput('第 2 格：冒险', `stories.${selectedStoryIdx}.b2`, true)}
          ${fieldInput('第 3 格：欢呼结局', `stories.${selectedStoryIdx}.b3`, true)}
          ${fieldInput('第 1 关故事咒语', `stories.${selectedStoryIdx}.prompt1`, true)}
        </div>
        <div class="ed-group">
          <h4>🪪 主角身份证与变身照</h4>
          ${fieldInput('招牌记号 1', `stories.${selectedStoryIdx}.idChips.0`)}
          ${fieldInput('招牌记号 2', `stories.${selectedStoryIdx}.idChips.1`)}
          ${fieldInput('招牌记号 3', `stories.${selectedStoryIdx}.idChips.2`)}
          ${fieldInput('第 2 关变身照提示词主体', `stories.${selectedStoryIdx}.portraitBase`, true)}
        </div>
        <div class="ed-group">
          <h4>🖼️ 第 3 关 3 张画卡 + 第 4 关动作 + 第 5 关配音</h4>
          ${[0, 1, 2].map(i => `
            <div class="ed-mini-card">
              <strong>镜头 ${i + 1}</strong>
              ${fieldInput(`画卡 ${i + 1} 标题`, `stories.${selectedStoryIdx}.shots.${i}.t`)}
              ${fieldInput(`画卡 ${i + 1} 提示词`, `stories.${selectedStoryIdx}.shots.${i}.p`, true)}
              ${fieldInput(`镜头 ${i + 1} 动动咒语`, `stories.${selectedStoryIdx}.motions.${i}.p`, true)}
              ${fieldInput(`镜头 ${i + 1} 配音角色`, `stories.${selectedStoryIdx}.voices.${i}.role`)}
              ${fieldInput(`镜头 ${i + 1} 配音台词`, `stories.${selectedStoryIdx}.voices.${i}.line`)}
              ${audioSlotRowHtml(`stories.${selectedStoryIdx}.voices.${i}.audio`, `镜头 ${i + 1} 配音录音`, `stories.${selectedStoryIdx}.voices.${i}.line`)}
              ${fieldInput(`第 6 关彩珠 ${i + 1} 标签`, `stories.${selectedStoryIdx}.beads.${i}`)}
            </div>
          `).join('')}
          ${fieldInput('第 5 关背景音乐咒语', `stories.${selectedStoryIdx}.music`, true)}
        </div>
      `;
    } else if (activeTab === 'styles') {
      const styleCards = data.styles.map((stl, idx) => `
        <div class="ed-mini-card">
          <div class="ed-row-inline" style="justify-content:space-between;margin-bottom:8px;">
            <strong>${escHtml(stl.name)}</strong>
            <button type="button" class="ed-btn ed-btn-soft" style="padding:5px 10px;font-size:12px;" onclick="window.CoursewareEditor.openImageModal('styles.${idx}.image', '画风图：${escAttr(stl.name)}')">${ki('photo', 'k-xs')}换示范图</button>
          </div>
          ${fieldInput('风格名称', `styles.${idx}.name`)}
          ${fieldInput('给孩子的比喻说明', `styles.${idx}.desc`)}
          ${fieldInput('AI 生图风格后缀咒语', `styles.${idx}.prompt`, true)}
          ${fieldInput('涂鸦变立体专属咒语', `styles.${idx}.doodlePrompt`, true)}
        </div>
      `).join('');

      const legoSection = (part, title) => `
        <div class="ed-group">
          <h4>
            <span>${title}</span>
            <button type="button" class="ed-btn ed-btn-mint" style="padding:4px 10px;font-size:12px;" onclick="window.CoursewareEditor.addLegoChip('${part}')">${ki('plus', 'k-xs')}新增积木</button>
          </h4>
          ${(data.lego[part] || []).map((chip, idx) => `
            <div class="ed-mini-card">
              <div class="ed-row-inline" style="margin-bottom:6px;">
                <input type="text" value="${escAttr(chip.label)}" placeholder="按钮名称" style="flex:1;padding:6px 8px;border:1.5px solid #E2D5F5;border-radius:8px;font-size:13px;" oninput="window.CoursewareEditor.onFieldChange('lego.${part}.${idx}.label', this.value, true)" />
                ${data.lego[part].length > 1 ? `<button type="button" class="ed-btn ed-btn-danger" style="padding:5px 9px;font-size:12px;" onclick="window.CoursewareEditor.deleteLegoChip('${part}', ${idx})">删</button>` : ''}
              </div>
              <input type="text" value="${escAttr(chip.val)}" placeholder="拼接进咒语的实际文本" style="width:100%;padding:6px 8px;border:1.5px solid #E2D5F5;border-radius:8px;font-size:12.5px;" oninput="window.CoursewareEditor.onFieldChange('lego.${part}.${idx}.val', this.value, true)" />
            </div>
          `).join('')}
        </div>
      `;

      body.innerHTML = `
        <div class="ed-group">
          <h4>👗 四大动画画风管理</h4>
          ${styleCards}
        </div>
        ${legoSection('who', '🟥 积木 1：主角词库')}
        ${legoSection('where', '🟨 积木 2：地点词库')}
        ${legoSection('what', '🟩 积木 3：动作词库')}
      `;
    } else if (activeTab === 'publish') {
      const allImgs = [
        { path: 'hero.coverImage', label: '首页封面大图' },
        { path: 'warmup.mascots.0.avatar', label: '头像：AI点点' },
        { path: 'warmup.mascots.1.avatar', label: '头像：草莓小熊' },
        { path: 'warmup.mascots.2.avatar', label: '头像：棉花糖小兔' },
        { path: 'warmup.icebreaker.goodImage', label: '破冰对比图' },
        ...data.styles.map((s, i) => ({ path: `styles.${i}.image`, label: `画风：${s.name}` })),
        ...data.stages.map((st, i) => ({ path: `stages.${i}.image`, label: `第 ${st.num} 关插画` }))
      ];

      const imgGridHtml = allImgs.map(item => `
        <div class="ed-img-card">
          <img src="${escAttr(app().getByPath(item.path))}" alt="${escAttr(item.label)}" />
          <div class="ed-img-title">${escHtml(item.label)}</div>
          <button type="button" class="ed-btn ed-btn-soft ed-btn-full" style="padding:5px;font-size:12px;" onclick="window.CoursewareEditor.openImageModal('${escAttr(item.path)}', '${escAttr(item.label)}')">${ki('photo', 'k-xs')}更换</button>
        </div>
      `).join('');

      const allAudios = [
        { path: 'hero.welcomeAudio', label: '封面欢迎语（点点欢迎你）', fb: 'hero.welcomeSpeech' },
        { path: 'warmup.audio', label: '课前热身总语音', fb: 'warmup.speech' },
        ...(data.warmup.mascots || []).map((m, i) => ({ path: `warmup.mascots.${i}.audio`, label: `小伙伴打招呼：${m.name}`, fb: `warmup.mascots.${i}.bio` })),
        ...(data.stages || []).map((st, i) => ({ path: `stages.${i}.audio`, label: `第 ${st.num} 关：${st.tabName}`, fb: `stages.${i}.speech` }))
      ];
      const audioListHtml = allAudios.map(item => audioSlotRowHtml(item.path, item.label, item.fb)).join('');

      body.innerHTML = `
        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('rocket', 'k-sm')}Coze 站 / Git 一键发布配置</span></h4>
          <div class="ed-tip-note">
            <strong>如何把你修改好的文字和图片部署到 Coze 站给所有家长看？</strong><br/>
            1. 在这里改好所有文字和图片；<br/>
            2. 点下面 <strong>“导出 courseware-data.js”</strong>，替换项目里的 <code>data/courseware-data.js</code>；<br/>
            3. 执行 <code>git commit &amp; git push</code> 并部署到 Coze 站点，<strong>全网所有访客立刻看到你的定制版！</strong>
          </div>
          <label class="ed-checkbox-row" style="margin-bottom:12px;">
            <input type="checkbox" ${data.meta.hideEditorForVisitors ? 'checked' : ''} onchange="window.CoursewareEditor.onFieldChange('meta.hideEditorForVisitors', this.checked, true)" />
            <span><span style="display:inline-flex;align-items:center;gap:4px;">${ki('lock', 'k-xs')}<strong>部署后对普通访客隐藏顶部“编辑内容”按钮</strong></span><br/><small style="font-weight:600;color:#7B6A94;">（你自己随时可在网址后加 <code>?edit=1</code> 或双击页脚唤出编辑器）</small></span>
          </label>
          <button type="button" class="ed-btn ed-btn-coral ed-btn-full" style="margin-bottom:10px;padding:12px;" onclick="window.CoursewareEditor.exportDataJs()">${ki('download', 'k-sm')}<span>导出 courseware-data.js（覆盖仓库即全网生效）</span></button>
          <div class="ed-row-inline" style="margin-bottom:10px;">
            <button type="button" class="ed-btn ed-btn-primary" style="flex:1;" onclick="window.CoursewareEditor.exportJson()">${ki('download', 'k-xs')}<span>导出 JSON</span></button>
            <label class="ed-btn ed-btn-soft" style="flex:1;margin:0;cursor:pointer;">
              ${ki('folder', 'k-xs')}<span>导入 JSON</span>
              <input type="file" accept=".json" style="display:none;" onchange="window.CoursewareEditor.importJson(this)" />
            </label>
          </div>
          <button type="button" class="ed-btn ed-btn-danger ed-btn-full" onclick="window.CoursewareEditor.confirmResetAll()">${ki('refresh', 'k-xs')}<span>一键恢复全部出厂默认内容</span></button>
        </div>

        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('mic', 'k-sm')}全站 ${allAudios.length} 处主语音一键上传与试听</span></h4>
          <div class="ed-audio-list">${audioListHtml}</div>
        </div>

        <div class="ed-group">
          <h4><span style="display:inline-flex;align-items:center;gap:6px;">${ki('photo', 'k-sm')}全站 15 处图片一键管理总览</span></h4>
          <div class="ed-img-grid">${imgGridHtml}</div>
        </div>
      `;
    }
  }

  // ==================== STORY & LEGO CRUD ====================
  function selectEditorStage(idx) {
    selectedStageIdx = idx;
    app().goStep(idx + 1, false);
    renderDrawerBody();
  }

  function selectEditorStory(idx) {
    selectedStoryIdx = idx;
    renderDrawerBody();
  }

  function addNewStory() {
    const data = app().getData();
    const num = data.stories.length + 1;
    const key = 'custom_' + Date.now();
    data.stories.push({
      key,
      emoji: '🌟',
      tabLabel: `🌟 自定义故事 ${num}`,
      title: `我的神奇新动画 ${num}`,
      b1: '一只戴着小皇冠的奶油小狗，在糖果公园里发现了一把会发光的彩虹钥匙！',
      b2: '小狗和小鸟好朋友一起，坐着大热气球飞到云朵城堡去打开魔法宝箱。',
      b3: '宝箱打开飘出漫天五彩糖果雨，大家开心地跳舞庆祝！',
      prompt1: '你好呀魔法小精灵点点！请你帮我编一个给5岁小朋友听的超可爱小故事，准备做成3张画卡的小动画。主角是：[戴小皇冠的奶油小狗]，想发生[打开云朵城堡魔法宝箱]的好玩事情！',
      idChips: ['① 胖乎乎奶油色小狗', '② 头戴金色迷你小皇冠', '③ 系天蓝色小领结'],
      portraitBase: '正面全身照，一只胖乎乎的奶油色小狗，头戴金色迷你小皇冠，系着天蓝色小领结，大眼睛亮晶晶开心微笑，干净浅黄色背景',
      shots: [
        { t: '🖼️ 画卡 1（🔍 凑近看）', p: '近景特写，戴金色小皇冠的奶油小狗，在糖果公园里惊喜地看着地上发光的彩虹钥匙' },
        { t: '🖼️ 画卡 2（👀 刚刚好）', p: '全身中景，戴小皇冠的奶油小狗坐着彩色大热气球，开心地飞向云朵城堡' },
        { t: '🖼️ 画卡 3（🔭 飞高高看）', p: '开阔远景，云朵城堡前飘下五彩糖果雨，奶油小狗和小伙伴们举起爪子欢呼跳舞' }
      ],
      motions: [
        { label: '👀 镜头 1 动作', cls: 'anim-tilt', p: '小狗开心地眨眨大眼睛摇摇尾巴，低头好奇地看看发光的彩虹钥匙。' },
        { label: '🐾 镜头 2 动作', cls: 'anim-hop', p: '彩色大热气球载着小狗慢悠悠往蓝天白云上升，周围飘过柔软白云。' },
        { label: '🎉 镜头 3 动作', cls: 'anim-spin', p: '天上缓缓飘下彩色糖果和金色星光，小狗开心地跳起来转圈圈欢呼。' },
        { label: '🫧 万能招手动作', cls: 'anim-float', p: '小主角软绵绵地晃动招手微笑，周围小星星闪闪发光。' }
      ],
      voices: [
        { role: '🐶 镜头 1 · 小狗惊喜说', line: '“哇！草地上有一把会发光的彩虹钥匙！”', audio: '' },
        { role: '🎈 镜头 2 · 小狗大喊', line: '“热气球飞高高，去云朵城堡咯！”', audio: '' },
        { role: '🎉 镜头 3 · 一起欢呼', line: '“耶！魔法糖果雨太漂亮啦！”', audio: '' }
      ],
      music: '一首给5岁小朋友听的超开心童话背景音乐，小木琴、八音盒和轻快节奏，阳光活泼，纯音乐无歌词。',
      beads: ['发现彩虹钥匙 (5秒)', '坐热气球出发 (5秒)', '糖果雨欢呼 (5秒)']
    });
    selectedStoryIdx = data.stories.length - 1;
    app().saveData();
    app().selectStory(key, true);
    renderDrawerBody();
  }

  function deleteStory(idx) {
    const data = app().getData();
    if (data.stories.length <= 1) return;
    if (!confirm(`确定删除故事《${data.stories[idx].title}》吗？`)) return;
    data.stories.splice(idx, 1);
    selectedStoryIdx = 0;
    app().saveData();
    app().selectStory(data.stories[0].key, false);
    renderDrawerBody();
    app().showToast('🗑️ 故事已删除');
  }

  function addLegoChip(part) {
    const data = app().getData();
    data.lego[part].push({ label: '✨ 新魔法积木', val: '可爱的新魔法元素' });
    app().saveData();
    app().renderAll();
    renderDrawerBody();
    app().showToast('➕ 已新增积木词，可在下方修改名称和内容！');
  }

  function deleteLegoChip(part, idx) {
    const data = app().getData();
    if (data.lego[part].length <= 1) return;
    data.lego[part].splice(idx, 1);
    app().saveData();
    app().renderAll();
    renderDrawerBody();
  }

  // ==================== IMAGE MODAL (UPLOAD + COMPRESS + URL + RESET) ====================
  function openImageModal(imgPath, label) {
    modalImgPath = imgPath;
    modalImgLabel = label || imgPath;
    const currentSrc = app().getByPath(imgPath) || '';
    document.getElementById('img-modal-title').textContent = `更换图片：${modalImgLabel}`;
    document.getElementById('img-modal-preview').src = currentSrc;
    document.getElementById('img-url-input').value = currentSrc.startsWith('data:') ? '' : currentSrc;
    document.getElementById('img-file-input').value = '';
    document.getElementById('img-editor-modal').classList.add('open');
  }

  function closeImageModal() {
    document.getElementById('img-editor-modal').classList.remove('open');
  }

  function applyImageSrc(src) {
    if (!src || !modalImgPath) return;
    app().setByPath(modalImgPath, src);
    const stageMatch = modalImgPath.match(/^stages\.(\d+)\.image$/);
    if (stageMatch && typeof app().setStageVisualMode === 'function') {
      app().setStageVisualMode(Number(stageMatch[1]) + 1, 'image');
    }
    document.getElementById('img-modal-preview').src = src;
    app().renderAll();
    if (drawerOpen) renderDrawerBody();
    app().showToast('🖼️ 图片已更换并保存！');
  }

  function applyImageUrl() {
    const url = document.getElementById('img-url-input').value.trim();
    if (!url) {
      app().showToast('请先输入图片网址或相对路径！');
      return;
    }
    applyImageSrc(url);
    closeImageModal();
  }

  function resetCurrentImage() {
    const def = app().getDefaultByPath(modalImgPath);
    if (def) {
      applyImageSrc(def);
      closeImageModal();
      app().showToast('🔄 已恢复为默认原画！');
    }
  }

  function handleImageFileUpload(inputEl) {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;

    // SVG or small files (< 180KB) keep crisp original DataURL
    if (file.type === 'image/svg+xml' || file.size < 180 * 1024) {
      const reader = new FileReader();
      reader.onload = (e) => {
        applyImageSrc(e.target.result);
        closeImageModal();
      };
      reader.readAsDataURL(file);
      return;
    }

    // Auto-resize & gently compress large raster photos so localStorage & Coze export stay fast
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let w = img.width, h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
          else { w = Math.round((w * maxDim) / h); h = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outMime, 0.86);
        applyImageSrc(dataUrl);
        closeImageModal();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ==================== AUDIO MODAL (UPLOAD + RECORD + URL + RESET) ====================
  function updateAudioModalUi(src) {
    const clean = String(src || '').trim();
    const statusEl = document.getElementById('audio-modal-status');
    const playerEl = document.getElementById('audio-modal-preview');
    const urlInput = document.getElementById('audio-url-input');
    if (statusEl) {
      statusEl.textContent = clean ? '当前使用：已上传自定义语音（点击上方按钮即优先播放）' : '当前使用：默认系统甜美朗读（尚未上传自定义音频）';
      statusEl.classList.toggle('custom', Boolean(clean));
    }
    if (playerEl) {
      if (clean) {
        playerEl.src = clean;
        playerEl.style.display = 'block';
      } else {
        playerEl.pause();
        playerEl.removeAttribute('src');
        playerEl.style.display = 'none';
      }
    }
    if (urlInput) {
      urlInput.value = clean.startsWith('data:') ? '' : clean;
    }
  }

  function stopRecordingCleanup() {
    clearInterval(recTimer);
    recTimer = null;
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      try { mediaRecorder.stop(); } catch (e) {}
    }
    if (recStream) {
      recStream.getTracks().forEach(t => t.stop());
      recStream = null;
    }
    const lbl = document.getElementById('audio-rec-btn-label');
    const btn = document.getElementById('btn-audio-record');
    const tmr = document.getElementById('audio-rec-timer');
    if (lbl) lbl.textContent = '开始现场录音';
    if (btn) btn.classList.remove('recording');
    if (tmr) tmr.textContent = '用麦克风现录一段甜美讲解';
  }

  function openAudioModal(audioPath, label, fallbackTextPath) {
    modalAudioPath = audioPath;
    modalAudioLabel = label || audioPath;
    modalAudioFallbackPath = fallbackTextPath || '';
    const currentSrc = app().getByPath(audioPath) || '';
    const titleEl = document.getElementById('audio-modal-title');
    if (titleEl) titleEl.textContent = `语音设置：${modalAudioLabel}`;
    const fileInput = document.getElementById('audio-file-input');
    if (fileInput) fileInput.value = '';

    const recRow = document.getElementById('audio-rec-row');
    if (recRow) {
      recRow.style.display = (navigator.mediaDevices && window.MediaRecorder) ? 'flex' : 'none';
    }
    updateAudioModalUi(currentSrc);
    const backdrop = document.getElementById('audio-editor-modal');
    if (backdrop) backdrop.classList.add('open');
  }

  function closeAudioModal() {
    stopRecordingCleanup();
    const playerEl = document.getElementById('audio-modal-preview');
    if (playerEl) playerEl.pause();
    const backdrop = document.getElementById('audio-editor-modal');
    if (backdrop) backdrop.classList.remove('open');
  }

  function applyAudioSrc(src) {
    if (!modalAudioPath) return;
    app().setByPath(modalAudioPath, src);
    updateAudioModalUi(src);
    app().renderAll();
    if (drawerOpen) renderDrawerBody();
    app().showToast(src ? '🎙️ 自定义语音已保存！点播朗读将优先使用这段录音' : '🔊 已切回默认系统朗读！');
  }

  function applyAudioUrl() {
    const el = document.getElementById('audio-url-input');
    const url = el ? el.value.trim() : '';
    if (!url) {
      app().showToast('请先输入音频链接或 ./assets/audio/ 相对路径！');
      return;
    }
    applyAudioSrc(url);
  }

  function resetCurrentAudio() {
    applyAudioSrc('');
  }

  function handleAudioFileUpload(inputEl) {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      app().showToast('❌ 音频文件超过 8MB！建议压缩成 MP3 或放到 assets/audio/ 填相对路径');
      inputEl.value = '';
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      app().showToast('ℹ️ 音频大于 1.5MB：当前会话可直接试听，发布建议放进 assets/audio/ 并填相对路径');
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      applyAudioSrc(e.target.result);
    };
    reader.readAsDataURL(file);
  }

  function toggleVoiceRecording() {
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      app().showToast('当前环境不支持网页录音，请直接上传 MP3/WAV 音频文件！');
      return;
    }
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      return;
    }
    recChunks = [];
    recSeconds = 0;
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      recStream = stream;
      mediaRecorder = new MediaRecorder(stream);
      const lbl = document.getElementById('audio-rec-btn-label');
      const btn = document.getElementById('btn-audio-record');
      const tmr = document.getElementById('audio-rec-timer');
      if (lbl) lbl.textContent = '停止并保存录音';
      if (btn) btn.classList.add('recording');
      if (tmr) tmr.textContent = '正在录音：0 秒…';
      recTimer = setInterval(() => {
        recSeconds += 1;
        if (tmr) tmr.textContent = `正在录音：${recSeconds} 秒…`;
      }, 1000);

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recChunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        clearInterval(recTimer);
        recTimer = null;
        if (recStream) {
          recStream.getTracks().forEach(t => t.stop());
          recStream = null;
        }
        if (lbl) lbl.textContent = '开始现场录音';
        if (btn) btn.classList.remove('recording');
        if (tmr) tmr.textContent = '录音完成！可在上方试听';
        if (recChunks.length > 0) {
          const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
          const reader = new FileReader();
          reader.onload = (e) => applyAudioSrc(e.target.result);
          reader.readAsDataURL(blob);
        }
      };
      mediaRecorder.start();
    }).catch(() => {
      app().showToast('❌ 无法访问麦克风，请检查浏览器权限或改用上传音频文件！');
    });
  }

  function previewAudioSlot(audioPath, fallbackTextPath, btn) {
    const src = String(app().getByPath(audioPath) || '').trim();
    const fb = fallbackTextPath ? String(app().getByPath(fallbackTextPath) || '') : '';
    app().playAudioOrSpeak(src, fb, btn);
  }

  // ==================== EXPORT / IMPORT / RESET ====================
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function exportDataJs() {
    const data = app().getData();
    const header = `// ============================================================================\n// 《魔法小导演》自定义导出数据源（替换 data/courseware-data.js 后部署到 Coze 即全网生效）\n// 导出时间：${new Date().toLocaleString()}\n// ============================================================================\n`;
    const content = `${header}window.DEFAULT_COURSEWARE_DATA = ${JSON.stringify(data, null, 2)};\n`;
    downloadFile('courseware-data.js', content, 'application/javascript;charset=utf-8');
    app().showToast('📥 已导出 courseware-data.js！覆盖仓库 data/courseware-data.js 即可发布！');
  }

  function exportJson() {
    const content = JSON.stringify(app().getData(), null, 2);
    downloadFile('courseware-backup.json', content, 'application/json;charset=utf-8');
    app().showToast('📄 已导出 JSON 配置文件备份！');
  }

  function importJson(inputEl) {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!parsed.meta || !Array.isArray(parsed.stages) || !Array.isArray(parsed.stories)) {
          throw new Error('格式不匹配');
        }
        app().setData(parsed);
        renderDrawerBody();
        app().showToast('📂 已成功导入 JSON 配置并应用到页面！');
      } catch (err) {
        app().showToast('❌ 导入失败：请选择本课件导出的有效 JSON 文件！');
      }
      inputEl.value = '';
    };
    reader.readAsText(file);
  }

  function confirmResetAll() {
    if (!confirm('确定要清空所有自定义修改，恢复到出厂默认文字和插画吗？')) return;
    app().resetToDefault();
    selectedStageIdx = 0;
    selectedStoryIdx = 0;
    renderDrawerBody();
    app().showToast('♻️ 已恢复为出厂默认课件内容！');
  }

  document.addEventListener('DOMContentLoaded', hydrateStaticIcons);

  window.CoursewareEditor = {
    toggleEditMode,
    enterEditMode,
    exitEditMode,
    secretUnlock,
    openDrawer,
    closeDrawer,
    switchTab,
    syncInlineEditables,
    onFieldChange,
    selectEditorStage,
    selectEditorStory,
    addNewStory,
    deleteStory,
    addLegoChip,
    deleteLegoChip,
    openImageModal,
    closeImageModal,
    applyImageUrl,
    resetCurrentImage,
    handleImageFileUpload,
    openAudioModal,
    closeAudioModal,
    applyAudioUrl,
    resetCurrentAudio,
    handleAudioFileUpload,
    toggleVoiceRecording,
    previewAudioSlot,
    exportDataJs,
    exportJson,
    importJson,
    confirmResetAll
  };
})();

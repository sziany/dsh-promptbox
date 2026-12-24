window.__ModuleLoader__.load({
  id: '@sziany/dsh-promptbox',
  factory(require) {
    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const { useState, useEffect, useRef, useMemo, useSyncExternalStore } = React

    const NS = 'dsh-promptbox'
    const STORAGE_KEY = 'dsh-promptbox.library.v1'
    const EDITOR_KEY = 'dsh-promptbox.editor.v1'
    const LIBRARY_API = '/__dsh_promptbox/api/library'
    const EXPORT_KIND = 'dsh-promptbox-library'
    const MAX_PROMPTS = 2000
    const MAX_TITLE = 200
    const MAX_CONTENT = 200000
    const MAX_CATEGORY = 80
    const MAX_TAGS = 20
    const MAX_TAG = 40
    const MAX_IMPORT_PROMPTS = 5000
    const MAX_IMPORT_BYTES = 8 * 1024 * 1024
    const MAX_LIBRARY_BYTES = 24 * 1024 * 1024
    const NOTICE_MS = 6000

    const STRINGS = {
      en: {
        title: 'dsh-promptbox',
        sidebarLabel: 'Prompt library',
        managementDescription: 'A local prompt library for your DSH composer. Choose a prompt to fill the draft — you stay in control of sending.',
        composerTrigger: 'Prompts',
        composerTooltip: 'Open dsh-promptbox ({shortcut})',
        composerDisabled: 'Wait for the current send to finish before using prompts.',
        pickerTitle: 'Insert a prompt',
        searchPlaceholder: 'Search prompts…',
        filterAll: 'All',
        filterFavorites: 'Favorites',
        filterRecent: 'Recent',
        tagFilter: 'Tag',
        allTags: 'All tags',
        clearFilters: 'Clear filters',
        insert: 'Insert',
        replaceDraft: 'Replace draft',
        close: 'Close',
        emptyLibrary: 'No prompts yet. Add one in the dsh-promptbox panel.',
        emptyFavorites: 'No favorite prompts yet.',
        emptyRecent: 'No recently used prompts yet.',
        noResults: 'No prompts match your search.',
        pickerHint: '↑↓ choose · Enter insert at caret · Esc close',
        saveDraft: 'Save current draft as prompt',
        draftEmptyHint: 'Type something in the composer first.',
        saveDraftTitle: 'Save current draft as a prompt',
        saveDraftNote: 'Only the library changes. The composer draft stays as it is and is not sent.',
        back: 'Back',
        savePrompt: 'Save prompt',
        cancel: 'Cancel',
        promptSaved: 'Saved to dsh-promptbox.',
        manage: 'Manage prompt library',
        titleLabel: 'Title',
        titlePlaceholder: 'e.g. Weekly report outline',
        contentLabel: 'Prompt',
        contentPlaceholder: 'Write the prompt you want to reuse…',
        categoryLabel: 'Category',
        categoryPlaceholder: 'Choose or type a new category',
        tagsLabel: 'Tags',
        tagsPlaceholder: 'Comma-separated, e.g. writing, weekly',
        favoriteLabel: 'Favorite',
        validationTitle: 'Add a title.',
        validationContent: 'Add prompt content.',
        limitReached: 'The library is full. Delete a prompt before adding more.',
        saveFailed: 'Could not save the prompt library to its local data file. Check disk space or permissions and try again.',
        libraryTooLarge: 'The saved library would be too large. Delete some prompts or shorten their content, then try again.',
        saved: 'Prompt saved.',
        deleteConfirm: 'Delete “{title}” from the library?',
        deleted: 'Prompt deleted.',
        addFavorite: 'Add to favorites',
        removeFavorite: 'Remove from favorites',
        newPrompt: 'New prompt',
        edit: 'Edit',
        delete: 'Delete',
        searchManage: 'Search title, content, category, or tags…',
        categoryFilter: 'Category',
        allCategories: 'All categories',
        countSummary: '{count} prompts · {favorites} favorites',
        emptyManageTitle: 'No prompts yet',
        emptyManageHint: 'Create your first reusable prompt. Open it from the composer button or with {shortcut}.',
        emptyFiltered: 'No prompts match these filters.',
        editPrompt: 'Edit prompt',
        usedTimes: 'Used {count} times',
        neverUsed: 'Not used yet',
        import: 'Import',
        export: 'Export',
        importDone: 'Imported {imported}; skipped {skipped}.',
        importInvalid: 'This is not a valid dsh-promptbox export file.',
        importReadFailed: 'Could not read that file.',
        importTooLarge: 'That file is too large to import.',
        exportDone: 'Backup downloaded.',
        exportFailed: 'Could not create the backup.',
        loadWarning: 'The saved library could not be read, so an empty library is shown. Importing a backup may recover it.',
        libraryLoading: 'Loading the prompt library…',
        libraryLoadFailed: 'Could not load the prompt library.',
        libraryLoadFailedHint: 'The plugin could not reach its saved library. Retry in a moment.',
        retry: 'Retry',
        conflict: 'This prompt changed in the library while you were editing. Cancel and reopen it to load the latest copy.',
        contentTooLong: 'The prompt content is too long. Shorten it and try again.',
        titleTooLong: 'The title is too long. Shorten it and try again.',
        categoryTooLong: 'The category name is too long. Shorten it and try again.',
        notFound: 'That prompt no longer exists in the library.',
        editingPromptHint: 'Save or cancel the current edit before changing its favorite state from the card.',
        ariaEditPrompt: 'Edit prompt: {title}',
        ariaDeletePrompt: 'Delete prompt: {title}',
        ariaAddFavorite: 'Add “{title}” to favorites',
        ariaRemoveFavorite: 'Remove “{title}” from favorites',
        activePromptAnnouncement: 'Result {index} of {total}: {title}',
        batchButton: 'Batch add',
        batchHint: 'Paste prompts as a numbered list such as “1. … 2. …”, separated by blank lines, or one per line. Each item becomes a new prompt; you can edit its title in the preview.',
        batchInputLabel: 'Paste prompts',
        batchInputPlaceholder: 'Paste numbered prompts or blank-line separated prompts here…',
        batchModeLabel: 'Split into prompts',
        batchModeAuto: 'Auto detect',
        batchModeNumbered: 'Numbered list',
        batchModeBlank: 'Blank lines',
        batchModeLines: 'One per line',
        batchPreview: '{count} prompts ready to create',
        batchNothingParsed: 'No prompts could be read. Check the split mode or add some text.',
        batchTitleFor: 'Title for prompt {index}',
        batchTitleRequired: 'Every prompt needs a title.',
        batchCreate: 'Create {count} prompts',
        batchCreating: 'Creating…',
        batchSaved: 'Created {count} prompts.',
        discardChanges: 'Discard unsaved changes in the editor?',
        replaceConfirmTitle: 'Replace the current draft?',
        replaceConfirmDescription: '“{title}” will replace the text and inline reference markers currently in the composer. This cannot be undone here.',
        replaceConfirm: 'Replace draft',
        insertFailed: 'The draft changed before the prompt could be inserted. Open the picker and try again.',
        replaceFailed: 'The current composer state does not allow replacing the draft.',
      },
      zh: {
        title: 'dsh-promptbox',
        sidebarLabel: '提示词库',
        managementDescription: '保存在本机的 DSH 提示词库。选择一条填入草稿，是否发送始终由你决定。',
        composerTrigger: '提示词',
        composerTooltip: '打开 dsh-promptbox（{shortcut}）',
        composerDisabled: '当前消息发送中，请稍后再使用提示词。',
        pickerTitle: '插入提示词',
        searchPlaceholder: '搜索提示词…',
        filterAll: '全部',
        filterFavorites: '收藏',
        filterRecent: '最近',
        tagFilter: '标签',
        allTags: '全部标签',
        clearFilters: '清除筛选',
        insert: '插入',
        replaceDraft: '替换草稿',
        close: '关闭',
        emptyLibrary: '提示词库还是空的，请先在 dsh-promptbox 管理页新建提示词。',
        emptyFavorites: '还没有收藏的提示词。',
        emptyRecent: '还没有最近使用过的提示词。',
        noResults: '没有找到匹配的提示词。',
        pickerHint: '↑↓ 选择 · Enter 插入光标处 · Esc 关闭',
        saveDraft: '把当前输入保存为提示词',
        draftEmptyHint: '先在输入框中写点内容。',
        saveDraftTitle: '把当前输入保存为提示词',
        saveDraftNote: '只保存到提示词库，不会改动输入框里的草稿，也不会发送。',
        back: '返回',
        savePrompt: '保存提示词',
        cancel: '取消',
        promptSaved: '已保存到 dsh-promptbox。',
        manage: '管理提示词库',
        titleLabel: '标题',
        titlePlaceholder: '例如：周报提纲',
        contentLabel: '提示词内容',
        contentPlaceholder: '写下你想复用的提示词…',
        categoryLabel: '分类',
        categoryPlaceholder: '选择或输入新分类',
        tagsLabel: '标签',
        tagsPlaceholder: '用逗号分隔，例如：写作, 周报',
        favoriteLabel: '收藏',
        validationTitle: '请填写标题。',
        validationContent: '请填写提示词内容。',
        limitReached: '提示词库已满，请先删除一些提示词。',
        saveFailed: '无法把提示词库写入本地数据文件。请检查磁盘空间或权限后重试。',
        libraryTooLarge: '提示词库保存后会过大。请删除部分提示词或缩短内容后再试。',
        saved: '提示词已保存。',
        deleteConfirm: '从提示词库删除“{title}”？',
        deleted: '提示词已删除。',
        addFavorite: '加入收藏',
        removeFavorite: '移出收藏',
        newPrompt: '新建提示词',
        edit: '编辑',
        delete: '删除',
        searchManage: '搜索标题、内容、分类或标签…',
        categoryFilter: '分类',
        allCategories: '全部分类',
        countSummary: '{count} 条提示词 · {favorites} 条收藏',
        emptyManageTitle: '还没有提示词',
        emptyManageHint: '新建第一条可复用提示词。之后可在输入框按钮或快捷键 {shortcut} 中调用。',
        emptyFiltered: '当前筛选条件下没有提示词。',
        editPrompt: '编辑提示词',
        usedTimes: '已使用 {count} 次',
        neverUsed: '尚未使用',
        import: '导入',
        export: '导出',
        importDone: '已导入 {imported} 条，跳过 {skipped} 条。',
        importInvalid: '这不是有效的 dsh-promptbox 导出文件。',
        importReadFailed: '无法读取该文件。',
        importTooLarge: '导入文件过大。',
        exportDone: '备份文件已下载。',
        exportFailed: '无法生成备份文件。',
        loadWarning: '无法读取已保存的提示词库，当前显示为空库。可以尝试导入备份恢复。',
        libraryLoading: '正在加载提示词库…',
        libraryLoadFailed: '无法加载提示词库。',
        libraryLoadFailedHint: '插件暂时无法访问已保存的提示词库，请稍后重试。',
        retry: '重试',
        conflict: '编辑期间这条提示词在提示词库中发生了变化。请取消编辑并重新打开，以载入最新版本。',
        contentTooLong: '提示词内容过长，请缩短后再试。',
        titleTooLong: '标题过长，请缩短后再试。',
        categoryTooLong: '分类名称过长，请缩短后再试。',
        notFound: '提示词库中已经没有这条提示词。',
        editingPromptHint: '请先保存或取消当前编辑，再从卡片修改收藏状态。',
        ariaEditPrompt: '编辑提示词：{title}',
        ariaDeletePrompt: '删除提示词：{title}',
        ariaAddFavorite: '将“{title}”加入收藏',
        ariaRemoveFavorite: '将“{title}”移出收藏',
        activePromptAnnouncement: '第 {index} 条，共 {total} 条：{title}',
        batchButton: '批量新建',
        batchHint: '可以粘贴“1. … 2. …”这样的编号清单，或用空行分隔多条提示词，或选择每行一条。每项都会成为一条新提示词，标题可在下方预览里修改。',
        batchInputLabel: '粘贴提示词',
        batchInputPlaceholder: '粘贴带编号的提示词，或用空行分隔的多条提示词…',
        batchModeLabel: '拆分方式',
        batchModeAuto: '自动识别',
        batchModeNumbered: '按编号',
        batchModeBlank: '按空行',
        batchModeLines: '每行一条',
        batchPreview: '已识别 {count} 条提示词',
        batchNothingParsed: '没有识别出提示词，请检查拆分方式或输入内容。',
        batchTitleFor: '第 {index} 条标题',
        batchTitleRequired: '每条提示词都需要标题。',
        batchCreate: '创建 {count} 条提示词',
        batchCreating: '正在创建…',
        batchSaved: '已创建 {count} 条提示词。',
        discardChanges: '放弃编辑器中尚未保存的更改吗？',
        replaceConfirmTitle: '替换当前草稿？',
        replaceConfirmDescription: '“{title}”将替换输入框里现有的文字和内联引用标记。此操作无法在这里撤销。',
        replaceConfirm: '确认替换',
        insertFailed: '插入前草稿发生了变化，请重新打开提示词面板再试。',
        replaceFailed: '当前输入框状态不允许替换草稿。',
      },
    }

    const CSS = `
      .dshpb-sidebar-icon {
        display: block;
        color: var(--dsw-alias-label-secondary);
      }
      .dshpb-sidebar-icon.is-active {
        color: var(--dsw-alias-brand-primary);
      }
      .dshpb-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .dshpb-trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        height: 28px;
        padding: 0 8px;
        border: none;
        border-radius: var(--dsw-radius-md);
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
        cursor: pointer;
      }
      .dshpb-trigger:hover:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover);
        color: var(--dsw-alias-label-primary);
      }
      .dshpb-trigger:disabled {
        cursor: not-allowed;
        opacity: 0.45;
      }
      .dshpb-trigger:focus-visible,
      .dshpb-icon-btn:focus-visible,
      .dshpb-btn:focus-visible,
      .dshpb-tab:focus-visible,
      .dshpb-input:focus-visible,
      .dshpb-select:focus-visible,
      .dshpb-row-main:focus-visible {
        outline: 2px solid var(--dsw-focus-ring-color);
        outline-offset: 2px;
      }
      .dshpb-page,
      .dshpb-page *,
      .dshpb-picker-root,
      .dshpb-picker-root * {
        box-sizing: border-box;
      }
      .dshpb-page {
        height: 100%;
        width: 100%;
        overflow-y: auto;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-family: var(--dsw-font-family);
        font-size: 14px;
        line-height: 22px;
      }
      .dshpb-shell {
        width: 100%;
        max-width: 1120px;
        margin: 0 auto;
        padding: 28px 28px 48px;
      }
      .dshpb-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 20px;
      }
      .dshpb-header-copy {
        min-width: 0;
        flex: 1 1 360px;
      }
      .dshpb-brand-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 9px;
      }
      .dshpb-brand-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: var(--dsw-alias-brand-primary);
      }
      .dshpb-h1 {
        margin: 0;
        font-size: 22px;
        line-height: 30px;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      .dshpb-shortcut-badge {
        display: inline-flex;
        align-items: center;
        height: 22px;
        padding: 0 8px;
        border: 0.5px solid var(--dsw-alias-border-l2);
        border-radius: var(--dsw-radius-sm);
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
      }
      .dshpb-subtitle {
        margin: 6px 0 0;
        max-width: 660px;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 20px;
      }
      .dshpb-header-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      .dshpb-notice {
        margin: 0 0 14px;
        padding: 9px 12px;
        border: 0.5px solid var(--dsw-alias-border-l2);
        border-left: 3px solid var(--dsw-alias-border-l2);
        border-radius: var(--dsw-radius-md);
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 20px;
      }
      .dshpb-notice.is-ok {
        border-left-color: var(--dsw-alias-state-success-primary);
      }
      .dshpb-notice.is-warn {
        border-left-color: var(--dsw-alias-state-warn-primary);
      }
      .dshpb-notice.is-error {
        border-left-color: var(--dsw-alias-state-error-primary);
        color: var(--dsw-alias-state-error-primary);
      }
      .dshpb-editor-card {
        margin-bottom: 20px;
        padding: 18px;
        border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-bg-layer-1);
      }
      .dshpb-section-title {
        margin: 0 0 14px;
        font-size: 15px;
        line-height: 22px;
        font-weight: 600;
      }
      .dshpb-fields {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px 14px;
        align-items: start;
      }
      .dshpb-field {
        display: flex;
        flex-direction: column;
        gap: 5px;
        min-width: 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 18px;
      }
      .dshpb-field-wide {
        grid-column: 1 / -1;
      }
      .dshpb-field-label {
        font-weight: 500;
      }
      .dshpb-input,
      .dshpb-select {
        width: 100%;
        min-width: 0;
        height: 34px;
        padding: 0 10px;
        border: 0.5px solid var(--dsw-alias-border-l3);
        border-radius: var(--dsw-radius-md);
        outline: none;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 13px;
        line-height: 20px;
      }
      .dshpb-input::placeholder {
        color: var(--dsw-alias-label-tertiary);
      }
      .dshpb-input:focus,
      .dshpb-select:focus {
        border-color: var(--dsw-alias-state-business-primary);
      }
      .dshpb-textarea {
        height: auto;
        min-height: 150px;
        padding: 9px 10px;
        resize: vertical;
        line-height: 21px;
        white-space: pre-wrap;
      }
      .dshpb-check {
        display: inline-flex;
        align-items: center;
        align-self: end;
        gap: 7px;
        min-height: 34px;
        padding: 0 2px;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 20px;
        cursor: pointer;
      }
      .dshpb-check input {
        width: 15px;
        height: 15px;
        margin: 0;
        accent-color: var(--dsw-alias-button-primary-fill);
      }
      .dshpb-batch-hint {
        margin: 0 0 12px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 19px;
      }
      .dshpb-batch-textarea {
        min-height: 180px;
      }
      .dshpb-batch-options {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 12px;
        align-items: end;
        margin-top: 12px;
      }
      .dshpb-batch-options .dshpb-check {
        align-self: end;
        min-height: 34px;
        justify-self: start;
      }
      .dshpb-batch-preview {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 340px;
        margin-top: 16px;
        padding-top: 12px;
        overflow-y: auto;
        border-top: 0.5px solid var(--dsw-alias-border-l1);
      }
      .dshpb-batch-summary {
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 18px;
      }
      .dshpb-batch-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px;
        border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-md);
        background: var(--dsw-alias-bg-layer-2);
      }
      .dshpb-batch-index {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-tertiary);
        font-size: 11px;
        line-height: 18px;
      }
      .dshpb-batch-item-body {
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex: 1;
        min-width: 0;
      }
      .dshpb-batch-content {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        overflow: hidden;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 18px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .dshpb-batch-empty {
        margin: 10px 0 0;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 19px;
      }
      .dshpb-form-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 14px;
      }
      .dshpb-form-actions-spacer {
        flex: 1 1 auto;
      }
      .dshpb-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-height: 34px;
        padding: 0 13px;
        border: 0.5px solid transparent;
        border-radius: var(--dsw-radius-md);
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 13px;
        line-height: 20px;
        white-space: nowrap;
        cursor: pointer;
      }
      .dshpb-btn:hover:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dshpb-btn:disabled {
        cursor: not-allowed;
        opacity: 0.42;
      }
      .dshpb-btn-primary {
        background: var(--dsw-alias-button-primary-fill);
        color: var(--dsw-alias-label-primary-foreground);
      }
      .dshpb-btn-primary:hover:not(:disabled) {
        background: var(--dsw-alias-button-primary-hover);
      }
      .dshpb-btn-outline {
        box-shadow: inset 0 0 0 0.5px var(--dsw-alias-border-l3);
      }
      .dshpb-btn-ghost {
        color: var(--dsw-alias-label-secondary);
      }
      .dshpb-btn-danger {
        color: var(--dsw-alias-state-error-primary);
      }
      .dshpb-btn-danger:hover:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover-danger);
      }
      .dshpb-btn-sm {
        min-height: 28px;
        padding: 0 9px;
        font-size: 12px;
        line-height: 18px;
      }
      .dshpb-icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        flex: none;
        padding: 0;
        border: none;
        border-radius: var(--dsw-radius-sm);
        background: transparent;
        color: var(--dsw-alias-label-tertiary);
        cursor: pointer;
      }
      .dshpb-icon-btn:hover:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover);
        color: var(--dsw-alias-label-primary);
      }
      .dshpb-icon-btn.is-on {
        color: var(--dsw-alias-state-warn-primary);
      }
      .dshpb-toolbar {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-bottom: 14px;
      }
      .dshpb-toolbar-row {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px 10px;
      }
      .dshpb-search-wrap {
        position: relative;
        flex: 1 1 240px;
        min-width: 0;
      }
      .dshpb-search-icon {
        position: absolute;
        left: 10px;
        top: 50%;
        transform: translateY(-50%);
        display: inline-flex;
        color: var(--dsw-alias-label-tertiary);
        pointer-events: none;
      }
      .dshpb-search {
        padding-left: 32px;
      }
      .dshpb-tabs {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 2px;
        border-radius: var(--dsw-radius-md);
        background: var(--dsw-alias-bg-layer-2);
      }
      .dshpb-tab {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 28px;
        padding: 0 10px;
        border: none;
        border-radius: var(--dsw-radius-sm);
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
        cursor: pointer;
      }
      .dshpb-tab:hover {
        color: var(--dsw-alias-label-primary);
      }
      .dshpb-tab.is-active {
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 10%, transparent);
      }
      .dshpb-category-picker {
        width: auto;
        min-width: 120px;
        max-width: 210px;
        height: 32px;
        font-size: 12px;
      }
      .dshpb-count {
        margin-left: auto;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 18px;
        white-space: nowrap;
      }
      .dshpb-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
        gap: 12px;
      }
      .dshpb-card {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 172px;
        padding: 14px;
        border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-bg-layer-1);
      }
      .dshpb-card:hover {
        border-color: var(--dsw-alias-border-l3);
      }
      .dshpb-card-head {
        display: flex;
        align-items: flex-start;
        gap: 4px;
        min-width: 0;
      }
      .dshpb-card-title {
        flex: 1;
        min-width: 0;
        margin: 0;
        overflow-wrap: anywhere;
        font-size: 14px;
        line-height: 21px;
        font-weight: 600;
      }
      .dshpb-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 5px;
        margin-top: 6px;
      }
      .dshpb-badge,
      .dshpb-tag {
        display: inline-flex;
        align-items: center;
        max-width: 100%;
        min-height: 20px;
        padding: 0 6px;
        border-radius: var(--dsw-radius-sm);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 11px;
        line-height: 18px;
      }
      .dshpb-badge {
        color: var(--dsw-alias-state-business-primary);
        background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent);
      }
      .dshpb-tag {
        color: var(--dsw-alias-label-tertiary);
        background: var(--dsw-alias-bg-layer-2);
      }
      .dshpb-preview {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        overflow: hidden;
        margin: 9px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 19px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .dshpb-card-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: auto;
        padding-top: 12px;
      }
      .dshpb-usage {
        color: var(--dsw-alias-label-tertiary);
        font-size: 11px;
        line-height: 18px;
      }
      .dshpb-card-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 5px;
      }
      .dshpb-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 7px;
        min-height: 230px;
        padding: 28px 22px;
        border: 0.5px dashed var(--dsw-alias-border-l2);
        border-radius: var(--dsw-radius-lg);
        background: var(--dsw-alias-bg-layer-1);
        text-align: center;
      }
      .dshpb-empty-title {
        margin: 0;
        font-size: 14px;
        line-height: 21px;
        font-weight: 600;
      }
      .dshpb-empty-hint {
        max-width: 460px;
        margin: 0;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 19px;
      }
      .dshpb-picker-root {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 16px 24px;
        color: var(--dsw-alias-label-primary);
        font-family: var(--dsw-font-family);
        font-size: 14px;
        line-height: 22px;
      }
      .dshpb-picker-mask {
        position: absolute;
        inset: var(--dsh-frame-chrome-top, 0px) 0 0;
        background: var(--dsw-alias-bg-mask-1);
        backdrop-filter: var(--dsw-mask-blur);
      }
      .dshpb-picker {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        width: min(720px, 100%);
        max-height: 100%;
        overflow: hidden;
        border: 0.5px solid var(--dsw-alias-border-l1);
        border-radius: var(--dsw-radius-panel);
        background: var(--dsw-alias-bg-layer-2);
        box-shadow: var(--dsw-elevation-prominent);
      }
      .dshpb-picker-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 18px 20px 12px;
      }
      .dshpb-picker-title-wrap {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .dshpb-picker-title {
        margin: 0;
        font-size: 16px;
        line-height: 24px;
        font-weight: 600;
      }
      .dshpb-picker-subtitle {
        margin: 0;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 18px;
      }
      .dshpb-picker-close {
        width: 28px;
        height: 28px;
        margin-top: -2px;
      }
      .dshpb-picker-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        padding: 0 20px 10px;
      }
      .dshpb-picker-search {
        flex: 1 1 220px;
      }
      .dshpb-picker-list {
        flex: 1 1 auto;
        min-height: 80px;
        max-height: min(430px, 48vh);
        overflow-y: auto;
        padding: 4px 10px 8px;
        border-top: 0.5px solid var(--dsw-alias-border-l1);
      }
      .dshpb-row {
        display: flex;
        align-items: stretch;
        gap: 6px;
        padding: 6px 0;
        border-radius: var(--dsw-radius-md);
      }
      .dshpb-row.is-active {
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .dshpb-row-main {
        flex: 1 1 auto;
        min-width: 0;
        padding: 8px 10px;
        border: none;
        border-radius: var(--dsw-radius-md);
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .dshpb-row-main:disabled {
        cursor: not-allowed;
        opacity: 0.5;
      }
      .dshpb-row-head {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        min-width: 0;
      }
      .dshpb-row-title {
        min-width: 0;
        overflow-wrap: anywhere;
        font-size: 13px;
        line-height: 20px;
        font-weight: 600;
      }
      .dshpb-row-preview {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
        margin-top: 3px;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 18px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .dshpb-row-badges {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
      }
      .dshpb-row-side {
        display: flex;
        align-items: center;
        flex: none;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 4px;
        max-width: 43%;
        padding: 5px 8px 5px 0;
      }
      .dshpb-picker-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        min-height: 150px;
        padding: 20px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 13px;
        line-height: 20px;
        text-align: center;
      }
      .dshpb-picker-footer {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px 10px;
        padding: 10px 16px 12px;
        border-top: 0.5px solid var(--dsw-alias-border-l1);
      }
      .dshpb-picker-footer-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px;
        min-width: 0;
      }
      .dshpb-picker-hint {
        margin-left: auto;
        color: var(--dsw-alias-label-tertiary);
        font-size: 11px;
        line-height: 18px;
        text-align: right;
      }
      .dshpb-confirm {
        margin: 0 16px 12px;
        padding: 13px 14px;
        border: 0.5px solid var(--dsw-alias-border-l2);
        border-left: 3px solid var(--dsw-alias-state-warn-primary);
        border-radius: var(--dsw-radius-md);
        background: var(--dsw-alias-bg-layer-1);
      }
      .dshpb-confirm-title {
        margin: 0 0 4px;
        font-size: 13px;
        line-height: 20px;
        font-weight: 600;
      }
      .dshpb-confirm-desc {
        margin: 0 0 10px;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 19px;
        overflow-wrap: anywhere;
      }
      .dshpb-confirm-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 7px;
      }
      .dshpb-picker-form {
        overflow-y: auto;
        padding: 0 20px 16px;
        border-top: 0.5px solid var(--dsw-alias-border-l1);
      }
      .dshpb-picker-form-head {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        margin: 12px 0 10px;
      }
      .dshpb-picker-form-title {
        margin: 0;
        font-size: 14px;
        line-height: 21px;
        font-weight: 600;
      }
      .dshpb-picker-form-hint {
        margin: 0 0 12px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 12px;
        line-height: 18px;
      }
      .dshpb-form-message {
        margin: 10px 0 0;
        padding: 7px 9px;
        border-radius: var(--dsw-radius-sm);
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 18px;
      }
      .dshpb-form-message.is-error {
        color: var(--dsw-alias-state-error-primary);
      }
      .dshpb-form-message.is-ok {
        color: var(--dsw-alias-state-success-primary);
      }
      @media (max-width: 700px) {
        .dshpb-shell {
          padding: 20px 16px 36px;
        }
        .dshpb-header {
          margin-bottom: 16px;
        }
        .dshpb-h1 {
          font-size: 20px;
          line-height: 28px;
        }
        .dshpb-fields {
          grid-template-columns: minmax(0, 1fr);
        }
        .dshpb-count {
          margin-left: 0;
          flex-basis: 100%;
        }
        .dshpb-picker-root {
          align-items: flex-start;
          padding: 48px 10px 16px;
        }
        .dshpb-picker {
          max-height: calc(100vh - 64px);
        }
        .dshpb-picker-head,
        .dshpb-picker-controls {
          padding-left: 14px;
          padding-right: 14px;
        }
        .dshpb-picker-form {
          padding-left: 14px;
          padding-right: 14px;
        }
        .dshpb-row {
          flex-direction: column;
          gap: 0;
          padding-bottom: 8px;
        }
        .dshpb-row-side {
          justify-content: flex-start;
          max-width: none;
          padding: 0 8px;
        }
        .dshpb-picker-hint {
          flex-basis: 100%;
          margin-left: 0;
          text-align: left;
        }
      }
      @media (max-width: 720px) {
        .dshpb-trigger {
          width: 30px;
          padding: 0;
        }
        .dshpb-trigger-label {
          display: none;
        }
      }
      @media (max-width: 420px) {
        .dshpb-picker-root {
          padding-left: 0;
          padding-right: 0;
          padding-top: 32px;
        }
        .dshpb-picker {
          width: 100%;
          max-height: calc(100vh - 40px);
          border-radius: var(--dsw-radius-lg);
        }
        .dshpb-btn {
          padding-left: 10px;
          padding-right: 10px;
        }
        .dshpb-confirm {
          margin-left: 10px;
          margin-right: 10px;
        }
      }
    `

    function isRecord(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value)
    }

    function clipText(value, max) {
      return Array.from(value).slice(0, max).join('')
    }

    function makeId() {
      const cryptoApi = globalThis.crypto
      if (cryptoApi && typeof cryptoApi.randomUUID === 'function') return cryptoApi.randomUUID()
      return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
    }

    function normalizeTags(raw) {
      const source = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/[,，]/) : []
      const tags = []
      const seen = new Set()
      for (const item of source) {
        if (typeof item !== 'string') continue
        for (const piece of item.split(/[,，]/)) {
          const tag = clipText(piece.trim(), MAX_TAG)
          const key = tag.toLocaleLowerCase()
          if (!tag || seen.has(key)) continue
          seen.add(key)
          tags.push(tag)
          if (tags.length >= MAX_TAGS) return tags
        }
      }
      return tags
    }

    function safeTime(value, fallback) {
      return typeof value === 'number' && Number.isFinite(value) && value > 0
        ? Math.floor(value)
        : fallback
    }

    function normalizePrompt(raw, now, usedIds) {
      if (!isRecord(raw)) return null
      const title = typeof raw.title === 'string' ? raw.title.trim() : ''
      const content = typeof raw.content === 'string' ? raw.content : ''
      if (!title || title.length > MAX_TITLE) return null
      if (!content.trim() || content.length > MAX_CONTENT) return null
      const rawCategory = typeof raw.category === 'string' ? raw.category.trim() : ''
      if (rawCategory.length > MAX_CATEGORY) return null
      let id = typeof raw.id === 'string' ? raw.id.trim() : ''
      if (!id || id.length > 200 || usedIds.has(id)) {
        do {
          id = makeId()
        } while (usedIds.has(id))
      }
      usedIds.add(id)
      const createdAt = safeTime(raw.createdAt, now)
      const updatedAt = Math.max(createdAt, safeTime(raw.updatedAt, createdAt))
      const lastUsedAt = safeTime(raw.lastUsedAt, null)
      const useCount = typeof raw.useCount === 'number' && Number.isFinite(raw.useCount)
        ? Math.max(0, Math.min(1000000000, Math.floor(raw.useCount)))
        : 0
      return {
        id,
        title,
        content,
        category: rawCategory || null,
        tags: normalizeTags(raw.tags),
        favorite: raw.favorite === true,
        createdAt,
        updatedAt,
        lastUsedAt: lastUsedAt || null,
        useCount,
      }
    }

    function normalizeLibrary(raw, now) {
      if (!isRecord(raw) || !Array.isArray(raw.prompts)) return null
      const usedIds = new Set()
      const prompts = []
      for (const rawPrompt of raw.prompts) {
        if (prompts.length >= MAX_PROMPTS) break
        const prompt = normalizePrompt(rawPrompt, now, usedIds)
        if (prompt) prompts.push(prompt)
      }
      return { version: 1, prompts }
    }

    function fingerprintOf(prompt) {
      return JSON.stringify([
        prompt.title.trim().toLocaleLowerCase(),
        prompt.content.trim().replace(/\r\n/g, '\n'),
        (prompt.category || '').toLocaleLowerCase(),
        prompt.tags.map(tag => tag.toLocaleLowerCase()).sort(),
      ])
    }

    function promptMatchesQuery(prompt, terms) {
      if (!terms.length) return true
      const haystack = [
        prompt.title,
        prompt.content,
        prompt.category || '',
        prompt.tags.join(' '),
      ].join('\n').toLocaleLowerCase()
      return terms.every(term => haystack.includes(term))
    }

    function promptSearchScore(prompt, terms) {
      const title = prompt.title.toLocaleLowerCase()
      const content = prompt.content.toLocaleLowerCase()
      const category = (prompt.category || '').toLocaleLowerCase()
      const tags = prompt.tags.map(tag => tag.toLocaleLowerCase())
      let score = 0
      for (const term of terms) {
        if (title === term) score += 140
        else if (title.startsWith(term)) score += 100
        else if (title.includes(term)) score += 70
        if (category === term) score += 55
        else if (category.includes(term)) score += 35
        if (tags.includes(term)) score += 50
        else if (tags.some(tag => tag.includes(term))) score += 30
        if (content.includes(term)) score += 12
      }
      return score
    }

    function filterPrompts(prompts, options) {
      const query = typeof options.query === 'string' ? options.query : ''
      const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
      const filter = options.filter || 'all'
      const category = options.category || ''
      const tag = typeof options.tag === 'string' ? options.tag : ''
      const list = prompts.filter((prompt) => {
        if (category && prompt.category !== category) return false
        if (tag && !prompt.tags.includes(tag)) return false
        if (filter === 'favorites' && !prompt.favorite) return false
        if (filter === 'recent' && !prompt.lastUsedAt) return false
        return promptMatchesQuery(prompt, terms)
      })
      list.sort((a, b) => {
        if (terms.length) {
          const score = promptSearchScore(b, terms) - promptSearchScore(a, terms)
          if (score) return score
        }
        if (filter === 'recent') {
          const recent = (b.lastUsedAt || 0) - (a.lastUsedAt || 0)
          if (recent) return recent
        } else {
          const favorite = Number(b.favorite) - Number(a.favorite)
          if (favorite) return favorite
          const used = (b.lastUsedAt || 0) - (a.lastUsedAt || 0)
          if (used) return used
        }
        const updated = b.updatedAt - a.updatedAt
        if (updated) return updated
        return 0
      })
      return list
    }

    function normalizeMultilineText(text) {
      return typeof text === 'string' ? text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n') : ''
    }

    function numberedPromptBlocks(text) {
      const lines = normalizeMultilineText(text).split('\n')
      const marker = /^\s*[0-9０-９]{1,3}\s*[.、．)）:：]\s*(.*)$/
      const starts = []
      for (let index = 0; index < lines.length; index += 1) {
        if (marker.test(lines[index])) starts.push(index)
      }
      const blocks = []
      for (let index = 0; index < starts.length; index += 1) {
        const start = starts[index]
        const end = index + 1 < starts.length ? starts[index + 1] : lines.length
        const first = lines[start].match(marker)
        const body = [first ? first[1] : '']
        for (let line = start + 1; line < end; line += 1) body.push(lines[line])
        const content = body.join('\n').trim()
        if (content) blocks.push(content)
      }
      return blocks
    }

    function splitBatchPrompts(text, mode = 'auto') {
      const normalized = normalizeMultilineText(text).trim()
      if (!normalized) return []
      if (mode === 'lines') {
        return normalized.split('\n').map(line => line.trim()).filter(Boolean)
      }
      if (mode === 'blank') {
        return normalized.split(/\n[ \t]*\n+/).map(block => block.trim()).filter(Boolean)
      }
      if (mode === 'numbered') {
        const numbered = numberedPromptBlocks(normalized)
        return numbered.length ? numbered : [normalized]
      }
      const startsNumbered = /^[0-9０-９]{1,3}\s*[.、．)）:：]\s*\S/.test(normalized)
      if (startsNumbered) {
        const numbered = numberedPromptBlocks(normalized)
        if (numbered.length) return numbered
      }
      const blocks = normalized.split(/\n[ \t]*\n+/).map(block => block.trim()).filter(Boolean)
      return blocks.length ? blocks : [normalized]
    }

    function deriveBatchTitle(content) {
      const firstLine = normalizeMultilineText(content).split('\n').find(line => line.trim()) || ''
      const cleanedLine = firstLine.trim().replace(/^#{1,6}\s+/, '').replace(/^[-*+]\s+/, '')
      const sentence = cleanedLine.match(/^(.{1,80}?)(?:[。！？!?；;]|\.(?=\s|$))/)
      const candidate = (sentence ? sentence[1] : cleanedLine)
        .replace(/[。.!！?？;；:：\s]+$/u, '')
        .trim()
      return clipText(candidate || cleanedLine.trim(), 60)
    }

    function batchPromptsFromText(text, mode = 'auto') {
      return splitBatchPrompts(text, mode).map(content => ({
        title: deriveBatchTitle(content),
        content,
      }))
    }

    function categoriesOf(prompts) {
      const values = new Set()
      for (const prompt of prompts) {
        if (prompt.category) values.add(prompt.category)
      }
      return [...values].sort((a, b) => a.localeCompare(b))
    }

    function createStore(options = {}) {
      const request = options.request || (typeof fetch === 'function' ? (...args) => fetch(...args) : null)
      const endpoint = options.endpoint || LIBRARY_API
      let legacyStorage = options.legacyStorage
      if (legacyStorage === undefined) {
        try {
          legacyStorage = window.localStorage
        } catch {
          legacyStorage = null
        }
      }
      const listeners = new Set()
      let state = { version: 1, prompts: [], status: 'loading', warning: false }
      let tail = Promise.resolve()

      function emit() {
        for (const listener of [...listeners]) {
          try {
            listener()
          } catch {
            // A subscriber must not break another subscriber's update.
          }
        }
      }

      function subscribe(listener) {
        listeners.add(listener)
        return () => listeners.delete(listener)
      }

      function getSnapshot() {
        return state
      }

      function setState(next) {
        state = next
        emit()
      }

      function enqueue(task) {
        const run = tail.then(task, task)
        tail = run.then(() => undefined, () => undefined)
        return run
      }

      async function getRemote() {
        if (!request) return { ok: false, error: 'storage' }
        let response
        try {
          response = await request(endpoint, {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store',
            headers: { accept: 'application/json' },
          })
        } catch {
          return { ok: false, error: 'storage' }
        }
        if (!response || !response.ok) return { ok: false, error: 'storage' }
        let payload
        try {
          payload = await response.json()
        } catch {
          return { ok: false, error: 'storage' }
        }
        const normalized = isRecord(payload) && isRecord(payload.library)
          ? normalizeLibrary(payload.library, Date.now())
          : null
        if (!normalized) return { ok: false, error: 'storage' }
        return { ok: true, library: normalized, warning: payload.warning === true }
      }

      async function putRemote(library, options = {}) {
        if (!request) return { ok: false, error: 'storage' }
        let body
        try {
          body = JSON.stringify(options.ifEmpty === true ? { library, ifEmpty: true } : { library })
          if (new TextEncoder().encode(body).byteLength > MAX_LIBRARY_BYTES) {
            return { ok: false, error: 'library-too-large' }
          }
        } catch {
          return { ok: false, error: 'storage' }
        }
        try {
          const response = await request(endpoint, {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body,
          })
          return response && response.ok
            ? { ok: true }
            : { ok: false, error: 'storage' }
        } catch {
          return { ok: false, error: 'storage' }
        }
      }

      function readLegacy() {
        if (!legacyStorage) return null
        try {
          const raw = legacyStorage.getItem(STORAGE_KEY)
          if (!raw) return null
          const normalized = normalizeLibrary(JSON.parse(raw), Date.now())
          return normalized && normalized.prompts.length ? normalized : null
        } catch {
          return null
        }
      }

      function clearLegacy() {
        try {
          if (legacyStorage) legacyStorage.removeItem(STORAGE_KEY)
        } catch {
          // Removing the old cache is best-effort after the Host confirms migration.
        }
      }

      function load() {
        return enqueue(async () => {
          if (state.status !== 'loading') setState({ ...state, status: 'loading' })
          const remote = await getRemote()
          if (!remote.ok) {
            setState({ ...state, status: 'error', warning: false })
            return { ok: false, error: 'storage' }
          }
          let prompts = remote.library.prompts
          let warning = remote.warning
          // One-time recovery for data written by the early localStorage-only
          // build. It is only consulted when the durable library is empty.
          if (prompts.length === 0) {
            const legacy = readLegacy()
            if (legacy) {
              const migrated = await putRemote(legacy, { ifEmpty: true })
              if (migrated.ok) {
                prompts = legacy.prompts
                warning = false
                clearLegacy()
              } else if (migrated.error === 'library-too-large') {
                setState({ ...state, status: 'error', warning: false })
                return { ok: false, error: 'library-too-large' }
              } else {
                // A concurrent window may have filled the library between our
                // GET and the conditional PUT. In that case its data wins.
                const refreshed = await getRemote()
                if (refreshed.ok && refreshed.library.prompts.length > 0) {
                  prompts = refreshed.library.prompts
                  warning = refreshed.warning
                } else {
                  // Keep the legacy data in place and expose the normal Retry
                  // state, so a transient write failure is recoverable.
                  setState({ ...state, prompts: [], status: 'error', warning: false })
                  return { ok: false, error: 'storage' }
                }
              }
            }
          }
          setState({ version: 1, prompts, status: 'ready', warning })
          return { ok: true }
        }).catch(() => {
          setState({ ...state, status: 'error', warning: false })
          return { ok: false, error: 'storage' }
        })
      }

      async function commit(nextPrompts) {
        const next = { version: 1, prompts: nextPrompts }
        const saved = await putRemote(next)
        if (!saved.ok) return saved
        setState({ version: 1, prompts: nextPrompts, status: 'ready', warning: false })
        return { ok: true }
      }

      function savePrompt(input) {
        return enqueue(async () => {
          if (state.status !== 'ready') return { ok: false, error: 'not-ready' }
          const data = isRecord(input) ? input : {}
          const title = typeof data.title === 'string' ? data.title.trim() : ''
          const content = typeof data.content === 'string' ? data.content : ''
          if (!title) return { ok: false, error: 'title' }
          if (title.length > MAX_TITLE) return { ok: false, error: 'title-too-long' }
          if (!content.trim()) return { ok: false, error: 'content' }
          if (content.length > MAX_CONTENT) return { ok: false, error: 'content-too-long' }
          const category = typeof data.category === 'string' ? data.category.trim() : ''
          if (category.length > MAX_CATEGORY) return { ok: false, error: 'category-too-long' }
          const tags = normalizeTags(data.tags)
          const favorite = data.favorite === true
          const now = Date.now()
          if (data.id) {
            const index = state.prompts.findIndex(prompt => prompt.id === data.id)
            if (index < 0) return { ok: false, error: 'not-found' }
            const previous = state.prompts[index]
            if (data.expectedUpdatedAt !== undefined && previous.updatedAt !== data.expectedUpdatedAt) {
              return { ok: false, error: 'conflict' }
            }
            const updated = {
              ...previous,
              title,
              content,
              category: category || null,
              tags,
              favorite,
              updatedAt: Math.max(now, previous.updatedAt + 1),
            }
            const prompts = state.prompts.slice()
            prompts[index] = updated
            return commit(prompts)
          }
          if (state.prompts.length >= MAX_PROMPTS) return { ok: false, error: 'limit' }
          const prompt = {
            id: makeId(),
            title,
            content,
            category: category || null,
            tags,
            favorite,
            createdAt: now,
            updatedAt: now,
            lastUsedAt: null,
            useCount: 0,
          }
          return commit([...state.prompts, prompt])
        }).catch(() => ({ ok: false, error: 'storage' }))
      }

      function createPrompts(items) {
        return enqueue(async () => {
          if (state.status !== 'ready') return { ok: false, error: 'not-ready' }
          if (!Array.isArray(items) || items.length === 0) return { ok: false, error: 'content' }
          const now = Date.now()
          const prepared = []
          for (const item of items) {
            const data = isRecord(item) ? item : {}
            const title = typeof data.title === 'string' ? data.title.trim() : ''
            const content = typeof data.content === 'string' ? data.content : ''
            if (!title) return { ok: false, error: 'title' }
            if (title.length > MAX_TITLE) return { ok: false, error: 'title-too-long' }
            if (!content.trim()) return { ok: false, error: 'content' }
            if (content.length > MAX_CONTENT) return { ok: false, error: 'content-too-long' }
            const category = typeof data.category === 'string' ? data.category.trim() : ''
            if (category.length > MAX_CATEGORY) return { ok: false, error: 'category-too-long' }
            prepared.push({
              id: makeId(),
              title,
              content,
              category: category || null,
              tags: normalizeTags(data.tags),
              favorite: data.favorite === true,
              createdAt: now,
              updatedAt: now,
              lastUsedAt: null,
              useCount: 0,
            })
          }
          if (state.prompts.length + prepared.length > MAX_PROMPTS) {
            return { ok: false, error: 'limit' }
          }
          const written = await commit([...state.prompts, ...prepared])
          if (!written.ok) return written
          return { ok: true, added: prepared.length }
        }).catch(() => ({ ok: false, error: 'storage' }))
      }

      function deletePrompt(id) {
        return enqueue(async () => {
          if (state.status !== 'ready') return { ok: false, error: 'not-ready' }
          if (!state.prompts.some(prompt => prompt.id === id)) return { ok: false, error: 'not-found' }
          return commit(state.prompts.filter(prompt => prompt.id !== id))
        }).catch(() => ({ ok: false, error: 'storage' }))
      }

      function toggleFavorite(id) {
        return enqueue(async () => {
          if (state.status !== 'ready') return { ok: false, error: 'not-ready' }
          let found = false
          const now = Date.now()
          const prompts = state.prompts.map((prompt) => {
            if (prompt.id !== id) return prompt
            found = true
            return {
              ...prompt,
              favorite: !prompt.favorite,
              updatedAt: Math.max(now, prompt.updatedAt + 1),
            }
          })
          if (!found) return { ok: false, error: 'not-found' }
          return commit(prompts)
        }).catch(() => ({ ok: false, error: 'storage' }))
      }

      function markUsed(id) {
        return enqueue(async () => {
          if (state.status !== 'ready') return { ok: false, error: 'not-ready' }
          let found = false
          const now = Date.now()
          const prompts = state.prompts.map((prompt) => {
            if (prompt.id !== id) return prompt
            found = true
            return { ...prompt, lastUsedAt: now, useCount: prompt.useCount + 1 }
          })
          if (!found) return { ok: false, error: 'not-found' }
          return commit(prompts)
        }).catch(() => ({ ok: false, error: 'storage' }))
      }

      function importLibrary(text) {
        return enqueue(async () => {
          if (state.status !== 'ready') return { ok: false, error: 'not-ready' }
          let parsed
          try {
            parsed = JSON.parse(text)
          } catch {
            return { ok: false, error: 'invalid' }
          }
          if (!isRecord(parsed) || parsed.kind !== EXPORT_KIND || parsed.version !== 1 || !Array.isArray(parsed.prompts)) {
            return { ok: false, error: 'invalid' }
          }
          let rawPrompts = parsed.prompts
          let skipped = Math.max(0, rawPrompts.length - MAX_IMPORT_PROMPTS)
          if (rawPrompts.length > MAX_IMPORT_PROMPTS) rawPrompts = rawPrompts.slice(0, MAX_IMPORT_PROMPTS)
          const now = Date.now()
          const usedIds = new Set(state.prompts.map(prompt => prompt.id))
          const fingerprints = new Set(state.prompts.map(fingerprintOf))
          const added = []
          for (const rawPrompt of rawPrompts) {
            if (state.prompts.length + added.length >= MAX_PROMPTS) {
              skipped += 1
              continue
            }
            const prompt = normalizePrompt(rawPrompt, now, usedIds)
            if (!prompt) {
              skipped += 1
              continue
            }
            const fingerprint = fingerprintOf(prompt)
            if (fingerprints.has(fingerprint)) {
              skipped += 1
              continue
            }
            fingerprints.add(fingerprint)
            added.push(prompt)
          }
          if (!added.length) {
            return { ok: true, imported: 0, skipped, total: state.prompts.length }
          }
          const written = await commit([...state.prompts, ...added])
          if (!written.ok) return written
          return { ok: true, imported: added.length, skipped, total: state.prompts.length }
        }).catch(() => ({ ok: false, error: 'storage' }))
      }

      function exportLibrary() {
        return {
          kind: EXPORT_KIND,
          version: 1,
          exportedAt: new Date().toISOString(),
          prompts: state.prompts.map(prompt => ({ ...prompt, tags: prompt.tags.slice() })),
        }
      }

      return {
        subscribe,
        getSnapshot,
        load,
        savePrompt,
        createPrompts,
        deletePrompt,
        toggleFavorite,
        markUsed,
        importLibrary,
        exportLibrary,
      }
    }

    function PromptGlyph(props) {
      const size = props.size || 18
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        className: props.className,
        style: { display: 'block', flex: 'none' },
      },
        h('path', {
          d: 'M5.75 4.5h12.5a2.75 2.75 0 0 1 2.75 2.75v6.5a2.75 2.75 0 0 1-2.75 2.75h-6.1L7.5 20v-3.5h-1.75A2.75 2.75 0 0 1 3 13.75v-6.5A2.75 2.75 0 0 1 5.75 4.5Z',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M8 9h8M8 12.25h5.25',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
        }),
      )
    }

    function StarGlyph(props) {
      const size = props.size || 15
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      }, h('path', {
        d: 'm12 3.6 2.56 5.18 5.72.83-4.14 4.03.98 5.7L12 16.65l-5.12 2.69.98-5.7-4.14-4.03 5.72-.83L12 3.6Z',
        fill: props.filled ? 'currentColor' : 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinejoin: 'round',
      }))
    }

    function SearchGlyph(props) {
      const size = props.size || 15
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      },
        h('circle', { cx: 10.8, cy: 10.8, r: 6.3, stroke: 'currentColor', strokeWidth: 1.8 }),
        h('path', { d: 'm15.6 15.6 4 4', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
      )
    }

    function CloseGlyph(props) {
      const size = props.size || 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      }, h('path', {
        d: 'm6.5 6.5 11 11m0-11-11 11',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
      }))
    }

    function PlusGlyph(props) {
      const size = props.size || 15
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      }, h('path', {
        d: 'M12 5v14M5 12h14',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
      }))
    }

    function BatchGlyph(props) {
      const size = props.size || 14
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      },
        h('path', {
          d: 'M4 7h10M4 12h10M4 17h7M18 10.5v8M14 14.5h8',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
        }),
      )
    }

    function EditGlyph(props) {
      const size = props.size || 14
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      },
        h('path', { d: 'M4.5 19.5 5.4 15l9.8-9.8 3.6 3.6-9.8 9.8-4.5.9Z', stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round' }),
        h('path', { d: 'm13.8 6.6 3.6 3.6', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
      )
    }

    function TrashGlyph(props) {
      const size = props.size || 14
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      },
        h('path', { d: 'M5 7h14M9 7V4.8h6V7m-8 0 .7 12.2h8.6L17 7M10 10.5v5.2M14 10.5v5.2', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function UploadGlyph(props) {
      const size = props.size || 14
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      },
        h('path', { d: 'M12 15.5V5M8 8.8 12 4.8l4 4M5 14.5v4.7h14v-4.7', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function DownloadGlyph(props) {
      const size = props.size || 14
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      },
        h('path', { d: 'M12 4.5v10.5M8 11l4 4 4-4M5 14.5v4.7h14v-4.7', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }

    function cx(...names) {
      return names.filter(Boolean).join(' ')
    }

    function formComparable(form) {
      return JSON.stringify([
        form.id || '',
        form.title || '',
        form.content || '',
        form.category || '',
        form.tags || '',
        form.favorite === true,
      ])
    }

    function errorMessage(t, error) {
      if (error === 'title') return t('validationTitle')
      if (error === 'content') return t('validationContent')
      if (error === 'title-too-long') return t('titleTooLong')
      if (error === 'content-too-long') return t('contentTooLong')
      if (error === 'category-too-long') return t('categoryTooLong')
      if (error === 'conflict') return t('conflict')
      if (error === 'not-found') return t('notFound')
      if (error === 'not-ready') return t('libraryLoadFailed')
      if (error === 'library-too-large') return t('libraryTooLarge')
      if (error === 'limit') return t('limitReached')
      if (error === 'invalid') return t('importInvalid')
      return t('saveFailed')
    }

    function titleFromDraft(draft) {
      const lines = draft.split(/\r?\n/)
      for (const line of lines) {
        const trimmed = line.trim()
        if (trimmed) return clipText(trimmed, 60)
      }
      return ''
    }

    function normalizeRestoredForm(raw) {
      if (!isRecord(raw)) return null
      return {
        id: typeof raw.id === 'string' && raw.id ? raw.id : null,
        title: typeof raw.title === 'string' ? raw.title.slice(0, MAX_TITLE) : '',
        content: typeof raw.content === 'string' ? raw.content.slice(0, MAX_CONTENT) : '',
        category: typeof raw.category === 'string' ? raw.category.slice(0, MAX_CATEGORY) : '',
        tags: typeof raw.tags === 'string' ? raw.tags : '',
        favorite: raw.favorite === true,
        baseUpdatedAt: typeof raw.baseUpdatedAt === 'number' ? raw.baseUpdatedAt : null,
      }
    }

    function PromptFields(props) {
      const { t, value, onChange, categories, idPrefix, autoFocusTitle } = props
      const setField = field => (event) => {
        const target = event.target
        onChange({
          ...value,
          [field]: target.type === 'checkbox' ? target.checked : target.value,
        })
      }
      const listId = `${idPrefix}-categories`
      return h('div', { className: 'dshpb-fields' },
        h('label', { className: 'dshpb-field dshpb-field-wide' },
          h('span', { className: 'dshpb-field-label' }, t('titleLabel')),
          h('input', {
            className: 'dshpb-input',
            type: 'text',
            value: value.title,
            maxLength: MAX_TITLE,
            autoFocus: autoFocusTitle === true,
            autoComplete: 'off',
            placeholder: t('titlePlaceholder'),
            onChange: setField('title'),
          }),
        ),
        h('label', { className: 'dshpb-field' },
          h('span', { className: 'dshpb-field-label' }, t('categoryLabel')),
          h('input', {
            className: 'dshpb-input',
            type: 'text',
            value: value.category,
            maxLength: MAX_CATEGORY,
            autoComplete: 'off',
            list: listId,
            placeholder: t('categoryPlaceholder'),
            onChange: setField('category'),
          }),
          h('datalist', { id: listId },
            categories.map(category => h('option', { key: category, value: category })),
          ),
        ),
        h('label', { className: 'dshpb-field' },
          h('span', { className: 'dshpb-field-label' }, t('tagsLabel')),
          h('input', {
            className: 'dshpb-input',
            type: 'text',
            value: value.tags,
            autoComplete: 'off',
            placeholder: t('tagsPlaceholder'),
            onChange: setField('tags'),
          }),
        ),
        h('label', { className: 'dshpb-check', style: { gridColumn: '1 / -1', justifySelf: 'start' } },
          h('input', {
            type: 'checkbox',
            checked: value.favorite === true,
            onChange: setField('favorite'),
          }),
          h('span', null, t('favoriteLabel')),
        ),
        h('label', { className: 'dshpb-field dshpb-field-wide' },
          h('span', { className: 'dshpb-field-label' }, t('contentLabel')),
          h('textarea', {
            className: 'dshpb-input dshpb-textarea',
            value: value.content,
            maxLength: MAX_CONTENT,
            rows: 8,
            spellCheck: false,
            placeholder: t('contentPlaceholder'),
            onChange: setField('content'),
          }),
        ),
      )
    }

    function EmptyHint(props) {
      return h('div', { className: 'dshpb-empty' },
        h('p', { className: 'dshpb-empty-title' }, props.title),
        props.hint ? h('p', { className: 'dshpb-empty-hint' }, props.hint) : null,
        props.children || null,
      )
    }

    function readEditor(storage) {
      if (!storage) return null
      try {
        const raw = storage.getItem(EDITOR_KEY)
        if (!raw) return null
        const saved = JSON.parse(raw)
        if (!isRecord(saved) || !isRecord(saved.form) || typeof saved.original !== 'string') return null
        const form = normalizeRestoredForm(saved.form)
        if (!form) return null
        return { form, original: saved.original }
      } catch {
        return null
      }
    }

    function writeEditor(storage, editor) {
      if (!storage) return
      try {
        if (editor) storage.setItem(EDITOR_KEY, JSON.stringify(editor))
        else storage.removeItem(EDITOR_KEY)
      } catch {
        // The editor is still usable when tab-scoped draft persistence is unavailable.
      }
    }

    function apply(ctx) {
      const t = ctx.locale.bind(NS)
      ctx.effect(() => ctx.locale.register(NS, STRINGS), 'dsh-promptbox: dictionaries')

      const store = createStore()
      store.load()
      const platformProbe = typeof navigator === 'undefined'
        ? ''
        : `${navigator.platform || ''} ${navigator.userAgent || ''}`
      const shortcutLabel = /Mac|iPhone|iPad|iPod/i.test(platformProbe) ? '⌘⌥K' : 'Ctrl+Alt+K'
      const subscribeLocale = listener => ctx.locale.subscribe(listener)
      const getLocaleSnapshot = () => ctx.locale.getSnapshot()

      function useT() {
        useSyncExternalStore(subscribeLocale, getLocaleSnapshot, getLocaleSnapshot)
        return t
      }

      function useLibrary() {
        return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
      }

      const controller = {
        active: null,
        targets: new Set(),
        pendingOpenAt: 0,
      }

      ctx.effect(() => {
        if (typeof document === 'undefined') return undefined
        const previous = document.head.querySelector('style[data-dsh-promptbox-style]')
        if (previous) previous.remove()
        const style = document.createElement('style')
        style.setAttribute('data-dsh-promptbox-style', '')
        style.textContent = CSS
        document.head.appendChild(style)
        return () => style.remove()
      }, 'dsh-promptbox: styles')

      ctx.effect(() => {
        if (typeof window === 'undefined' || typeof document === 'undefined') return undefined
        const onKeyDown = (event) => {
          if (event.defaultPrevented || event.repeat || event.isComposing) return
          if (!(event.metaKey || event.ctrlKey) || !event.altKey || event.shiftKey) return
          if (event.code !== 'KeyK') return
          if (typeof event.getModifierState === 'function' && event.getModifierState('AltGraph')) return
          const active = controller.active
          if (active && active.isOpen()) {
            event.preventDefault()
            event.stopPropagation()
            active.requestClose()
            return
          }
          if (document.querySelector('[aria-modal="true"]')) return
          event.preventDefault()
          event.stopPropagation()
          if (active) {
            active.toggle()
            return
          }
          controller.pendingOpenAt = Date.now()
          const layout = ctx.get('layout')
          if (layout && typeof layout.selectPanel === 'function') layout.selectPanel('conversation')
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => window.removeEventListener('keydown', onKeyDown, true)
      }, 'dsh-promptbox: shortcut')

      function PromptLibraryPage() {
        const translate = useT()
        const library = useLibrary()
        const [query, setQuery] = useState('')
        const [filter, setFilter] = useState('all')
        const [category, setCategory] = useState('')
        const [editor, setEditor] = useState(() => {
          try {
            return readEditor(window.sessionStorage)
          } catch {
            return null
          }
        })
        const [notice, setNotice] = useState(null)
        const [formError, setFormError] = useState(null)
        const [saving, setSaving] = useState(false)
        const [formKey, setFormKey] = useState(0)
        const [batchOpen, setBatchOpen] = useState(false)
        const [batch, setBatch] = useState({
          text: '',
          mode: 'auto',
          items: [],
          category: '',
          tags: '',
          favorite: false,
        })
        const [batchError, setBatchError] = useState(null)
        const [batchBusy, setBatchBusy] = useState(false)
        const fileRef = useRef(null)
        const editorRef = useRef(null)
        const batchRef = useRef(null)
        const searchRef = useRef(null)
        const form = editor ? editor.form : null
        const libraryReady = library.status === 'ready'

        const categories = useMemo(() => categoriesOf(library.prompts), [library.prompts])
        const visible = useMemo(
          () => filterPrompts(library.prompts, { query, filter, category }),
          [library.prompts, query, filter, category],
        )
        const favorites = useMemo(
          () => library.prompts.filter(prompt => prompt.favorite).length,
          [library.prompts],
        )
        const dirty = !!editor && formComparable(editor.form) !== editor.original

        useEffect(() => {
          try {
            writeEditor(window.sessionStorage, editor)
          } catch {
            // writeEditor already handles storage failures.
          }
        }, [editor])

        useEffect(() => {
          if (!notice || notice.kind !== 'ok') return undefined
          const timer = setTimeout(() => setNotice(null), NOTICE_MS)
          return () => clearTimeout(timer)
        }, [notice])

        useEffect(() => {
          if (category && !categories.includes(category)) setCategory('')
        }, [category, categories])

        function confirmDiscard() {
          return !dirty || window.confirm(translate('discardChanges'))
        }

        function updateForm(next) {
          setFormError(null)
          setEditor(previous => previous ? { ...previous, form: next } : previous)
        }

        function scrollToEditor() {
          requestAnimationFrame(() => {
            const section = editorRef.current
            if (section && typeof section.scrollIntoView === 'function') {
              section.scrollIntoView({ block: 'nearest' })
            }
          })
        }

        function resetBatch() {
          setBatch({
            text: '',
            mode: 'auto',
            items: [],
            category: '',
            tags: '',
            favorite: false,
          })
          setBatchError(null)
        }

        function confirmBatchDiscard() {
          return !batchOpen || !batch.text.trim() || window.confirm(translate('discardChanges'))
        }

        function scrollToBatch() {
          requestAnimationFrame(() => {
            const section = batchRef.current
            if (section && typeof section.scrollIntoView === 'function') {
              section.scrollIntoView({ block: 'nearest' })
            }
          })
        }

        function openBatch() {
          if (saving || batchBusy || batchOpen) return
          if (!confirmDiscard()) return
          setEditor(null)
          setFormError(null)
          resetBatch()
          setBatchOpen(true)
          setNotice(null)
          scrollToBatch()
        }

        function closeBatch() {
          if (batchBusy) return
          if (!confirmBatchDiscard()) return
          setBatchOpen(false)
          resetBatch()
        }

        function closeBatchForEditor() {
          if (batchOpen) {
            if (!confirmBatchDiscard()) return false
            setBatchOpen(false)
            resetBatch()
          }
          return true
        }

        function openNew() {
          if (saving || batchBusy) return
          if (!closeBatchForEditor()) return
          if (!confirmDiscard()) return
          const next = { id: null, title: '', content: '', category: '', tags: '', favorite: false, baseUpdatedAt: null }
          setEditor({ form: next, original: formComparable(next) })
          setFormKey(key => key + 1)
          setFormError(null)
          setNotice(null)
          scrollToEditor()
        }

        function openEdit(prompt) {
          if (saving || batchBusy) return
          if (!closeBatchForEditor()) return
          if (!confirmDiscard()) return
          const next = {
            id: prompt.id,
            title: prompt.title,
            content: prompt.content,
            category: prompt.category || '',
            tags: prompt.tags.join(', '),
            favorite: prompt.favorite,
            baseUpdatedAt: prompt.updatedAt,
          }
          setEditor({ form: next, original: formComparable(next) })
          setFormKey(key => key + 1)
          setFormError(null)
          setNotice(null)
          scrollToEditor()
        }

        function closeEditor() {
          if (saving) return
          if (!confirmDiscard()) return
          setFormError(null)
          setEditor(null)
        }

        async function saveEditor(event) {
          if (event) event.preventDefault()
          if (!editor || saving) return
          setSaving(true)
          setFormError(null)
          try {
            const payload = { ...editor.form }
            if (payload.id && typeof payload.baseUpdatedAt === 'number') {
              payload.expectedUpdatedAt = payload.baseUpdatedAt
            }
            const result = await store.savePrompt(payload)
            if (!result.ok) {
              setFormError(errorMessage(translate, result.error))
              return
            }
            setEditor(null)
            setFormError(null)
            setNotice({ kind: 'ok', text: translate('saved') })
            requestAnimationFrame(() => {
              if (searchRef.current) searchRef.current.focus()
            })
          } finally {
            setSaving(false)
          }
        }

        async function handleDelete(prompt) {
          if (saving || batchBusy) return
          if (!window.confirm(translate('deleteConfirm', { title: prompt.title }))) return
          const result = await store.deletePrompt(prompt.id)
          if (!result.ok) {
            setNotice({ kind: 'error', text: errorMessage(translate, result.error) })
            return
          }
          if (editor && editor.form.id === prompt.id) setEditor(null)
          setNotice({ kind: 'ok', text: translate('deleted') })
          requestAnimationFrame(() => {
            if (searchRef.current) searchRef.current.focus()
          })
        }

        async function handleToggleFavorite(prompt) {
          if (editor && editor.form.id === prompt.id) return
          const result = await store.toggleFavorite(prompt.id)
          if (!result.ok) setNotice({ kind: 'error', text: errorMessage(translate, result.error) })
        }

        async function handleImportFile(event) {
          const input = event.target
          const file = input.files && input.files[0]
          input.value = ''
          if (!file) return
          if (file.size > MAX_IMPORT_BYTES) {
            setNotice({ kind: 'error', text: translate('importTooLarge') })
            return
          }
          let text
          try {
            text = await file.text()
          } catch {
            setNotice({ kind: 'error', text: translate('importReadFailed') })
            return
          }
          const result = await store.importLibrary(text)
          if (!result.ok) {
            setNotice({ kind: 'error', text: errorMessage(translate, result.error) })
            return
          }
          setNotice({
            kind: 'ok',
            text: translate('importDone', { imported: result.imported, skipped: result.skipped }),
          })
        }

        function handleExport() {
          try {
            const payload = store.exportLibrary()
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const anchor = document.createElement('a')
            anchor.href = url
            anchor.download = `dsh-promptbox-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`
            document.body.appendChild(anchor)
            anchor.click()
            anchor.remove()
            setTimeout(() => URL.revokeObjectURL(url), 1000)
            setNotice({ kind: 'ok', text: translate('exportDone') })
          } catch {
            setNotice({ kind: 'error', text: translate('exportFailed') })
          }
        }

        function updateBatchText(event) {
          const text = event.target.value
          setBatch(previous => ({
            ...previous,
            text,
            items: batchPromptsFromText(text, previous.mode),
          }))
          setBatchError(null)
        }

        function updateBatchMode(event) {
          const mode = event.target.value
          setBatch(previous => ({
            ...previous,
            mode,
            items: batchPromptsFromText(previous.text, mode),
          }))
          setBatchError(null)
        }

        function updateBatchField(field) {
          return (event) => {
            const target = event.target
            setBatch(previous => ({
              ...previous,
              [field]: target.type === 'checkbox' ? target.checked : target.value,
            }))
            setBatchError(null)
          }
        }

        function updateBatchTitle(index, title) {
          setBatch(previous => ({
            ...previous,
            items: previous.items.map((item, itemIndex) => (
              itemIndex === index ? { ...item, title } : item
            )),
          }))
          setBatchError(null)
        }

        async function saveBatch() {
          if (batchBusy || !libraryReady) return
          if (!batch.items.length) {
            setBatchError(translate('batchNothingParsed'))
            return
          }
          if (batch.items.some(item => !item.title.trim())) {
            setBatchError(translate('batchTitleRequired'))
            return
          }
          if (batch.items.some(item => item.content.length > MAX_CONTENT)) {
            setBatchError(translate('contentTooLong'))
            return
          }
          if (batch.items.length > MAX_PROMPTS) {
            setBatchError(translate('limitReached'))
            return
          }
          setBatchBusy(true)
          setBatchError(null)
          try {
            const result = await store.createPrompts(batch.items.map(item => ({
              title: item.title.trim(),
              content: item.content,
              category: batch.category,
              tags: batch.tags,
              favorite: batch.favorite,
            })))
            if (!result.ok) {
              setBatchError(errorMessage(translate, result.error))
              return
            }
            const count = result.added
            setBatchOpen(false)
            resetBatch()
            setNotice({ kind: 'ok', text: translate('batchSaved', { count }) })
            requestAnimationFrame(() => {
              if (searchRef.current) searchRef.current.focus()
            })
          } finally {
            setBatchBusy(false)
          }
        }

        function emptyForFilters() {
          if (query.trim()) return translate('noResults')
          if (filter === 'favorites') return translate('emptyFavorites')
          if (filter === 'recent') return translate('emptyRecent')
          return translate('emptyFiltered')
        }

        const effectiveNotice = notice || (libraryReady && library.warning
          ? { kind: 'warn', text: translate('loadWarning') }
          : null)

        return h('div', { className: 'dshpb-page' },
          h('div', { className: 'dshpb-shell' },
            h('header', { className: 'dshpb-header' },
              h('div', { className: 'dshpb-header-copy' },
                h('div', { className: 'dshpb-brand-row' },
                  h('span', { className: 'dshpb-brand-icon' }, h(PromptGlyph, { size: 22 })),
                  h('h1', { className: 'dshpb-h1' }, translate('title')),
                  h('span', { className: 'dshpb-shortcut-badge' }, shortcutLabel),
                ),
                h('p', { className: 'dshpb-subtitle' }, translate('managementDescription')),
              ),
              h('div', { className: 'dshpb-header-actions' },
                h('button', {
                  type: 'button',
                  className: 'dshpb-btn dshpb-btn-primary',
                  onClick: openNew,
                  disabled: !libraryReady || saving || batchBusy,
                }, h(PlusGlyph, { size: 14 }), translate('newPrompt')),
                h('button', {
                  type: 'button',
                  className: 'dshpb-btn dshpb-btn-outline',
                  onClick: openBatch,
                  disabled: !libraryReady || saving || batchBusy || batchOpen,
                }, h(BatchGlyph, { size: 14 }), translate('batchButton')),
                h('button', {
                  type: 'button',
                  className: 'dshpb-btn dshpb-btn-outline',
                  onClick: () => fileRef.current && fileRef.current.click(),
                  disabled: !libraryReady,
                }, h(UploadGlyph, { size: 14 }), translate('import')),
                h('button', {
                  type: 'button',
                  className: 'dshpb-btn dshpb-btn-outline',
                  onClick: handleExport,
                  disabled: !libraryReady || library.prompts.length === 0,
                }, h(DownloadGlyph, { size: 14 }), translate('export')),
              ),
            ),
            effectiveNotice ? h('div', {
              className: `dshpb-notice is-${effectiveNotice.kind}`,
              role: effectiveNotice.kind === 'error' ? 'alert' : 'status',
            }, effectiveNotice.text) : null,
            batchOpen && libraryReady ? h('section', {
              ref: batchRef,
              className: 'dshpb-editor-card',
              'aria-label': translate('batchButton'),
            },
              h('h2', { className: 'dshpb-section-title' }, translate('batchButton')),
              h('p', { className: 'dshpb-batch-hint' }, translate('batchHint')),
              h('label', { className: 'dshpb-field' },
                h('span', { className: 'dshpb-field-label' }, translate('batchInputLabel')),
                h('textarea', {
                  className: 'dshpb-input dshpb-textarea dshpb-batch-textarea',
                  value: batch.text,
                  rows: 10,
                  autoFocus: true,
                  spellCheck: false,
                  placeholder: translate('batchInputPlaceholder'),
                  'aria-label': translate('batchInputLabel'),
                  onChange: updateBatchText,
                }),
              ),
              h('div', { className: 'dshpb-batch-options' },
                h('label', { className: 'dshpb-field' },
                  h('span', { className: 'dshpb-field-label' }, translate('batchModeLabel')),
                  h('select', {
                    className: 'dshpb-select',
                    value: batch.mode,
                    onChange: updateBatchMode,
                  },
                    h('option', { value: 'auto' }, translate('batchModeAuto')),
                    h('option', { value: 'numbered' }, translate('batchModeNumbered')),
                    h('option', { value: 'blank' }, translate('batchModeBlank')),
                    h('option', { value: 'lines' }, translate('batchModeLines')),
                  ),
                ),
                h('label', { className: 'dshpb-field' },
                  h('span', { className: 'dshpb-field-label' }, translate('categoryLabel')),
                  h('input', {
                    className: 'dshpb-input',
                    type: 'text',
                    value: batch.category,
                    maxLength: MAX_CATEGORY,
                    autoComplete: 'off',
                    list: 'dshpb-batch-categories',
                    placeholder: translate('categoryPlaceholder'),
                    onChange: updateBatchField('category'),
                  }),
                  h('datalist', { id: 'dshpb-batch-categories' },
                    categories.map(name => h('option', { key: name, value: name })),
                  ),
                ),
                h('label', { className: 'dshpb-field' },
                  h('span', { className: 'dshpb-field-label' }, translate('tagsLabel')),
                  h('input', {
                    className: 'dshpb-input',
                    type: 'text',
                    value: batch.tags,
                    autoComplete: 'off',
                    placeholder: translate('tagsPlaceholder'),
                    onChange: updateBatchField('tags'),
                  }),
                ),
                h('label', { className: 'dshpb-check' },
                  h('input', {
                    type: 'checkbox',
                    checked: batch.favorite,
                    onChange: updateBatchField('favorite'),
                  }),
                  h('span', null, translate('favoriteLabel')),
                ),
              ),
              batch.items.length
                ? h('div', { className: 'dshpb-batch-preview' },
                  h('div', { className: 'dshpb-batch-summary' }, translate('batchPreview', { count: batch.items.length })),
                  batch.items.map((item, index) => h('div', { className: 'dshpb-batch-item', key: index },
                    h('span', { className: 'dshpb-batch-index' }, String(index + 1)),
                    h('div', { className: 'dshpb-batch-item-body' },
                      h('input', {
                        className: 'dshpb-input',
                        type: 'text',
                        value: item.title,
                        maxLength: MAX_TITLE,
                        autoComplete: 'off',
                        placeholder: translate('titlePlaceholder'),
                        'aria-label': translate('batchTitleFor', { index: index + 1 }),
                        onChange: (event) => updateBatchTitle(index, event.target.value),
                      }),
                      h('div', { className: 'dshpb-batch-content' }, item.content),
                    ),
                  )),
                )
                : batch.text.trim()
                  ? h('p', { className: 'dshpb-batch-empty' }, translate('batchNothingParsed'))
                  : null,
              batchError ? h('div', { className: 'dshpb-form-message is-error', role: 'alert' }, batchError) : null,
              h('div', { className: 'dshpb-form-actions' },
                h('button', {
                  type: 'button',
                  className: 'dshpb-btn dshpb-btn-ghost',
                  onClick: closeBatch,
                  disabled: batchBusy,
                }, translate('cancel')),
                h('span', { className: 'dshpb-form-actions-spacer' }),
                h('button', {
                  type: 'button',
                  className: 'dshpb-btn dshpb-btn-primary',
                  onClick: saveBatch,
                  disabled: batchBusy || batch.items.length === 0,
                }, batchBusy ? translate('batchCreating') : translate('batchCreate', { count: batch.items.length })),
              ),
            ) : null,
            form && libraryReady ? h('section', {
              ref: editorRef,
              className: 'dshpb-editor-card',
              'aria-label': translate(form.id ? 'editPrompt' : 'newPrompt'),
            },
              h('h2', { className: 'dshpb-section-title' }, translate(form.id ? 'editPrompt' : 'newPrompt')),
              h('form', { onSubmit: saveEditor },
                h(PromptFields, {
                  key: `${form.id || 'new'}-${formKey}`,
                  t: translate,
                  value: form,
                  onChange: updateForm,
                  categories,
                  idPrefix: 'dshpb-manage',
                  autoFocusTitle: true,
                }),
                formError ? h('div', {
                  className: 'dshpb-form-message is-error',
                  role: 'alert',
                }, formError) : null,
                h('div', { className: 'dshpb-form-actions' },
                  h('button', {
                    type: 'button',
                    className: 'dshpb-btn dshpb-btn-ghost',
                    onClick: closeEditor,
                    disabled: saving,
                  }, translate('cancel')),
                  h('button', {
                    type: 'submit',
                    className: 'dshpb-btn dshpb-btn-primary',
                    disabled: saving,
                  }, translate('savePrompt')),
                ),
              ),
            ) : null,
            libraryReady ? h('section', { className: 'dshpb-toolbar', 'aria-label': translate('searchManage') },
              h('div', { className: 'dshpb-toolbar-row' },
                h('div', { className: 'dshpb-search-wrap' },
                  h('span', { className: 'dshpb-search-icon' }, h(SearchGlyph, { size: 15 })),
                  h('input', {
                    ref: searchRef,
                    className: 'dshpb-input dshpb-search',
                    type: 'search',
                    value: query,
                    autoComplete: 'off',
                    spellCheck: false,
                    placeholder: translate('searchManage'),
                    'aria-label': translate('searchManage'),
                    onChange: (event) => setQuery(event.target.value),
                  }),
                ),
                h('div', { className: 'dshpb-tabs' },
                  ['all', 'favorites', 'recent'].map(value => h('button', {
                    key: value,
                    type: 'button',
                    className: cx('dshpb-tab', filter === value && 'is-active'),
                    'aria-pressed': filter === value,
                    onClick: () => setFilter(value),
                  }, translate(value === 'all' ? 'filterAll' : value === 'favorites' ? 'filterFavorites' : 'filterRecent'))),
                ),
                categories.length
                  ? h('select', {
                    className: 'dshpb-select dshpb-category-picker',
                    value: category,
                    'aria-label': translate('categoryFilter'),
                    onChange: (event) => setCategory(event.target.value),
                  },
                    h('option', { value: '' }, translate('allCategories')),
                    categories.map(name => h('option', { key: name, value: name }, name)),
                  )
                  : null,
                h('span', { className: 'dshpb-count' }, translate('countSummary', {
                  count: library.prompts.length,
                  favorites,
                })),
              ),
            ) : null,
            !libraryReady
              ? h(EmptyHint, {
                title: translate(library.status === 'loading' ? 'libraryLoading' : 'libraryLoadFailed'),
                hint: library.status === 'error' ? translate('libraryLoadFailedHint') : '',
              },
                library.status === 'error'
                  ? h('button', {
                    type: 'button',
                    className: 'dshpb-btn dshpb-btn-primary',
                    onClick: () => { store.load() },
                  }, translate('retry'))
                  : null,
              )
              : library.prompts.length === 0
              ? h(EmptyHint, {
                title: translate('emptyManageTitle'),
                hint: translate('emptyManageHint', { shortcut: shortcutLabel }),
              },
                h('button', {
                  type: 'button',
                  className: 'dshpb-btn dshpb-btn-primary',
                  onClick: openNew,
                }, h(PlusGlyph, { size: 14 }), translate('newPrompt')),
              )
              : visible.length === 0
                ? h(EmptyHint, { title: emptyForFilters() })
                : h('div', { className: 'dshpb-grid' },
                  visible.map(prompt => h('article', { key: prompt.id, className: 'dshpb-card' },
                    h('div', { className: 'dshpb-card-head' },
                      h('h2', { className: 'dshpb-card-title' }, prompt.title),
                      h('button', {
                        type: 'button',
                        className: cx('dshpb-icon-btn', prompt.favorite && 'is-on'),
                        title: editor && editor.form.id === prompt.id
                          ? translate('editingPromptHint')
                          : translate(prompt.favorite ? 'ariaRemoveFavorite' : 'ariaAddFavorite', { title: prompt.title }),
                        'aria-label': editor && editor.form.id === prompt.id
                          ? translate('editingPromptHint')
                          : translate(prompt.favorite ? 'ariaRemoveFavorite' : 'ariaAddFavorite', { title: prompt.title }),
                        'aria-pressed': prompt.favorite,
                        disabled: !!editor && editor.form.id === prompt.id,
                        onClick: () => handleToggleFavorite(prompt),
                      }, h(StarGlyph, { filled: prompt.favorite, size: 15 })),
                    ),
                    prompt.category || prompt.tags.length
                      ? h('div', { className: 'dshpb-meta' },
                        prompt.category ? h('span', { className: 'dshpb-badge' }, prompt.category) : null,
                        prompt.tags.slice(0, 6).map(tag => h('span', { key: tag, className: 'dshpb-tag' }, tag)),
                        prompt.tags.length > 6 ? h('span', { className: 'dshpb-tag' }, `+${prompt.tags.length - 6}`) : null,
                      )
                      : null,
                    h('p', { className: 'dshpb-preview' }, prompt.content),
                    h('div', { className: 'dshpb-card-footer' },
                      h('span', { className: 'dshpb-usage' },
                        prompt.useCount > 0
                          ? translate('usedTimes', { count: prompt.useCount })
                          : translate('neverUsed'),
                      ),
                      h('div', { className: 'dshpb-card-actions' },
                        h('button', {
                          type: 'button',
                          className: 'dshpb-btn dshpb-btn-sm dshpb-btn-outline',
                          'aria-label': translate('ariaEditPrompt', { title: prompt.title }),
                          disabled: saving || batchBusy,
                          onClick: () => openEdit(prompt),
                        }, h(EditGlyph, { size: 14 }), translate('edit')),
                        h('button', {
                          type: 'button',
                          className: 'dshpb-btn dshpb-btn-sm dshpb-btn-danger',
                          'aria-label': translate('ariaDeletePrompt', { title: prompt.title }),
                          disabled: saving || batchBusy,
                          onClick: () => handleDelete(prompt),
                        }, h(TrashGlyph, { size: 14 }), translate('delete')),
                      ),
                    ),
                  )),
                ),
            h('input', {
              ref: fileRef,
              type: 'file',
              accept: '.json,application/json',
              style: { display: 'none' },
              onChange: handleImportFile,
              'aria-hidden': true,
              tabIndex: -1,
            }),
          ),
        )
      }

      function PromptPicker(props) {
        const translate = useT()
        const library = useLibrary()
        const { draft, locked, onClose, onManage, onInsert, onReplace, onBindClose } = props
        const [query, setQuery] = useState('')
        const [filter, setFilter] = useState('all')
        const [categoryFilter, setCategoryFilter] = useState('')
        const [tagFilter, setTagFilter] = useState('')
        const [activeIndex, setActiveIndex] = useState(0)
        const [view, setView] = useState('list')
        const [notice, setNotice] = useState(null)
        const [pendingReplace, setPendingReplace] = useState(null)
        const [saveForm, setSaveForm] = useState(null)
        const [saving, setSaving] = useState(false)
        const searchRef = useRef(null)
        const dialogRef = useRef(null)
        const rowRefs = useRef(new Map())
        const saveBaselineRef = useRef('')

        const categories = useMemo(() => categoriesOf(library.prompts), [library.prompts])
        const allTags = useMemo(() => {
          const tags = new Set()
          for (const prompt of library.prompts) {
            for (const tag of prompt.tags) tags.add(tag)
          }
          return [...tags].sort((a, b) => a.localeCompare(b))
        }, [library.prompts])
        const visible = useMemo(
          () => filterPrompts(library.prompts, {
            query,
            filter,
            category: categoryFilter,
            tag: tagFilter,
          }),
          [library.prompts, query, filter, categoryFilter, tagFilter],
        )
        const activePrompt = visible[activeIndex] || null
        const libraryReady = library.status === 'ready'
        const hasActiveFilters = Boolean(query.trim() || filter !== 'all' || categoryFilter || tagFilter)
        const saveDirty = view === 'save' && saveForm
          && formComparable(saveForm) !== saveBaselineRef.current

        useEffect(() => {
          setActiveIndex(index => {
            if (!visible.length) return 0
            return Math.min(Math.max(index, 0), visible.length - 1)
          })
        }, [visible.length])

        useEffect(() => {
          if (categoryFilter && !categories.includes(categoryFilter)) setCategoryFilter('')
          if (tagFilter && !allTags.includes(tagFilter)) setTagFilter('')
        }, [allTags, categories, categoryFilter, tagFilter])

        useEffect(() => {
          if (view !== 'list' || pendingReplace) return
          const current = activePrompt
          if (!current) return
          const row = rowRefs.current.get(current.id)
          if (row && typeof row.scrollIntoView === 'function') {
            row.scrollIntoView({ block: 'nearest' })
          }
        }, [activeIndex, activePrompt, view, pendingReplace])

        function insertPrompt(prompt) {
          if (locked) return
          if (onInsert(prompt)) return
          setNotice({ kind: 'error', text: translate('insertFailed') })
        }

        function replacePrompt(prompt) {
          if (locked) return
          if (onReplace(prompt)) return
          setNotice({ kind: 'error', text: translate('replaceFailed') })
        }

        function requestReplace(prompt) {
          if (locked) return
          if (draft.trim().length === 0) {
            replacePrompt(prompt)
            return
          }
          setPendingReplace(prompt)
        }

        function cancelReplace() {
          setPendingReplace(null)
          requestAnimationFrame(() => {
            if (searchRef.current) searchRef.current.focus()
          })
        }

        async function toggleFavorite(prompt) {
          const result = await store.toggleFavorite(prompt.id)
          if (!result.ok) setNotice({ kind: 'error', text: translate('saveFailed') })
        }

        function beginSaveDraft() {
          if (locked || !libraryReady || draft.trim().length === 0) return
          if (draft.length > MAX_CONTENT) {
            setNotice({ kind: 'error', text: translate('contentTooLong') })
            return
          }
          const initial = {
            id: null,
            title: titleFromDraft(draft),
            content: draft,
            category: '',
            tags: '',
            favorite: false,
            baseUpdatedAt: null,
          }
          saveBaselineRef.current = formComparable(initial)
          setSaveForm(initial)
          setPendingReplace(null)
          setNotice(null)
          setView('save')
        }

        function backToList() {
          if (saving) return
          if (saveDirty && !window.confirm(translate('discardChanges'))) return
          setSaveForm(null)
          saveBaselineRef.current = ''
          setPendingReplace(null)
          setView('list')
          setNotice(null)
        }

        function requestClose() {
          if (saving) return
          if (view === 'save' && saveDirty && !window.confirm(translate('discardChanges'))) return
          onClose()
        }

        useEffect(() => {
          if (typeof onBindClose === 'function') onBindClose(requestClose)
          return () => {
            if (typeof onBindClose === 'function') onBindClose(null)
          }
        })

        async function saveCurrentDraft(event) {
          if (event) event.preventDefault()
          if (locked || !libraryReady || !saveForm || saving) return
          setSaving(true)
          try {
            const result = await store.savePrompt(saveForm)
            if (!result.ok) {
              setNotice({ kind: 'error', text: errorMessage(translate, result.error) })
              return
            }
            setSaveForm(null)
            saveBaselineRef.current = ''
            setView('list')
            setQuery('')
            setFilter('all')
            setActiveIndex(0)
            setNotice({ kind: 'ok', text: translate('promptSaved') })
          } finally {
            setSaving(false)
          }
        }

        useEffect(() => {
          if (typeof document === 'undefined') return undefined
          const onKeyDown = (event) => {
            if (event.isComposing) return
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              if (pendingReplace) {
                cancelReplace()
                return
              }
              if (view === 'save') {
                backToList()
                return
              }
              onClose()
              return
            }
            if (event.key === 'Tab') {
              const root = dialogRef.current
              if (!root) return
              const focusable = Array.from(root.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
              )).filter(element => element.getClientRects().length > 0)
              if (!focusable.length) {
                event.preventDefault()
                return
              }
              const first = focusable[0]
              const last = focusable[focusable.length - 1]
              const active = document.activeElement
              if (event.shiftKey && (active === first || !root.contains(active))) {
                event.preventDefault()
                last.focus()
              } else if (!event.shiftKey && (active === last || !root.contains(active))) {
                event.preventDefault()
                first.focus()
              }
              return
            }
            if (view !== 'list' || pendingReplace) return
            if (document.activeElement !== searchRef.current) return
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              if (visible.length) setActiveIndex(index => (index + 1) % visible.length)
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              if (visible.length) setActiveIndex(index => (index - 1 + visible.length) % visible.length)
            } else if (event.key === 'Enter') {
              event.preventDefault()
              if (activePrompt) insertPrompt(activePrompt)
            }
          }
          document.addEventListener('keydown', onKeyDown, true)
          return () => document.removeEventListener('keydown', onKeyDown, true)
        }, [
          activePrompt,
          draft,
          filter,
          locked,
          onClose,
          onInsert,
          onReplace,
          pendingReplace,
          query,
          saveDirty,
          saving,
          translate,
          view,
          visible,
          activeIndex,
        ])

        const emptyText = !libraryReady
          ? translate(library.status === 'loading' ? 'libraryLoading' : 'libraryLoadFailed')
          : !library.prompts.length
            ? translate(library.warning ? 'loadWarning' : 'emptyLibrary')
            : query.trim() || categoryFilter || tagFilter
              ? translate('noResults')
              : filter === 'favorites' && !library.prompts.some(prompt => prompt.favorite)
                ? translate('emptyFavorites')
                : filter === 'recent' && !library.prompts.some(prompt => prompt.lastUsedAt)
                  ? translate('emptyRecent')
                  : translate('noResults')

        return h(React.Fragment, null,
          h('div', {
            className: 'dshpb-picker-root',
            role: 'presentation',
          },
            h('div', { className: 'dshpb-picker-mask', onMouseDown: requestClose }),
            h('div', {
              ref: dialogRef,
              className: 'dshpb-picker',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-labelledby': 'dshpb-picker-title',
              tabIndex: -1,
            },
              h('div', { className: 'dshpb-picker-head' },
                h('div', { className: 'dshpb-picker-title-wrap' },
                  h('h2', { className: 'dshpb-picker-title', id: 'dshpb-picker-title' },
                    translate(view === 'save' ? 'saveDraftTitle' : 'pickerTitle')),
                  view === 'list' && locked
                    ? h('p', { className: 'dshpb-picker-subtitle' }, translate('composerDisabled'))
                    : null,
                ),
                h('button', {
                  type: 'button',
                  className: 'dshpb-icon-btn dshpb-picker-close',
                  title: translate('close'),
                  'aria-label': translate('close'),
                  onClick: requestClose,
                }, h(CloseGlyph, { size: 16 })),
              ),
              view === 'list'
                ? h(React.Fragment, null,
                  !pendingReplace && libraryReady ? h('div', { className: 'dshpb-picker-controls' },
                    h('div', { className: 'dshpb-search-wrap dshpb-picker-search' },
                      h('span', { className: 'dshpb-search-icon' }, h(SearchGlyph, { size: 15 })),
                      h('input', {
                        ref: searchRef,
                        type: 'search',
                        className: 'dshpb-input dshpb-search',
                        value: query,
                        autoFocus: true,
                        autoComplete: 'off',
                        spellCheck: false,
                        placeholder: translate('searchPlaceholder'),
                        'aria-label': translate('searchPlaceholder'),
                        onChange: (event) => {
                          setQuery(event.target.value)
                          setActiveIndex(0)
                          setNotice(null)
                        },
                      }),
                    ),
                    h('div', { className: 'dshpb-tabs' },
                      ['all', 'favorites', 'recent'].map(value => h('button', {
                        key: value,
                        type: 'button',
                        className: cx('dshpb-tab', filter === value && 'is-active'),
                        'aria-pressed': filter === value,
                        onClick: () => {
                          setFilter(value)
                          setActiveIndex(0)
                          setNotice(null)
                        },
                      }, translate(value === 'all' ? 'filterAll' : value === 'favorites' ? 'filterFavorites' : 'filterRecent'))),
                    ),
                    categories.length ? h('select', {
                      className: 'dshpb-select dshpb-category-picker',
                      value: categoryFilter,
                      'aria-label': translate('categoryFilter'),
                      onChange: (event) => {
                        setCategoryFilter(event.target.value)
                        setActiveIndex(0)
                        setNotice(null)
                      },
                    },
                      h('option', { value: '' }, translate('allCategories')),
                      categories.map(name => h('option', { key: name, value: name }, name)),
                    ) : null,
                    allTags.length ? h('select', {
                      className: 'dshpb-select dshpb-category-picker',
                      value: tagFilter,
                      'aria-label': translate('tagFilter'),
                      onChange: (event) => {
                        setTagFilter(event.target.value)
                        setActiveIndex(0)
                        setNotice(null)
                      },
                    },
                      h('option', { value: '' }, translate('allTags')),
                      allTags.map(name => h('option', { key: name, value: name }, name)),
                    ) : null,
                    hasActiveFilters ? h('button', {
                      type: 'button',
                      className: 'dshpb-btn dshpb-btn-sm dshpb-btn-ghost',
                      onClick: () => {
                        setQuery('')
                        setFilter('all')
                        setCategoryFilter('')
                        setTagFilter('')
                        setActiveIndex(0)
                        setNotice(null)
                        requestAnimationFrame(() => {
                          if (searchRef.current) searchRef.current.focus()
                        })
                      },
                    }, translate('clearFilters')) : null,
                  ) : null,
                  notice ? h('div', {
                    className: cx('dshpb-form-message', notice.kind === 'error' ? 'is-error' : 'is-ok'),
                    style: { margin: '0 20px 10px' },
                    role: notice.kind === 'error' ? 'alert' : 'status',
                  }, notice.text) : null,
                  h('span', {
                    className: 'dshpb-sr-only',
                    role: 'status',
                    'aria-live': 'polite',
                    'aria-atomic': true,
                  }, activePrompt && !pendingReplace
                    ? translate('activePromptAnnouncement', {
                      index: activeIndex + 1,
                      total: visible.length,
                      title: activePrompt.title,
                    })
                    : ''),
                  pendingReplace
                    ? h('div', {
                      className: 'dshpb-confirm',
                      role: 'alertdialog',
                      'aria-labelledby': 'dshpb-replace-title',
                      'aria-describedby': 'dshpb-replace-description',
                    },
                      h('p', { className: 'dshpb-confirm-title', id: 'dshpb-replace-title' }, translate('replaceConfirmTitle')),
                      h('p', { className: 'dshpb-confirm-desc', id: 'dshpb-replace-description' },
                        translate('replaceConfirmDescription', { title: pendingReplace.title })),
                      h('div', { className: 'dshpb-confirm-actions' },
                        h('button', {
                          type: 'button',
                          className: 'dshpb-btn dshpb-btn-outline',
                          autoFocus: true,
                          onClick: cancelReplace,
                        }, translate('cancel')),
                        h('button', {
                          type: 'button',
                          className: 'dshpb-btn dshpb-btn-danger dshpb-btn-outline',
                          onClick: () => replacePrompt(pendingReplace),
                        }, translate('replaceConfirm')),
                      ),
                    )
                    : h('div', { className: 'dshpb-picker-list', role: 'list' },
                      visible.length === 0
                        ? h('div', { className: 'dshpb-picker-empty' },
                          h('span', null, emptyText),
                          library.status === 'error'
                            ? h('button', {
                              type: 'button',
                              className: 'dshpb-btn dshpb-btn-sm dshpb-btn-primary',
                              onClick: () => { store.load() },
                            }, translate('retry'))
                            : null,
                        )
                        : visible.map((prompt, index) => h('div', {
                          key: prompt.id,
                          className: cx('dshpb-row', index === activeIndex && 'is-active'),
                          role: 'listitem',
                          onMouseEnter: () => setActiveIndex(index),
                          ref: (node) => {
                            if (node) rowRefs.current.set(prompt.id, node)
                            else rowRefs.current.delete(prompt.id)
                          },
                        },
                          h('button', {
                            type: 'button',
                            className: 'dshpb-row-main',
                            disabled: locked,
                            onClick: () => insertPrompt(prompt),
                          },
                            h('div', { className: 'dshpb-row-head' },
                              h('span', { className: 'dshpb-row-title' }, prompt.title),
                              prompt.category ? h('span', { className: 'dshpb-badge' }, prompt.category) : null,
                            ),
                            h('div', { className: 'dshpb-row-preview' }, prompt.content),
                          ),
                          h('div', { className: 'dshpb-row-side' },
                            h('button', {
                              type: 'button',
                              className: cx('dshpb-icon-btn', prompt.favorite && 'is-on'),
                              title: translate(prompt.favorite ? 'ariaRemoveFavorite' : 'ariaAddFavorite', { title: prompt.title }),
                              'aria-label': translate(prompt.favorite ? 'ariaRemoveFavorite' : 'ariaAddFavorite', { title: prompt.title }),
                              'aria-pressed': prompt.favorite,
                              onClick: () => toggleFavorite(prompt),
                            }, h(StarGlyph, { filled: prompt.favorite, size: 14 })),
                            h('button', {
                              type: 'button',
                              className: 'dshpb-btn dshpb-btn-sm dshpb-btn-outline',
                              disabled: locked,
                              onClick: () => insertPrompt(prompt),
                            }, translate('insert')),
                            h('button', {
                              type: 'button',
                              className: 'dshpb-btn dshpb-btn-sm dshpb-btn-ghost',
                              disabled: locked,
                              onClick: () => requestReplace(prompt),
                            }, translate('replaceDraft')),
                          ),
                        )),
                    ),
                  !pendingReplace ? h('div', { className: 'dshpb-picker-footer' },
                    h('div', { className: 'dshpb-picker-footer-actions' },
                      h('button', {
                        type: 'button',
                        className: 'dshpb-btn dshpb-btn-sm dshpb-btn-outline',
                        disabled: locked || !libraryReady || draft.trim().length === 0,
                        title: draft.trim().length === 0 ? translate('draftEmptyHint') : undefined,
                        onClick: beginSaveDraft,
                      }, h(PlusGlyph, { size: 13 }), translate('saveDraft')),
                      h('button', {
                        type: 'button',
                        className: 'dshpb-btn dshpb-btn-sm dshpb-btn-ghost',
                        onClick: onManage,
                      }, translate('manage')),
                    ),
                    h('span', { className: 'dshpb-picker-hint' }, translate('pickerHint')),
                  ) : null,
                )
                : h('form', {
                  className: 'dshpb-picker-form',
                  onSubmit: saveCurrentDraft,
                },
                  h('div', { className: 'dshpb-picker-form-head' },
                    h('h3', { className: 'dshpb-picker-form-title' }, translate('saveDraftTitle')),
                  ),
                  h('p', { className: 'dshpb-picker-form-hint' }, translate('saveDraftNote')),
                  h(PromptFields, {
                    t: translate,
                    value: saveForm || { id: null, title: '', content: '', category: '', tags: '', favorite: false },
                    onChange: (next) => {
                      setSaveForm(next)
                      setNotice(null)
                    },
                    categories,
                    idPrefix: 'dshpb-save',
                    autoFocusTitle: true,
                  }),
                  notice ? h('div', {
                    className: cx('dshpb-form-message', notice.kind === 'error' ? 'is-error' : 'is-ok'),
                    role: notice.kind === 'error' ? 'alert' : 'status',
                  }, notice.text) : null,
                  h('div', { className: 'dshpb-form-actions' },
                    h('button', {
                      type: 'button',
                      className: 'dshpb-btn dshpb-btn-ghost',
                      onClick: backToList,
                      disabled: saving,
                    }, translate('back')),
                    h('span', { className: 'dshpb-form-actions-spacer' }),
                    h('button', {
                      type: 'submit',
                      className: 'dshpb-btn dshpb-btn-primary',
                      disabled: locked || !libraryReady || saving,
                    }, translate('savePrompt')),
                  ),
                ),
            ),
          ),
        )
      }

      function PromptTrigger(props) {
        const translate = useT()
        const [open, setOpen] = useState(false)
        const isOpenRef = useRef(false)
        const openPickerRef = useRef(() => false)
        const closePickerRef = useRef(() => {})
        const lockedRef = useRef(false)
        const returnFocusRef = useRef(null)
        const spanRef = useRef(null)
        const guardedCloseRef = useRef(null)
        const focusComposerRef = useRef(() => false)
        const buttonRef = useRef(null)
        const entryRef = useRef(null)
        const inputState = typeof props.useInput === 'function' ? props.useInput(state => state) : null
        const draft = inputState && typeof inputState.draft === 'string' ? inputState.draft : ''
        const draftRev = inputState && typeof inputState.draftRev === 'number' ? inputState.draftRev : 0
        const locked = !inputState
          || !props.inputActions
          || (inputState.phase !== 'plain' && inputState.phase !== 'claimed')
        lockedRef.current = locked
        focusComposerRef.current = () => {
          try {
            const sessions = ctx.get('sessions')
            const conversation = ctx.get('conversation')
            const scope = sessions && typeof sessions.scope === 'function'
              ? sessions.scope(props.sessionId)
              : undefined
            if (!scope || !conversation || !conversation.input || typeof conversation.input.for !== 'function') {
              return false
            }
            const input = conversation.input.for(scope)
            if (input && typeof input.focus === 'function') {
              input.focus()
              return true
            }
          } catch {
            // Fall back to the previously focused element or the trigger button.
          }
          return false
        }

        if (!entryRef.current) {
          entryRef.current = {
            sessionId: props.sessionId,
            isOpen: () => isOpenRef.current,
            open: () => {
              if (!lockedRef.current) openPickerRef.current({})
            },
            toggle: () => {
              if (isOpenRef.current) {
                if (guardedCloseRef.current) guardedCloseRef.current()
                else closePickerRef.current(true)
              }
              else if (!lockedRef.current) openPickerRef.current({})
            },
            requestClose: () => {
              if (guardedCloseRef.current) guardedCloseRef.current()
              else closePickerRef.current(true)
            },
          }
        }
        entryRef.current.sessionId = props.sessionId

        openPickerRef.current = (options) => {
          if (isOpenRef.current || lockedRef.current) return false
          const settings = options || {}
          if (settings.fromShortcutAfterNavigation) {
            returnFocusRef.current = null
          } else if (!returnFocusRef.current) {
            returnFocusRef.current = document.activeElement
          }
          try {
            const actions = props.inputActions
            const capture = actions && typeof actions.captureInsertion === 'function'
              ? actions.captureInsertion()
              : null
            isOpenRef.current = true
            setOpen(true)
            spanRef.current = capture
            return true
          } catch {
            return false
          }
        }

        closePickerRef.current = (restoreFocus, preferComposer) => {
          if (!isOpenRef.current) return
          isOpenRef.current = false
          setOpen(false)
          const target = returnFocusRef.current
          returnFocusRef.current = null
          spanRef.current = null
          guardedCloseRef.current = null
          if (restoreFocus !== false) {
            requestAnimationFrame(() => {
              if (preferComposer && focusComposerRef.current()) return
              const canRefocus = target
                && target !== document.body
                && target !== document.documentElement
                && target.isConnected
                && typeof target.focus === 'function'
                && target.getClientRects().length > 0
              try {
                if (canRefocus) target.focus()
                else if (buttonRef.current) buttonRef.current.focus()
              } catch {
                // Focus restoration is best-effort after the dialog closes.
              }
            })
          }
        }

        useEffect(() => {
          const entry = entryRef.current
          controller.targets.add(entry)
          controller.active = entry
          const pending = controller.pendingOpenAt
          if (pending && Date.now() - pending < 5000) {
            controller.pendingOpenAt = 0
            if (!lockedRef.current) openPickerRef.current({ fromShortcutAfterNavigation: true })
          }
          return () => {
            controller.targets.delete(entry)
            if (controller.active === entry) {
              const remaining = [...controller.targets]
              controller.active = remaining[remaining.length - 1] || null
            }
          }
        }, [props.sessionId])

        useEffect(() => {
          if (controller.targets.has(entryRef.current)) controller.active = entryRef.current
        }, [props.sessionId, draftRev])

        function handleInsert(prompt) {
          if (lockedRef.current) return false
          const actions = props.inputActions
          const capture = spanRef.current
          if (!actions || typeof actions.insertText !== 'function' || !capture) return false
          try {
            const inserted = actions.insertText(prompt.content, capture)
            if (!inserted) return false
            spanRef.current = null
            store.markUsed(prompt.id)
            closePickerRef.current(true, true)
            return true
          } catch {
            return false
          }
        }

        function handleReplace(prompt) {
          if (lockedRef.current) return false
          const actions = props.inputActions
          if (!actions || typeof actions.setDraft !== 'function') return false
          try {
            actions.setDraft(prompt.content)
            spanRef.current = null
            store.markUsed(prompt.id)
            closePickerRef.current(true, true)
            return true
          } catch {
            return false
          }
        }

        function handleManage() {
          closePickerRef.current(false)
          const layout = ctx.get('layout')
          if (layout && typeof layout.selectPanel === 'function') layout.selectPanel(NS)
        }

        return h(React.Fragment, null,
          h('button', {
            ref: buttonRef,
            type: 'button',
            className: 'dshpb-trigger',
            disabled: locked,
            title: locked ? translate('composerDisabled') : translate('composerTooltip', { shortcut: shortcutLabel }),
            'aria-label': translate('composerTrigger'),
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            onMouseDown: (event) => {
              if (event.button !== 0 || lockedRef.current) return
              returnFocusRef.current = document.activeElement
              event.preventDefault()
            },
            onClick: () => {
              if (isOpenRef.current) closePickerRef.current(true)
              else openPickerRef.current({})
            },
          },
            h(PromptGlyph, { size: 17 }),
            h('span', { className: 'dshpb-trigger-label' }, translate('composerTrigger')),
          ),
          open && typeof document !== 'undefined'
            ? ReactDOM.createPortal(h(PromptPicker, {
              draft,
              locked,
              onClose: () => closePickerRef.current(true),
              onManage: handleManage,
              onInsert: handleInsert,
              onReplace: handleReplace,
              onBindClose: (fn) => { guardedCloseRef.current = fn },
            }), document.body)
            : null,
        )
      }

      function SidebarIcon(props) {
        return h(PromptGlyph, {
          size: props.size || 20,
          className: cx('dshpb-sidebar-icon', props.active && 'is-active'),
        })
      }

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: NS,
        order: 30,
        label: () => t('sidebarLabel'),
      }, SidebarIcon))

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: NS,
      }, PromptLibraryPage))

      ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
        name: 'conversation.input.left',
        id: NS,
        order: 20,
        label: () => t('composerTrigger'),
      }, PromptTrigger))

    }

    return {
      __test: {
        STRINGS,
        STORAGE_KEY,
        EXPORT_KIND,
        MAX_PROMPTS,
        createStore,
        normalizeLibrary,
        normalizePrompt,
        normalizeTags,
        batchPromptsFromText,
        filterPrompts,
        categoriesOf,
      },
      inject: ['slots', 'locale'],
      apply,
    }
  },
})

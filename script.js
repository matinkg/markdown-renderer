/**
 * Main Application Script - Markdown Renderer
 * 
 * This is the main JavaScript file that handles all user interactions and application logic.
 * 
 * Key Features:
 * - Multi-file tab system for managing multiple documents
 * - Real-time markdown rendering with debouncing
 * - Theme switching (light/dark mode)
 * - Text direction controls (LTR/RTL)
 * - Markdown toolbar with formatting shortcuts
 * - Local storage persistence for user preferences
 * - Copy functionality with HTML styling preservation
 * - Responsive design adaptations
 * - Auto-render toggle with manual render option
 * - Full-height mode for immersive editing
 * 
 * Architecture:
 * - Event-driven with delegation for dynamic content
 * - Modular functions for specific features
 * - Debounced operations for performance
 * - Local storage integration for persistence
 * - Bootstrap integration for UI components
 * 
 * @author Matin KG
 * @version 1.0.0
 * @license MIT
 */

// Import application styles
import './style.css';
// Import the markdown rendering function
import { render } from './markdown-renderer.js';
// Import highlight.js themes as inline CSS for dynamic loading
import hljsThemeLight from 'highlight.js/styles/github.css?inline';
import hljsThemeDark from 'highlight.js/styles/github-dark.css?inline';
// Import markdown test file as a raw string
import markdownTestContent from './markdown-test.md?raw';

/**
 * Main application initialization
 * Waits for DOM to be fully loaded before setting up the application
 */
document.addEventListener('DOMContentLoaded', () => {
    /**
     * DOM Element References
     * Cache all frequently accessed DOM elements for performance
     */
    
    // Core editor elements
    const markdownInput = document.getElementById('markdown-input');        // Main textarea for markdown input
    const markdownOutput = document.getElementById('markdown-output');      // Output div for rendered markdown
    
    // Layout and column controls
    const toggleInputSwitch = document.getElementById('toggleInputSwitch'); // Toggle to show/hide input panel
    const inputColumn = document.getElementById('input-column');            // Left column container
    const inputColumnInner = inputColumn ? inputColumn.querySelector('.h-100') : null;
    const outputColumn = document.getElementById('output-column');          // Right column container
    const previewContainer = document.querySelector('.preview-container');
    const directionControlsContainer = document.getElementById('direction-controls-container');
    
    // Theme and appearance controls
    const themeSwitch = document.getElementById('themeSwitch');             // Dark/light mode toggle
    const themeSwitchLabel = document.querySelector('label[for="themeSwitch"]'); // Theme switch label for icon updates
    const themePicker = document.getElementById('themePicker');             // Settings theme swatch grid
    const themeSelector = document.getElementById('themeSelector');
    const themeSelectorToggle = document.getElementById('themeSelectorToggle');
    const themeSelectorCurrent = document.getElementById('themeSelectorCurrent');
    const themeSelectorSwatch = document.getElementById('themeSelectorSwatch');
    const rootElement = document.documentElement;                           // HTML root for theme attributes
    const fullHeightModeSwitch = document.getElementById('fullHeightModeSwitch'); // Full viewport height toggle

    const THEME_DEFS = {
        light: { id: 'light', label: 'Light', mode: 'light', swatchBg: '#f3f5f8', swatchSurface: '#ffffff', swatchAccent: '#0f8fbf' },
        sand: { id: 'sand', label: 'Sand', mode: 'light', swatchBg: '#f2efe8', swatchSurface: '#fffdf8', swatchAccent: '#3f6f4e' },
        paper: { id: 'paper', label: 'Paper', mode: 'light', swatchBg: '#f7f4ef', swatchSurface: '#ffffff', swatchAccent: '#1f2937' },
        ice: { id: 'ice', label: 'Ice', mode: 'light', swatchBg: '#eef6fb', swatchSurface: '#ffffff', swatchAccent: '#2a8fbd' },
        meadow: { id: 'meadow', label: 'Meadow', mode: 'light', swatchBg: '#eef6f0', swatchSurface: '#f7fcf8', swatchAccent: '#3f8f5a' },
        fog: { id: 'fog', label: 'Fog', mode: 'light', swatchBg: '#f0f2f5', swatchSurface: '#ffffff', swatchAccent: '#5b6b7c' },
        dark: { id: 'dark', label: 'Dark', mode: 'dark', swatchBg: '#0b1220', swatchSurface: '#121a2b', swatchAccent: '#4db8e0' },
        ocean: { id: 'ocean', label: 'Ocean', mode: 'dark', swatchBg: '#071a24', swatchSurface: '#0c2532', swatchAccent: '#2ec4b6' },
        forest: { id: 'forest', label: 'Forest', mode: 'dark', swatchBg: '#0f1a14', swatchSurface: '#15241b', swatchAccent: '#6fbf73' },
        midnight: { id: 'midnight', label: 'Midnight', mode: 'dark', swatchBg: '#080808', swatchSurface: '#141414', swatchAccent: '#f0b429' },
        graphite: { id: 'graphite', label: 'Graphite', mode: 'dark', swatchBg: '#1a1d21', swatchSurface: '#23272c', swatchAccent: '#9aa5b1' },
        ember: { id: 'ember', label: 'Ember', mode: 'dark', swatchBg: '#140e0c', swatchSurface: '#1c1411', swatchAccent: '#e8794a' },
    };

    let currentThemeId = 'dark';
    let lastLightThemeId = localStorage.getItem('markdownRendererLastLightTheme') || 'light';
    let lastDarkThemeId = localStorage.getItem('markdownRendererLastDarkTheme') || 'dark';
    
    // Rendering controls
    const autoRenderSwitch = document.getElementById('autoRenderSwitch');   // Auto-render toggle
    const manualRenderButton = document.getElementById('manualRenderButton'); // Manual render button
    const mathOnBtn = document.getElementById('mathOnBtn');
    const mathOffBtn = document.getElementById('mathOffBtn');
    
    // Text direction controls
    const textDirLtrBtn = document.getElementById('textDirLtrBtn');         // LTR text direction button
    const textDirRtlBtn = document.getElementById('textDirRtlBtn');         // RTL text direction button
    const inlineCodeDirLtrBtn = document.getElementById('inlineCodeDirLtrBtn'); // Inline code LTR button
    const inlineCodeDirRtlBtn = document.getElementById('inlineCodeDirRtlBtn'); // Inline code RTL button
    const codeDirLtrBtn = document.getElementById('codeDirLtrBtn');         // Code block LTR button
    const codeDirRtlBtn = document.getElementById('codeDirRtlBtn');         // Code block RTL button
    
    // Toolbar and utility elements
    const markdownToolbar = document.getElementById('markdown-toolbar');    // Formatting toolbar
    const charCountSpan = document.getElementById('char-count');            // Character count display
    const wordCountSpan = document.getElementById('word-count');            // Word count display
    const copyOutputBtn = document.getElementById('copyOutputBtn');         // Copy output button
    const printOutputBtn = document.getElementById('printOutputBtn');       // Print output button
    const pageLoader = document.getElementById('page-loader');              // Initial page loader overlay
    // Font size controls
    const inputFontSizeRange = document.getElementById('inputFontSizeRange');
    const outputFontSizeRange = document.getElementById('outputFontSizeRange');
    const inputFontSizeValue = document.getElementById('inputFontSizeValue');
    const outputFontSizeValue = document.getElementById('outputFontSizeValue');
    
    // File management elements
    const fileTabsContainer = document.getElementById('file-tabs-container'); // File tabs container
    const fileTabsList = document.querySelector('.tab-list');               // Scrollable tabs list
    const addTabBtn = document.getElementById('add-tab-btn');               // Add new file button
    const renameFileModal = document.getElementById('renameFileModal');     // Rename modal dialog
    const fileNameInput = document.getElementById('fileNameInput');         // Rename input field
    const confirmRenameBtn = document.getElementById('confirmRenameBtn');   // Rename confirm button
    const openFileBtn = document.getElementById('openFileBtn');
    const saveFileBtn = document.getElementById('saveFileBtn');
    const fileOpenInput = document.getElementById('file-open-input');
    const saveFilePrefixInput = document.getElementById('saveFilePrefixInput');
    const saveFileModal = document.getElementById('saveFileModal');
    const saveFileNameInput = document.getElementById('saveFileNameInput');
    const confirmSaveBtn = document.getElementById('confirmSaveBtn');

    /**
     * Application State Variables
     * These variables maintain the current state of the application
     */
    
    // Rendering and display preferences
    let isAutoRenderEnabled = true;          // Whether to render markdown automatically on input
    let isMathRenderEnabled = true;
    let currentTextDirection = 'ltr';        // Current text direction (ltr/rtl)
    let currentInlineCodeDirection = 'ltr';  // Current inline code direction
    let currentCodeDirection = 'ltr';        // Current code block direction
    let isFullHeightModeEnabled = false;     // Whether full-height mode is active

    // File management state
    let files = {};                          // Object storing all file data {id: {id, name, content}}
    let activeFileId = null;                 // ID of currently active/selected file

    /**
     * UI Synchronization Functions
     */

    // Must match the Bootstrap lg breakpoint used by the .col-lg-6 columns
    const sideBySideLayoutQuery = window.matchMedia('(min-width: 992px)');
    
    function resetHeaderHeights() {
        if (fileTabsContainer) fileTabsContainer.style.height = '';
        if (directionControlsContainer) directionControlsContainer.style.height = '';
    }

    /**
     * Moves file tabs between the input column and output header
     * depending on whether the input panel is visible
     */
    function relocateFileTabs(isInputVisible) {
        if (!fileTabsContainer || !directionControlsContainer || !inputColumnInner) return;

        resetHeaderHeights();

        if (isInputVisible) {
            inputColumnInner.insertBefore(fileTabsContainer, inputColumnInner.firstChild);
        } else {
            directionControlsContainer.insertBefore(fileTabsContainer, directionControlsContainer.firstChild);
        }
    }

    /**
     * Synchronizes header heights between input and output columns
     * Ensures both column headers have the same height for visual alignment
     * Called on window resize and layout changes
     */
    function syncHeaderHeights() {
        if (!toggleInputSwitch || !toggleInputSwitch.checked || !sideBySideLayoutQuery.matches) {
            resetHeaderHeights();
            return;
        }

        const tabsHeader = fileTabsContainer;
        const dirHeader = directionControlsContainer;
        if (!tabsHeader || !dirHeader) return;
        
        // Reset heights to natural values
        tabsHeader.style.height = '';
        dirHeader.style.height = '';
        
        // Calculate maximum height and apply to both
        const maxH = Math.max(tabsHeader.offsetHeight, dirHeader.offsetHeight);
        tabsHeader.style.height = `${maxH}px`;
        dirHeader.style.height = `${maxH}px`;
    }

    /**
     * Gracefully hides the page loader overlay once initialization completes
     * Ensures the transition runs only once and removes the element afterwards
     */
    function hidePageLoader() {
        if (!pageLoader || pageLoader.classList.contains('is-hidden')) {
            return;
        }

        document.body.classList.remove('loading');
        pageLoader.classList.add('is-hidden');

        setTimeout(() => {
            pageLoader?.remove();
        }, 600);
    }

    /**
     * File Management Functions
     * Handle creation, deletion, and management of multiple markdown files
     */

    /**
     * Generates a unique ID for new files based on timestamp
     * Ensures no ID conflicts by incrementing if timestamp already exists
     * 
     * @returns {number} Unique file identifier
     */
    function generateUniqueFileId() {
        let id = Date.now();
        // Handle rare case where multiple files created in same millisecond
        while (files[id]) {
            id++;
        }
        return id;
    }

    /**
     * Creates a new file object and adds it to the files collection
     * 
     * @param {string|null} name - Optional file name (defaults to 'New File')
     * @param {string} content - Initial content for the file (defaults to empty)
     * @returns {number} The ID of the newly created file
     */
    function createNewFile(name = null, content = '') {
        const id = generateUniqueFileId();
        const fileName = name || 'New File';
        
        // Create file object with all necessary properties
        files[id] = {
            id: id,
            name: fileName,
            content: content
        };
        
        return id;
    }

    /**
     * Switches the active file to the specified file ID
     * Saves current file content before switching and loads new file content
     * 
     * @param {number} fileId - The ID of the file to switch to
     */
    function switchToFile(fileId) {
        // Save current file content before switching
        if (activeFileId && files[activeFileId]) {
            files[activeFileId].content = markdownInput.value;
        }
        
        // Update active file ID
        activeFileId = fileId;
        
        // Load new file content into editor
        if (files[fileId]) {
            markdownInput.value = files[fileId].content;
            updateCounts();  // Update character/word counts
            
            // Re-render if auto-render is enabled
            if (isAutoRenderEnabled) {
                renderMarkdown();
            }
        }
        
        // Update tab UI to reflect new active state
        updateTabsUI();
        
        // Scroll active tab into view with slight delay for UI update
        setTimeout(() => {
            const activeTab = document.querySelector('.file-tab.active');
            if (activeTab) {
                activeTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }, 50);
    }

    /**
     * Deletes a file from the collection
     * Prevents deletion if it's the last remaining file
     * Automatically switches to another file if the deleted file was active
     * 
     * @param {number} fileId - The ID of the file to delete
     */
    function deleteFile(fileId) {
        // Prevent deletion of the last file (always keep at least one)
        if (Object.keys(files).length <= 1) {
            return;
        }
        
        // Remove file from collection
        delete files[fileId];
        
        // If deleted file was active, switch to another available file
        if (activeFileId === fileId) {
            const remainingIds = Object.keys(files);
            if (remainingIds.length > 0) {
                switchToFile(parseInt(remainingIds[0]));
            }
        }
        
        // Update tab UI to reflect changes
        updateTabsUI();
    }

    /**
     * Renames a file with the given new name
     * 
     * @param {number} fileId - The ID of the file to rename
     * @param {string} newName - The new name for the file
     */
    function renameFile(fileId, newName) {
        if (files[fileId]) {
            files[fileId].name = newName;
            updateTabsUI();  // Refresh tab display with new name
        }
    }

    /**
     * Shows the rename modal dialog for a specific file
     * Pre-fills the input with current file name and sets up focus
     * 
     * @param {number} fileId - The ID of the file to rename
     */
    function showRenameModal(fileId) {
        if (!files[fileId]) return;
        
        // Pre-fill input with current file name
        const currentName = files[fileId].name;
        fileNameInput.value = currentName;
        
        // Store file ID in button dataset for later retrieval
        confirmRenameBtn.dataset.fileId = fileId;
        
        // Show Bootstrap modal
        const modal = new bootstrap.Modal(renameFileModal);
        modal.show();
        
        // Focus and select input text when modal is fully shown
        renameFileModal.addEventListener('shown.bs.modal', () => {
            fileNameInput.focus();
            fileNameInput.select();  // Select all text for easy replacement
        }, { once: true });  // Only attach this listener once per modal show
    }

    /**
     * Handles confirmation of file rename operation
     * Retrieves new name from input and performs the rename if valid
     */
    function handleRenameConfirm() {
        const fileId = parseInt(confirmRenameBtn.dataset.fileId);
        const newName = fileNameInput.value.trim();
        
        // Only rename if new name is not empty and file exists
        if (newName && files[fileId]) {
            renameFile(fileId, newName);
        }
        
        // Hide the modal
        const modal = bootstrap.Modal.getInstance(renameFileModal);
        if (modal) {
            modal.hide();
        }
    }

    /**
     * Tab UI Management Functions
     */

    /**
     * Creates a DOM element for a file tab
     * 
     * @param {Object} file - The file object containing id, name, and content
     * @returns {HTMLDivElement} The created tab element
     */
    function createTabElement(file) {
        const tab = document.createElement('div');
        tab.className = `file-tab ${file.id === activeFileId ? 'active' : ''}`;
        tab.dataset.fileId = file.id;
        
        // Create tab HTML structure with icon, file name, and close button
        tab.innerHTML = `
            <span class="file-tab-icon" aria-hidden="true"><i class="bi bi-file-earmark-text"></i></span>
            <span class="file-tab-name">${file.name}</span>
            <button class="file-tab-close" type="button" title="Close file" aria-label="Close file">
                <i class="bi bi-x"></i>
            </button>
        `;
        
        return tab;
    }

    /**
     * Updates the entire tab UI by regenerating all tab elements
     * Called whenever files are added, removed, renamed, or switched
     */
    function updateTabsUI() {
        // Clear existing tabs
        fileTabsList.innerHTML = '';
        
        // Create new tab elements for all files
        Object.values(files).forEach(file => {
            const tabElement = createTabElement(file);
            fileTabsList.appendChild(tabElement);
        });
        
        // Ensure header heights remain synchronized
        syncHeaderHeights();
    }

    /**
     * Scrolls the tab list to show the rightmost (newest) tab
     * Called when new tabs are added to ensure they're visible
     */
    function scrollTabsToEnd() {
        if (!fileTabsList) return;
        fileTabsList.scrollLeft = fileTabsList.scrollWidth;
    }

    /**
     * Enables mouse-wheel / trackpad scrolling across the tab rail
     */
    function setupTabListScrolling() {
        if (!fileTabsList) return;

        fileTabsList.addEventListener('wheel', (event) => {
            const canScroll = fileTabsList.scrollWidth > fileTabsList.clientWidth;
            if (!canScroll) return;

            // Convert vertical wheel to horizontal scroll when needed
            const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
                ? event.deltaX
                : event.deltaY;

            if (delta === 0) return;

            event.preventDefault();
            fileTabsList.scrollLeft += delta;
        }, { passive: false });
    }

    /**
     * Initializes the file system on application startup
     * Attempts to restore saved files from localStorage, falls back to creating new file
     * 
     * Load Priority:
     * 1. Saved files from localStorage (new multi-file system)
     * 2. Legacy single file content from localStorage
     * 3. Empty new file as fallback
     */
    function initializeFiles() {
        const savedFiles = localStorage.getItem('markdownFiles');
        const savedActiveFileId = localStorage.getItem('markdownActiveFileId');
        
        // Try to load saved multi-file system
        if (savedFiles) {
            try {
                files = JSON.parse(savedFiles);
                activeFileId = savedActiveFileId ? parseInt(savedActiveFileId) : null;
                
                // Validate that active file ID still exists
                if (!activeFileId || !files[activeFileId]) {
                    const fileIds = Object.keys(files);
                    activeFileId = fileIds.length > 0 ? parseInt(fileIds[0]) : null;
                }
                
                // Load active file content into editor
                if (activeFileId && files[activeFileId]) {
                    markdownInput.value = files[activeFileId].content;
                }
                
                updateTabsUI();
                return;  // Successfully loaded, exit function
            } catch (e) {
                console.warn('Failed to load saved files:', e);
                // Continue to fallback logic below
            }
        }
        
        // Fallback: Create new file with legacy content or empty
        const savedInput = localStorage.getItem('markdownInputContent') || '';
        const firstFileId = createNewFile('New File', savedInput);
        switchToFile(firstFileId);
    }

    /**
     * Sanitizes a file name segment for safe use on disk
     *
     * @param {string} name - Raw name segment
     * @returns {string} Sanitized name
     */
    function sanitizeFileNameSegment(name) {
        return name
            .replace(/[<>:"/\\|?*\x00-\x1f]/g, '-')
            .replace(/\s+/g, ' ')
            .trim()
            .replace(/^\.+/, '') || 'untitled';
    }

    /**
     * Builds a save file name from prefix and tab name
     *
     * @param {string} prefix - Optional categorization prefix
     * @param {string} baseName - Tab/file base name (without extension)
     * @returns {string} File name with .md extension
     */
    function buildSaveFileName(prefix, baseName) {
        const safeBase = sanitizeFileNameSegment(baseName);
        const safePrefix = prefix ? sanitizeFileNameSegment(prefix) : '';
        let name = safePrefix ? `${safePrefix}-${safeBase}` : safeBase;
        if (!name.toLowerCase().endsWith('.md')) {
            name += '.md';
        }
        return name;
    }

    /**
     * Extracts a display name from a file path, stripping common extensions
     *
     * @param {string} path - Full file path or name
     * @returns {string} Base name for the tab
     */
    function extractFileNameFromPath(path) {
        const base = path.split(/[/\\]/).pop() || 'Untitled';
        return base.replace(/\.(md|markdown|txt)$/i, '') || 'Untitled';
    }

    /**
     * Downloads text content as a file (fallback when File System Access API is unavailable)
     *
     * @param {string} fileName - Target file name
     * @param {string} content - File content
     */
    function downloadTextFile(fileName, content) {
        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = fileName;
        anchor.click();
        URL.revokeObjectURL(url);
    }

    /**
     * Normalizes user-edited save file name and ensures .md extension
     *
     * @param {string} name - Raw file name from input
     * @returns {string} Safe file name with .md extension
     */
    function normalizeSaveFileName(name) {
        let trimmed = name.trim();
        if (!trimmed) return 'untitled.md';

        const base = trimmed.split(/[/\\]/).pop().replace(/\.(md|markdown)$/i, '');
        const safe = sanitizeFileNameSegment(base);
        return `${safe}.md`;
    }

    /**
     * Selects the editable portion of the save file name (without extension)
     */
    function selectSaveFileNameForEditing() {
        const name = saveFileNameInput.value;
        const dotIndex = name.toLowerCase().lastIndexOf('.md');
        if (dotIndex > 0) {
            saveFileNameInput.setSelectionRange(0, dotIndex);
        } else {
            saveFileNameInput.select();
        }
    }

    /**
     * Writes content to disk using the File System Access API or download fallback
     *
     * @param {string} fileName - Target file name
     * @param {string} content - File content
     */
    async function writeFileToDisk(fileName, content) {
        try {
            if (window.showSaveFilePicker) {
                const handle = await window.showSaveFilePicker({
                    suggestedName: fileName,
                    types: [{
                        description: 'Markdown',
                        accept: { 'text/markdown': ['.md', '.markdown'] }
                    }]
                });
                const writable = await handle.createWritable();
                await writable.write(content);
                await writable.close();
            } else {
                downloadTextFile(fileName, content);
            }
        } catch (err) {
            if (err.name !== 'AbortError') {
                console.error('Save failed:', err);
                downloadTextFile(fileName, content);
            }
        }
    }

    /**
     * Opens the save dialog with a pre-filled file name for a final edit
     */
    function showSaveFileModal() {
        if (!activeFileId || !files[activeFileId]) return;

        files[activeFileId].content = markdownInput.value;
        const prefix = saveFilePrefixInput?.value?.trim() || '';
        saveFileNameInput.value = buildSaveFileName(prefix, files[activeFileId].name);

        const modal = new bootstrap.Modal(saveFileModal);
        modal.show();

        saveFileModal.addEventListener('shown.bs.modal', () => {
            saveFileNameInput.focus();
            selectSaveFileNameForEditing();
        }, { once: true });
    }

    /**
     * Confirms save from the modal and writes the file to disk
     */
    async function handleSaveConfirm() {
        if (!activeFileId || !files[activeFileId]) return;

        const fileName = normalizeSaveFileName(saveFileNameInput.value);
        const content = markdownInput.value;

        const modal = bootstrap.Modal.getInstance(saveFileModal);
        if (modal) {
            modal.hide();
        }

        await writeFileToDisk(fileName, content);
    }

    /**
     * Saves the active file to disk with optional prefix from settings
     */
    function saveCurrentFile() {
        showSaveFileModal();
    }

    /**
     * Checks whether a dropped or selected file is a supported markdown/text file
     *
     * @param {File} file - File to validate
     * @returns {boolean} Whether the file can be opened
     */
    function isAcceptedMarkdownFile(file) {
        const name = file.name.toLowerCase();
        return /\.(md|markdown|txt)$/.test(name)
            || file.type === 'text/markdown'
            || file.type === 'text/plain'
            || file.type === '';
    }

    /**
     * Loads one or more local files into new tabs
     *
     * @param {File[]} fileList - Files to open
     */
    function loadFilesFromDisk(fileList) {
        const accepted = [...fileList].filter(isAcceptedMarkdownFile);
        if (accepted.length === 0) return;

        let lastFileId = null;
        let loaded = 0;

        accepted.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target.result;
                const name = extractFileNameFromPath(file.name);
                lastFileId = createNewFile(name, content);
                loaded++;
                if (loaded === accepted.length) {
                    switchToFile(lastFileId);
                    setTimeout(scrollTabsToEnd, 50);
                    if (isAutoRenderEnabled) {
                        renderMarkdown();
                    }
                }
            };
            reader.readAsText(file);
        });
    }

    /**
     * Opens a local file from the hidden file input
     *
     * @param {Event} event - File input change event
     */
    function handleFileOpen(event) {
        const files = event.target.files;
        if (files?.length) {
            loadFilesFromDisk(files);
        }
        event.target.value = '';
    }

    /**
     * Sets up drag-and-drop file opening on the input panel
     */
    function setupFileDropZone() {
        if (!inputColumn) return;

        const hasDroppedFiles = (event) => (
            event.dataTransfer?.types && [...event.dataTransfer.types].includes('Files')
        );

        const clearDropState = () => {
            inputColumn.classList.remove('file-drop-active');
        };

        const isLeavingDropZone = (event) => {
            const related = event.relatedTarget;
            return !related || !inputColumn.contains(related);
        };

        inputColumn.addEventListener('dragenter', (event) => {
            if (!hasDroppedFiles(event)) return;
            event.preventDefault();
            inputColumn.classList.add('file-drop-active');
        });

        inputColumn.addEventListener('dragleave', (event) => {
            if (!hasDroppedFiles(event)) return;
            if (isLeavingDropZone(event)) {
                clearDropState();
            }
        });

        inputColumn.addEventListener('dragover', (event) => {
            if (!hasDroppedFiles(event)) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
            inputColumn.classList.add('file-drop-active');
        });

        inputColumn.addEventListener('drop', (event) => {
            if (!hasDroppedFiles(event)) return;
            event.preventDefault();
            clearDropState();
            loadFilesFromDisk(event.dataTransfer.files);
        });

        // Clear overlay when drag is cancelled or ends outside the drop zone
        document.addEventListener('dragend', clearDropState);
        document.addEventListener('dragleave', (event) => {
            if (event.relatedTarget === null) {
                clearDropState();
            }
        });
    }

    /**
     * Utility Functions
     */

    /**
     * Creates a debounced version of a function that delays execution
     * Prevents excessive calls during rapid user input (like typing)
     * 
     * @param {Function} func - The function to debounce
     * @param {number} delay - Delay in milliseconds
     * @returns {Function} Debounced version of the function
     */
    function debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            // Clear previous timeout if function called again
            clearTimeout(timeoutId);
            // Set new timeout
            timeoutId = setTimeout(() => {
                func.apply(this, args);
            }, delay);
        };
    }

    /**
     * Updates the character and word count displays
     * Called whenever the input content changes
     */
    function updateCounts() {
        const text = markdownInput.value;
        const charCount = text.length;
        
        // Count words by splitting on whitespace and filtering empty strings
        const words = text.trim().split(/\s+/).filter(word => word.length > 0);
        const wordCount = text.trim() === '' ? 0 : words.length;

        // Update display elements if they exist
        if (charCountSpan) {
            charCountSpan.textContent = `Chars: ${charCount}`;
        }
        if (wordCountSpan) {
            wordCountSpan.textContent = `Words: ${wordCount}`;
        }
    }

    /**
     * Core Rendering Functions
     */

    /**
     * Main markdown rendering function
     * Converts markdown text to HTML and applies enhancements
     * 
     * Process:
     * 1. Get markdown text from input
     * 2. Render to HTML using markdown-renderer module
     * 3. Apply directional styling to inline code
     * 4. Enhance code blocks with headers and controls
     * 5. Apply directional styling to code blocks
     */
    function renderMarkdown() {
        const markdownText = markdownInput.value;
        const html = render(markdownText, isMathRenderEnabled);  // Use imported render function
        markdownOutput.innerHTML = html;

        // Apply post-processing enhancements
        applyInlineCodeDirectionToElements(currentInlineCodeDirection);
        enhanceCodeBlocks();
        applyCodeDirectionToBlocks(currentCodeDirection);
    }

    /**
     * Enhances code blocks with interactive features
     * 
     * This function transforms plain <pre><code> elements into enhanced code blocks with:
     * - Language identification and display
     * - Copy-to-clipboard functionality
     * - Collapsible content
     * - Custom styling wrapper
     * - Direction control integration
     * 
     * Process for each code block:
     * 1. Skip already processed blocks
     * 2. Wrap in container with direction support
     * 3. Detect and normalize language information
     * 4. Create interactive header with language label, copy button, and collapse toggle
     * 5. Add event listeners for copy and collapse functionality
     */
    function enhanceCodeBlocks() {
        // Track processed elements to avoid double-processing
        const processedPres = new Set();
        const COLLAPSE_PIXELS_PER_SECOND = 480;
        const MIN_COLLAPSE_DURATION = 0.25;
        const MAX_COLLAPSE_DURATION = 0.9;

            const setupCollapseAnimation = (wrapper, preElement) => {
            let storedHeight = null;
            let isAnimating = false;
            
            const measureHeight = () => {
                // Temporarily show element to measure its natural height
                const wasCollapsed = wrapper.classList.contains('collapsed');
                if (wasCollapsed) {
                    wrapper.classList.remove('collapsed');
                    preElement.style.height = 'auto';
                }
                
                const height = preElement.scrollHeight;
                
                if (wasCollapsed) {
                    preElement.style.height = '0px';
                    wrapper.classList.add('collapsed');
                }
                
                return height;
            };
            
            const animateToHeight = (targetHeight, callback) => {
                if (isAnimating) return;
                
                isAnimating = true;
                preElement.style.height = preElement.offsetHeight + 'px';
                
                // Force a reflow to ensure the height is set
                preElement.offsetHeight;
                
                // Set target height
                preElement.style.height = targetHeight + 'px';
                
                // Wait for animation to complete
                const onTransitionEnd = () => {
                    preElement.removeEventListener('transitionend', onTransitionEnd);
                    isAnimating = false;
                    if (callback) callback();
                };
                
                preElement.addEventListener('transitionend', onTransitionEnd);
                
                // Fallback timeout in case transitionend doesn't fire
                setTimeout(() => {
                    if (isAnimating) {
                        preElement.removeEventListener('transitionend', onTransitionEnd);
                        isAnimating = false;
                        if (callback) callback();
                    }
                }, 400); // Slightly longer than CSS transition duration
            };
            
            const handleCollapse = () => {
                if (isAnimating) return;
                
                // Store current height before collapsing
                storedHeight = measureHeight();
                
                // Start collapse animation
                animateToHeight(0, () => {
                    wrapper.classList.add('collapsed');
                });
            };
            
            const handleExpand = () => {
                if (isAnimating) return;
                
                wrapper.classList.remove('collapsed');
                
                // Use stored height or measure current height
                const targetHeight = storedHeight || measureHeight();
                
                // Start expand animation
                animateToHeight(targetHeight, () => {
                    // Reset to auto height after animation completes
                    preElement.style.height = 'auto';
                });
            };
            
            return { 
                prepareForCollapse: handleCollapse,
                handleExpand: handleExpand 
            };
        };
        
        markdownOutput.querySelectorAll('pre').forEach((preElement) => {
            // Skip already processed or wrapped elements
            if (processedPres.has(preElement) || preElement.parentElement.classList.contains('code-block-wrapper')) {
                return;
            }

            const codeElement = preElement.querySelector('code');
            if (!codeElement) return;  // Skip pre elements without code

            /**
             * STEP 1: Create wrapper container for the code block
             * This provides styling boundaries and direction control
             */
            const wrapper = document.createElement('div');
            wrapper.classList.add('code-block-wrapper');
            wrapper.dataset.codeDirection = currentCodeDirection;

            // Insert wrapper and move pre element inside it
            preElement.parentNode.insertBefore(wrapper, preElement);
            wrapper.appendChild(preElement);
            processedPres.add(preElement);  // Mark as processed

            /**
             * STEP 2: Language detection and normalization
             * Try multiple methods to determine the programming language:
             * 1. Look for 'language-*' CSS classes (markdown standard)
             * 2. Look for highlight.js supported language classes
             * 3. Default to 'plaintext' if none found
             */
            let language = 'plaintext';
            const langClass = Array.from(codeElement.classList).find(cls => cls.startsWith('language-'));
            
            if (langClass) {
                // Standard markdown language class found
                language = langClass.replace('language-', '');
            } else {
                // Check if any class matches a highlight.js supported language
                const potentialLangClass = Array.from(codeElement.classList).find(cls => hljs.getLanguage(cls));
                if (potentialLangClass) {
                    language = potentialLangClass;
                    // Ensure standard language class is present
                    if (!codeElement.classList.contains(`language-${language}`)) {
                        codeElement.classList.add(`language-${language}`);
                    }
                } else if (!codeElement.className.includes('language-')) {
                    // No language detected, add plaintext class
                    codeElement.classList.add('language-plaintext');
                }
            }
            
            // Ensure highlight.js class is present for styling
            if (!codeElement.classList.contains('hljs')) {
                codeElement.classList.add('hljs');
            }

            /**
             * STEP 3: Create interactive header elements
             * Header contains: language label, copy button, collapse toggle
             */
            const header = document.createElement('div');
            header.classList.add('code-block-header');

            // Language display label
            const langSpan = document.createElement('span');
            langSpan.classList.add('language');
            langSpan.textContent = language;

            // Copy to clipboard button
            const copyButton = document.createElement('button');
            copyButton.classList.add('btn', 'btn-soft', 'btn-sm', 'copy-code-button');
            copyButton.innerHTML = '<i class="bi bi-clipboard"></i>';
            copyButton.title = 'Copy code to clipboard';
            copyButton.setAttribute('aria-label', 'Copy code to clipboard');

            // Collapse/expand toggle icon
            const iconSpan = document.createElement('span');
            iconSpan.classList.add('collapse-icon');
            iconSpan.title = 'Toggle Collapse';

            // Assemble header elements
            header.appendChild(langSpan);
            header.appendChild(copyButton);
            header.appendChild(iconSpan);

            // Insert header before the code block
            wrapper.insertBefore(header, preElement);

            const collapseControls = setupCollapseAnimation(wrapper, preElement);

            /**
             * STEP 4: Copy functionality event handler
             * Uses Clipboard API for secure copying with visual feedback
             */
            copyButton.addEventListener('click', (e) => {
                e.stopPropagation();  // Prevent triggering collapse toggle
                const codeToCopy = codeElement.innerText;
                
                navigator.clipboard.writeText(codeToCopy).then(() => {
                    // Success feedback: Change icon and color
                    copyButton.innerHTML = '<i class="bi bi-check-lg"></i>';
                    copyButton.classList.add('copied');
                    
                    // Reset button after 2 seconds
                    setTimeout(() => {
                        copyButton.innerHTML = '<i class="bi bi-clipboard"></i>';
                        copyButton.classList.remove('copied');
                    }, 2000);
                }).catch(err => {
                    // Error feedback: Show error icon
                    console.error('Failed to copy code: ', err);
                    copyButton.innerHTML = '<i class="bi bi-x-octagon-fill text-danger"></i>';
                    setTimeout(() => { 
                        copyButton.innerHTML = '<i class="bi bi-clipboard"></i>'; 
                    }, 2000);
                });
            });

            /**
             * STEP 5: Collapse/expand functionality
             * Click anywhere on header (except copy button) to toggle collapse
             */
            header.addEventListener('click', (event) => {
                // Only collapse if not clicking the copy button
                if (!copyButton.contains(event.target)) {
                    if (wrapper.classList.contains('collapsed')) {
                        collapseControls.handleExpand();
                    } else {
                        collapseControls.prepareForCollapse();
                    }
                }
            });
        });
    }


    /**
     * Layout and UI Control Functions
     */

    /**
     * Toggles the visibility of the input area (left column)
     * When hidden, the output area expands to full width
     * Saves the preference to localStorage for persistence
     */
    function toggleInputArea() {
        const isInputVisible = toggleInputSwitch.checked;

        relocateFileTabs(isInputVisible);

        if (previewContainer) {
            previewContainer.classList.toggle('input-hidden', !isInputVisible);
        }
        
        if (isInputVisible) {
            // Show input: restore two-column layout
            inputColumn.classList.remove('hidden');
            outputColumn.classList.remove('full-width', 'col-lg-12');
            outputColumn.classList.add('col-lg-6');
            inputColumn.classList.add('col-lg-6');
        } else {
            // Hide input: expand output to full width
            inputColumn.classList.add('hidden');
            inputColumn.classList.remove('col-lg-6');
            outputColumn.classList.remove('col-lg-6');
            outputColumn.classList.add('full-width', 'col-lg-12');
        }
        
        // Persist preference and sync header heights
        localStorage.setItem('markdownRendererInputVisible', isInputVisible);
        syncHeaderHeights();
    }

    /**
     * Theme Management Functions
     */

    /**
     * Resolves a stored/requested theme id to a known theme definition
     *
     * @param {string} themeId - Theme identifier
     * @returns {{id: string, label: string, mode: 'light'|'dark', swatchBg: string, swatchAccent: string}}
     */
    function resolveTheme(themeId) {
        if (THEME_DEFS[themeId]) {
            return THEME_DEFS[themeId];
        }
        // Backward compatibility with older light/dark-only storage
        if (themeId === 'light' || themeId === 'dark') {
            return THEME_DEFS[themeId];
        }
        return THEME_DEFS.dark;
    }

    /**
     * Updates the active state of theme swatches in settings
     *
     * @param {string} themeId - Active theme id
     */
    function updateThemePickerUI(themeId) {
        if (!themePicker) return;
        const theme = resolveTheme(themeId);

        themePicker.querySelectorAll('.theme-option').forEach((button) => {
            const isActive = button.dataset.theme === theme.id;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        if (themeSelectorCurrent) {
            themeSelectorCurrent.textContent = theme.label;
        }

        if (themeSelectorSwatch) {
            const bgChip = themeSelectorSwatch.querySelector('[data-swatch="bg"]');
            const surfaceChip = themeSelectorSwatch.querySelector('[data-swatch="surface"]');
            const accentChip = themeSelectorSwatch.querySelector('[data-swatch="accent"]');
            if (bgChip) bgChip.style.background = theme.swatchBg;
            if (surfaceChip) surfaceChip.style.background = theme.swatchSurface;
            if (accentChip) accentChip.style.background = theme.swatchAccent;
        }
    }

    /**
     * Expands or collapses the theme selector panel
     *
     * @param {boolean} [forceExpanded] - Optional explicit expanded state
     */
    function setThemeSelectorExpanded(forceExpanded) {
        if (!themeSelector || !themeSelectorToggle || !themePicker) return;

        const shouldExpand = typeof forceExpanded === 'boolean'
            ? forceExpanded
            : !themeSelector.classList.contains('is-expanded');

        themeSelector.classList.toggle('is-expanded', shouldExpand);
        themeSelectorToggle.setAttribute('aria-expanded', shouldExpand ? 'true' : 'false');
        themePicker.hidden = !shouldExpand;
        localStorage.setItem('markdownRendererThemeSelectorExpanded', shouldExpand ? 'true' : 'false');
    }

    /**
     * Creates a single theme option button for the settings picker
     *
     * @param {Object} theme - Theme definition
     * @returns {HTMLButtonElement}
     */
    function createThemeOption(theme) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'theme-option';
        button.dataset.theme = theme.id;
        button.setAttribute('role', 'option');
        button.setAttribute('aria-label', `${theme.label} theme`);
        button.title = theme.label;
        button.innerHTML = `
            <span class="theme-swatch">
                <span class="theme-swatch-chip" style="background: ${theme.swatchBg}"></span>
                <span class="theme-swatch-chip" style="background: ${theme.swatchSurface}"></span>
                <span class="theme-swatch-chip" style="background: ${theme.swatchAccent}"></span>
            </span>
            <span class="theme-option-label">${theme.label}</span>
        `;
        button.addEventListener('click', () => applyTheme(theme.id));
        return button;
    }

    /**
     * Builds the theme swatch buttons inside the settings dropdown
     */
    function renderThemePicker() {
        if (!themePicker) return;

        themePicker.innerHTML = '';

        const groups = [
            { mode: 'light', label: 'Light', icon: 'bi-sun' },
            { mode: 'dark', label: 'Dark', icon: 'bi-moon-stars' },
        ];

        groups.forEach((group) => {
            const section = document.createElement('div');
            section.className = 'theme-group';
            section.dataset.mode = group.mode;

            const heading = document.createElement('div');
            heading.className = 'theme-group-label';
            heading.innerHTML = `<i class="bi ${group.icon}" aria-hidden="true"></i><span>${group.label}</span>`;

            const grid = document.createElement('div');
            grid.className = 'theme-group-grid';
            grid.setAttribute('role', 'listbox');
            grid.setAttribute('aria-label', `${group.label} themes`);

            Object.values(THEME_DEFS)
                .filter((theme) => theme.mode === group.mode)
                .forEach((theme) => grid.appendChild(createThemeOption(theme)));

            section.appendChild(heading);
            section.appendChild(grid);
            themePicker.appendChild(section);
        });

        updateThemePickerUI(currentThemeId);
    }

    /**
     * Applies a named theme to the application
     * Updates CSS theme attributes, highlight.js styles, icons, and persistence
     *
     * @param {string} themeId - Theme identifier from THEME_DEFS
     */
    function applyTheme(themeId) {
        const theme = resolveTheme(themeId);
        currentThemeId = theme.id;

        rootElement.setAttribute('data-theme', theme.id);
        rootElement.setAttribute('data-bs-theme', theme.mode);

        let hljsThemeStyle = document.getElementById('hljs-theme-style');
        if (!hljsThemeStyle) {
            hljsThemeStyle = document.createElement('style');
            hljsThemeStyle.id = 'hljs-theme-style';
            document.head.appendChild(hljsThemeStyle);
        }

        if (theme.mode === 'dark') {
            themeSwitchLabel.innerHTML = '<i class="bi bi-sun-fill"></i>';
            hljsThemeStyle.textContent = hljsThemeDark;
            lastDarkThemeId = theme.id;
            localStorage.setItem('markdownRendererLastDarkTheme', theme.id);
        } else {
            themeSwitchLabel.innerHTML = '<i class="bi bi-moon-stars-fill"></i>';
            hljsThemeStyle.textContent = hljsThemeLight;
            lastLightThemeId = theme.id;
            localStorage.setItem('markdownRendererLastLightTheme', theme.id);
        }

        if (themeSwitch) {
            themeSwitch.checked = theme.mode === 'dark';
        }

        updateThemePickerUI(theme.id);
        localStorage.setItem('markdownRendererTheme', theme.id);
    }

    /**
     * Toggles between the last used light and dark themes
     */
    function toggleTheme() {
        const current = resolveTheme(currentThemeId);
        if (current.mode === 'dark') {
            applyTheme(lastLightThemeId || 'light');
        } else {
            applyTheme(lastDarkThemeId || 'dark');
        }
    }

    /**
     * Rendering Control Functions
     */

    /**
     * Updates the auto-render state based on switch position
     * Enables/disables manual render button and triggers render if auto-enabled
     * Saves preference to localStorage
     */
    function updateAutoRenderState() {
        isAutoRenderEnabled = autoRenderSwitch.checked;
        manualRenderButton.disabled = isAutoRenderEnabled;  // Disable manual button when auto is on
        localStorage.setItem('markdownRendererAutoRender', isAutoRenderEnabled);
        
        // Immediately render if auto-render was just enabled
        if (isAutoRenderEnabled) {
            renderMarkdown();
        }
    }

    /**
     * Text Direction Control Functions
     * Support for LTR (Left-to-Right) and RTL (Right-to-Left) text rendering
     * Essential for multilingual support, especially Arabic and Persian text
     */

    /**
     * Sets the overall text direction for the output panel
     * Updates UI state, persists preference, and triggers re-render
     * 
     * @param {string} direction - Either 'ltr' or 'rtl'
     */
    function setTextDirection(direction) {
        currentTextDirection = direction;
        markdownOutput.dataset.textDirection = direction;  // CSS uses this for styling
        localStorage.setItem('markdownRendererTextDir', direction);  // Persist preference
        
        // Update button active states
        textDirLtrBtn.classList.toggle('active', direction === 'ltr');
        textDirRtlBtn.classList.toggle('active', direction === 'rtl');
        
        renderMarkdown();  // Re-render to apply direction changes
    }

    /**
     * Applies direction attribute to all inline code elements
     * Inline code may need different direction than surrounding text
     * 
     * @param {string} direction - Either 'ltr' or 'rtl'
     */
    function applyInlineCodeDirectionToElements(direction) {
        markdownOutput.querySelectorAll('code:not(pre code)').forEach(inlineCode => {
            inlineCode.dataset.inlineCodeDirection = direction;
        });
    }

    /**
     * Sets the direction for inline code elements (`code`)
     * Separate from general text direction for flexibility
     * 
     * @param {string} direction - Either 'ltr' or 'rtl'
     */
    function setInlineCodeDirection(direction) {
        currentInlineCodeDirection = direction;
        applyInlineCodeDirectionToElements(direction);
        localStorage.setItem('markdownRendererInlineCodeDir', direction);

        // Update button active states
        inlineCodeDirLtrBtn.classList.toggle('active', direction === 'ltr');
        inlineCodeDirRtlBtn.classList.toggle('active', direction === 'rtl');
    }

    /**
     * Applies direction attribute to all code block wrappers
     * Code blocks may contain mixed content requiring specific direction
     * 
     * @param {string} direction - Either 'ltr' or 'rtl'
     */
    function applyCodeDirectionToBlocks(direction) {
        markdownOutput.querySelectorAll('.code-block-wrapper').forEach(wrapper => {
            wrapper.dataset.codeDirection = direction;
        });
    }

    /**
     * Sets the direction for code blocks (```code```)
     * Independent control for code block text direction
     * 
     * @param {string} direction - Either 'ltr' or 'rtl'
     */
    function setCodeDirection(direction) {
        currentCodeDirection = direction;
        applyCodeDirectionToBlocks(direction);
        localStorage.setItem('markdownRendererCodeDir', direction);

        // Update button active states
        codeDirLtrBtn.classList.toggle('active', direction === 'ltr');
        codeDirRtlBtn.classList.toggle('active', direction === 'rtl');
    }

    function applyMarkdownSyntax(syntaxType) {
        const start = markdownInput.selectionStart;
        const end = markdownInput.selectionEnd;
        const selectedText = markdownInput.value.substring(start, end);
        const textBefore = markdownInput.value.substring(0, start);
        const textAfter = markdownInput.value.substring(end);
        let newText = '';
        let cursorPos = start;

        const wrapSelection = (beforeSyntax, afterSyntax, placeholder = '') => {
            if (selectedText) {
                newText = `${textBefore}${beforeSyntax}${selectedText}${afterSyntax}${textAfter}`;
                cursorPos = start + beforeSyntax.length + selectedText.length + afterSyntax.length;
            } else {
                newText = `${textBefore}${beforeSyntax}${placeholder}${afterSyntax}${textAfter}`;
                cursorPos = start + beforeSyntax.length;
                markdownInput.value = newText;
                markdownInput.setSelectionRange(cursorPos, cursorPos + placeholder.length);
                return;
            }
            markdownInput.value = newText;
            markdownInput.setSelectionRange(cursorPos, cursorPos);
        };

        const insertAtLineStart = (prefix, placeholder = '') => {
            let currentLineStart = textBefore.lastIndexOf('\n') + 1;
            let indentedPrefix = prefix;

            if (selectedText && selectedText.includes('\n')) {
                const lines = selectedText.split('\n');
                const firstSelectedLineStart = textBefore.lastIndexOf('\n') + 1;
                const textBeforeSelectionStart = markdownInput.value.substring(0, firstSelectedLineStart);
                const textAfterSelectionEnd = textAfter;

                const prefixedLines = lines.map(line => `${indentedPrefix}${line}`).join('\n');
                newText = `${textBeforeSelectionStart}${prefixedLines}${textAfterSelectionEnd}`;

                cursorPos = end + (lines.length * indentedPrefix.length);
                markdownInput.value = newText;
                markdownInput.setSelectionRange(firstSelectedLineStart + indentedPrefix.length, cursorPos);

            } else {
                const textBeforeLine = markdownInput.value.substring(0, currentLineStart);
                const currentLineContent = markdownInput.value.substring(currentLineStart).split('\n')[0];

                if (selectedText) {
                    newText = `${textBeforeLine}${indentedPrefix}${selectedText}${textAfter}`;
                    cursorPos = start + indentedPrefix.length;
                    const selectionEndPos = end + indentedPrefix.length;
                    markdownInput.value = newText;
                    markdownInput.setSelectionRange(cursorPos, selectionEndPos);
                } else {
                    newText = `${textBeforeLine}${indentedPrefix}${placeholder}${markdownInput.value.substring(currentLineStart)}`;
                    cursorPos = currentLineStart + indentedPrefix.length;
                    markdownInput.value = newText;
                    markdownInput.setSelectionRange(cursorPos, cursorPos + placeholder.length);
                }
            }
        };

        const insertOrderedListPrefix = (placeholder = 'List item') => {
            let currentLineStart = textBefore.lastIndexOf('\n') + 1;
            let prefixNum = 1;


            if (selectedText && selectedText.includes('\n')) {
                const lines = selectedText.split('\n');
                const firstSelectedLineStart = textBefore.lastIndexOf('\n') + 1;
                const textBeforeSelectionStart = markdownInput.value.substring(0, firstSelectedLineStart);
                const textAfterSelectionEnd = textAfter;

                const prefixedLines = lines.map((line, index) => `${index + prefixNum}. ${line}`).join('\n');
                newText = `${textBeforeSelectionStart}${prefixedLines}${textAfterSelectionEnd}`;

                cursorPos = end + (lines.length * 3) + (lines.length > 9 ? lines.length : 0);
                markdownInput.value = newText;
                markdownInput.setSelectionRange(firstSelectedLineStart + `${prefixNum}. `.length, cursorPos);
            } else {
                insertAtLineStart(`${prefixNum}. `, selectedText || placeholder);
            }
        };


        switch (syntaxType) {
            case 'bold': wrapSelection('**', '**', 'bold text'); break;
            case 'italic': wrapSelection('*', '*', 'italic text'); break;
            case 'strikethrough': wrapSelection('~~', '~~', 'strikethrough'); break;
            case 'inline-code': wrapSelection('`', '`', 'code'); break;
            case 'link':
                const url = prompt("Enter link URL:", "https://");
                if (url !== null && url.trim() !== "") {
                    wrapSelection('[', `](${url})`, selectedText || 'link text');
                } else { return; }
                break;
            case 'code-block':
                const language = prompt("Enter code language (optional):", "");
                const langStr = language ? language.trim() : '';
                const codePlaceholder = 'Your code here';
                const beforeBlock = (textBefore.length === 0 || textBefore.endsWith('\n\n') || textBefore.endsWith('\n')) ? `\`\`\`${langStr}\n` : `\n\`\`\`${langStr}\n`;
                const afterBlock = `\n\`\`\`` + (textAfter.startsWith('\n') ? '' : '\n');

                if (selectedText) {
                    newText = `${textBefore}${beforeBlock}${selectedText}${afterBlock}${textAfter}`;
                    cursorPos = start + beforeBlock.length + selectedText.length + afterBlock.length;
                } else {
                    newText = `${textBefore}${beforeBlock}${codePlaceholder}${afterBlock}${textAfter}`;
                    cursorPos = start + beforeBlock.length;
                    markdownInput.value = newText;
                    markdownInput.setSelectionRange(cursorPos, cursorPos + codePlaceholder.length);
                    return;
                }
                markdownInput.value = newText;
                markdownInput.setSelectionRange(cursorPos, cursorPos);
                break;
            case 'image':
                const altText = prompt("Enter image description (alt text):", "");
                if (altText === null) return;
                const imgUrl = prompt("Enter image URL:", "https://");
                if (imgUrl === null || imgUrl.trim() === "") return;

                let prefix = (textBefore.length > 0 && !textBefore.endsWith('\n')) ? '\n' : '';
                let suffix = (textAfter.length > 0 && !textAfter.startsWith('\n')) ? '\n' : '';
                const imageMarkdown = `![${altText || ''}](${imgUrl})`;

                newText = `${textBefore}${prefix}${imageMarkdown}${suffix}${textAfter}`;
                cursorPos = start + prefix.length + imageMarkdown.length;
                markdownInput.value = newText;
                markdownInput.setSelectionRange(cursorPos, cursorPos);
                break;
            case 'h1': insertAtLineStart('# ', 'Heading 1'); break;
            case 'h2': insertAtLineStart('## ', 'Heading 2'); break;
            case 'h3': insertAtLineStart('### ', 'Heading 3'); break;
            case 'ul-list': insertAtLineStart('- ', 'List item'); break;
            case 'ol-list': insertOrderedListPrefix('List item'); break;
            case 'blockquote': insertAtLineStart('> ', 'Blockquote'); break;
            case 'hr':
                let hrPrefix = '\n';
                if (textBefore.length > 0 && !textBefore.endsWith('\n\n')) {
                    hrPrefix = textBefore.endsWith('\n') ? '\n' : '\n\n';
                } else if (textBefore.length === 0) {
                    hrPrefix = '';
                }
                let hrSuffix = '\n';


                newText = `${textBefore}${hrPrefix}---\n${textAfter}`;
                cursorPos = start + hrPrefix.length + 4;
                markdownInput.value = newText;
                markdownInput.setSelectionRange(cursorPos, cursorPos);
                break;
        }

        markdownInput.focus();
        updateCounts();
        if (isAutoRenderEnabled) {
            setTimeout(() => {
                markdownInput.dispatchEvent(new Event('input', { bubbles: true }));
            }, 0);
        }
    }

    /**
     * Full-Height Mode Functions
     * Provides an immersive editing experience using the entire viewport
     */

    /**
     * Applies or removes full-height mode styling
     * Full-height mode makes the application use the entire browser viewport
     * 
     * @param {boolean} enabled - Whether to enable full-height mode
     */
    function applyFullHeightMode(enabled) {
        isFullHeightModeEnabled = enabled;
        if (enabled) {
            rootElement.classList.add('full-height-mode');  // CSS handles the viewport styling
        } else {
            rootElement.classList.remove('full-height-mode');
        }
    }

    /**
     * Toggles full-height mode based on switch state
     * Persists preference and ensures header synchronization
     */
    function toggleFullHeightMode() {
        applyFullHeightMode(fullHeightModeSwitch.checked);
        localStorage.setItem('markdownRendererFullHeightMode', fullHeightModeSwitch.checked);
        syncHeaderHeights();  // Re-sync headers after layout change
    }
    async function copyOutputWithStyling() {
        try {
            const outputElement = markdownOutput;
            
            if (!outputElement || !outputElement.innerHTML.trim()) {
                alert('No content to copy!');
                return;
            }

            const tempContainer = document.createElement('div');
            tempContainer.innerHTML = outputElement.innerHTML;
            
            const outputStyles = window.getComputedStyle(outputElement);
            
            const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        /* Include relevant CSS variables and styles */
        body {
            font-family: ${outputStyles.fontFamily};
            color: ${outputStyles.color};
            background-color: ${outputStyles.backgroundColor};
            line-height: ${outputStyles.lineHeight};
            margin: 0;
            padding: 16px;
        }
        
        /* Preserve table styling */
        table {
            border-collapse: collapse;
            margin: 1em 0;
            width: 100%;
        }
        
        table, th, td {
            border: 1px solid #ddd;
        }
        
        th, td {
            padding: 8px 12px;
            text-align: left;
        }
        
        th {
            background-color: #f5f5f5;
            font-weight: bold;
        }
        
        /* Preserve code styling */
        code {
            background-color: rgba(175, 184, 193, 0.2);
            padding: 2px 4px;
            border-radius: 3px;
            font-family: 'Courier New', Courier, monospace;
        }
        
        pre {
            background-color: #f6f8fa;
            border: 1px solid #e1e4e8;
            border-radius: 6px;
            padding: 16px;
            overflow: auto;
        }
        
        pre code {
            background-color: transparent;
            padding: 0;
        }
        
        /* Preserve heading styles */
        h1, h2, h3, h4, h5, h6 {
            margin-top: 1.5em;
            margin-bottom: 0.5em;
            font-weight: bold;
        }
        
        /* Preserve list styling */
        ul, ol {
            margin: 1em 0;
            padding-left: 2em;
        }
        
        /* Preserve blockquote styling */
        blockquote {
            margin: 1em 0;
            padding-left: 1em;
            border-left: 4px solid #ddd;
            color: #666;
        }
        
        /* Preserve link styling */
        a {
            color: #0d6efd;
            text-decoration: none;
        }
        
        a:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
${tempContainer.innerHTML}
</body>
</html>`;

            const clipboardItem = new ClipboardItem({
                'text/html': new Blob([htmlContent], { type: 'text/html' }),
                'text/plain': new Blob([outputElement.innerText], { type: 'text/plain' })
            });

            await navigator.clipboard.write([clipboardItem]);
            
            const originalText = copyOutputBtn.innerHTML;
            copyOutputBtn.innerHTML = '<i class="bi bi-check"></i> <span class="copy-text">Copied!</span>';
            copyOutputBtn.classList.add('is-copied');
            
            setTimeout(() => {
                copyOutputBtn.innerHTML = originalText;
                copyOutputBtn.classList.remove('is-copied');
            }, 2000);
            
        } catch (error) {
            console.error('Failed to copy:', error);
            
            try {
                await navigator.clipboard.writeText(markdownOutput.innerText);
                alert('Content copied as plain text (styled copy not supported in this browser)');
            } catch (fallbackError) {
                console.error('Fallback copy failed:', fallbackError);
                alert('Failed to copy content. Please try selecting and copying manually.');
            }
        }
    }

    /* ===== Print Support ===== */

    // Holds values temporarily changed for printing so they can be restored afterwards
    let printState = null;

    /**
     * Prepares the page for printing: always uses the light syntax-highlighting
     * palette (dark themes would print as pale text on white paper) and uses
     * the active file name as the document title (default PDF file name).
     * Safe to call multiple times.
     */
    function preparePrint() {
        if (printState) return;

        const hljsThemeStyle = document.getElementById('hljs-theme-style');
        printState = {
            hljsCss: hljsThemeStyle ? hljsThemeStyle.textContent : null,
            title: document.title
        };

        if (hljsThemeStyle) {
            hljsThemeStyle.textContent = hljsThemeLight;
        }

        const activeFile = files[activeFileId];
        if (activeFile && activeFile.name) {
            document.title = activeFile.name;
        }
    }

    /**
     * Restores everything changed by preparePrint()
     */
    function restoreAfterPrint() {
        if (!printState) return;

        const hljsThemeStyle = document.getElementById('hljs-theme-style');
        if (hljsThemeStyle && printState.hljsCss !== null) {
            hljsThemeStyle.textContent = printState.hljsCss;
        }
        document.title = printState.title;
        printState = null;
    }

    /**
     * Prints the rendered output (the print stylesheet hides all app chrome)
     */
    function printOutput() {
        if (!markdownOutput || !markdownOutput.innerHTML.trim()) {
            alert('No content to print!');
            return;
        }
        window.print();
    }

    window.addEventListener('beforeprint', preparePrint);
    window.addEventListener('afterprint', restoreAfterPrint);
    // Fallback for browsers that don't reliably fire beforeprint/afterprint
    const printMediaQuery = window.matchMedia('print');
    const handlePrintMediaChange = (event) => (event.matches ? preparePrint() : restoreAfterPrint());
    if (printMediaQuery.addEventListener) {
        printMediaQuery.addEventListener('change', handlePrintMediaChange);
    } else if (printMediaQuery.addListener) {
        printMediaQuery.addListener(handlePrintMediaChange);
    }

    /* ===== Font Size Controls ===== */
    function setInputFontSize(sizePx) {
        let size = sizePx;
        if (typeof sizePx === 'number') size = `${sizePx}px`;
        // accept values like '14px' or '14'
        if (typeof size === 'string' && size.endsWith('px')) {
            const numeric = parseInt(size.replace('px', ''), 10);
            if (inputFontSizeRange) inputFontSizeRange.value = numeric;
            size = `${numeric}px`;
        } else if (typeof size === 'string') {
            const numeric = parseInt(size, 10);
            if (!Number.isNaN(numeric) && inputFontSizeRange) inputFontSizeRange.value = numeric;
            size = `${numeric}px`;
        }
        rootElement.style.setProperty('--input-font-size', size);
        if (inputFontSizeValue) inputFontSizeValue.textContent = size;
        localStorage.setItem('markdownRendererInputFontSize', String(size));
    }

    function setOutputFontSize(sizePx) {
        let size = sizePx;
        if (typeof sizePx === 'number') size = `${sizePx}px`;
        if (typeof size === 'string' && size.endsWith('px')) {
            const numeric = parseInt(size.replace('px', ''), 10);
            if (outputFontSizeRange) outputFontSizeRange.value = numeric;
            size = `${numeric}px`;
        } else if (typeof size === 'string') {
            const numeric = parseInt(size, 10);
            if (!Number.isNaN(numeric) && outputFontSizeRange) outputFontSizeRange.value = numeric;
            size = `${numeric}px`;
        }
        rootElement.style.setProperty('--output-font-size', size);
        if (outputFontSizeValue) outputFontSizeValue.textContent = size;
        localStorage.setItem('markdownRendererOutputFontSize', String(size));
    }

    if (inputFontSizeRange) {
        inputFontSizeRange.addEventListener('input', (e) => {
            const val = parseInt(e.target.value, 10);
            setInputFontSize(val);
        });
    }

    if (outputFontSizeRange) {
        outputFontSizeRange.addEventListener('input', (e) => {
            const val = parseInt(e.target.value, 10);
            setOutputFontSize(val);
        });
    }


    const debouncedRender = debounce(renderMarkdown, 300);

    const debouncedSaveInput = debounce(() => {
        if (activeFileId && files[activeFileId]) {
            localStorage.setItem('markdownFiles', JSON.stringify(files));
            localStorage.setItem('markdownActiveFileId', activeFileId.toString());
        }
    }, 1000);

    toggleInputSwitch.addEventListener('change', toggleInputArea);
    themeSwitch.addEventListener('change', toggleTheme);
    autoRenderSwitch.addEventListener('change', updateAutoRenderState);
    manualRenderButton.addEventListener('click', renderMarkdown);
    fullHeightModeSwitch.addEventListener('change', toggleFullHeightMode);

    mathOnBtn.addEventListener('click', () => setMathRenderState(true));
    mathOffBtn.addEventListener('click', () => setMathRenderState(false));
    textDirLtrBtn.addEventListener('click', () => setTextDirection('ltr'));
    textDirRtlBtn.addEventListener('click', () => setTextDirection('rtl'));
    inlineCodeDirLtrBtn.addEventListener('click', () => setInlineCodeDirection('ltr'));
    inlineCodeDirRtlBtn.addEventListener('click', () => setInlineCodeDirection('rtl'));
    codeDirLtrBtn.addEventListener('click', () => setCodeDirection('ltr'));
    codeDirRtlBtn.addEventListener('click', () => setCodeDirection('rtl'));

    copyOutputBtn.addEventListener('click', copyOutputWithStyling);
    printOutputBtn.addEventListener('click', printOutput);

    openFileBtn.addEventListener('click', () => fileOpenInput.click());
    saveFileBtn.addEventListener('click', saveCurrentFile);
    fileOpenInput.addEventListener('change', handleFileOpen);
    setupFileDropZone();
    confirmSaveBtn.addEventListener('click', handleSaveConfirm);

    if (saveFileNameInput) {
        saveFileNameInput.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                handleSaveConfirm();
            }
        });
    }

    if (saveFilePrefixInput) {
        const debouncedSavePrefix = debounce(() => {
            localStorage.setItem('markdownRendererSaveFilePrefix', saveFilePrefixInput.value);
        }, 300);
        saveFilePrefixInput.addEventListener('input', debouncedSavePrefix);
    }

    markdownToolbar.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-syntax]');
        if (button) {
            event.preventDefault();
            applyMarkdownSyntax(button.dataset.syntax);
        }
    });

    markdownInput.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey) {
            let handled = false;
            switch (event.key.toLowerCase()) {
                case 'b':
                    applyMarkdownSyntax('bold');
                    handled = true;
                    break;
                case 'i':
                    applyMarkdownSyntax('italic');
                    handled = true;
                    break;
                case 'k':
                    applyMarkdownSyntax('link');
                    handled = true;
                    break;
                case 'o':
                    fileOpenInput.click();
                    handled = true;
                    break;
                case 's':
                    event.preventDefault();
                    saveCurrentFile();
                    handled = true;
                    break;
            }
            if (handled) {
                event.preventDefault();
            }
        }
    });

    
    addTabBtn.addEventListener('click', (event) => {
        if (event.altKey) {
            const newFileId = createNewFile('Markdown Test', markdownTestContent);
            switchToFile(newFileId);
            setTimeout(scrollTabsToEnd, 50);
        } else {
            const newFileId = createNewFile();
            switchToFile(newFileId);
            setTimeout(scrollTabsToEnd, 50);
        }
    });

    fileTabsList.addEventListener('click', (event) => {
        const tab = event.target.closest('.file-tab');
        if (!tab) return;

        const fileId = parseInt(tab.dataset.fileId);
        
        if (event.target.closest('.file-tab-close')) {
            event.stopPropagation();
            deleteFile(fileId);
            return;
        }
        
        if (fileId === activeFileId) {
            showRenameModal(fileId);
            return;
        }
        
        switchToFile(fileId);
    });

    fileTabsList.addEventListener('dblclick', (event) => {
        const tab = event.target.closest('.file-tab');
        if (!tab || event.target.closest('.file-tab-close')) return;

        const fileId = parseInt(tab.dataset.fileId);
        
        if (fileId === activeFileId) return;
        
        const nameSpan = tab.querySelector('.file-tab-name');
        
        if (!nameSpan || nameSpan.style.display === 'none') return;
        
        const currentName = nameSpan.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentName;
        input.className = 'file-tab-name editing';
        input.style.width = Math.max(nameSpan.offsetWidth, 100) + 'px';
        
        nameSpan.style.display = 'none';
        nameSpan.parentNode.insertBefore(input, nameSpan);
        
        input.focus();
        input.select();
        
        const finishEditing = () => {
            const newName = input.value.trim() || currentName;
            renameFile(fileId, newName);
            input.remove();
            nameSpan.style.display = '';
        };
        
        input.addEventListener('blur', finishEditing);
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                finishEditing();
            } else if (e.key === 'Escape') {
                input.value = currentName;
                finishEditing();
            }
        });
        
        event.stopPropagation();
    });

    confirmRenameBtn.addEventListener('click', handleRenameConfirm);
    
    fileNameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleRenameConfirm();
        }
    });

    markdownInput.addEventListener('input', () => {
        if (activeFileId && files[activeFileId]) {
            files[activeFileId].content = markdownInput.value;
        }
        updateCounts();
        if (isAutoRenderEnabled) {
            debouncedRender();
        }
        debouncedSaveInput();
    });


    initializeFiles();

    renderThemePicker();
    setupTabListScrolling();

    if (themeSelectorToggle) {
        themeSelectorToggle.addEventListener('click', () => setThemeSelectorExpanded());
    }

    const savedThemeSelectorExpanded = localStorage.getItem('markdownRendererThemeSelectorExpanded');
    setThemeSelectorExpanded(savedThemeSelectorExpanded === 'true');

    const savedTheme = localStorage.getItem('markdownRendererTheme') || 'dark';
    applyTheme(savedTheme);

    const savedAutoRender = localStorage.getItem('markdownRendererAutoRender');
    isAutoRenderEnabled = savedAutoRender !== null ? (savedAutoRender === 'true') : true;
    autoRenderSwitch.checked = isAutoRenderEnabled;
    updateAutoRenderState();

    const savedMathRender = localStorage.getItem('markdownRendererMathRender');
    const isMathInitiallyEnabled = savedMathRender !== null ? (savedMathRender === 'true') : true;
    setMathRenderState(isMathInitiallyEnabled);

    const savedTextDir = localStorage.getItem('markdownRendererTextDir') || 'ltr';
    setTextDirection(savedTextDir);

    const savedInlineCodeDir = localStorage.getItem('markdownRendererInlineCodeDir') || 'ltr';
    setInlineCodeDirection(savedInlineCodeDir);

    const savedCodeDir = localStorage.getItem('markdownRendererCodeDir') || 'ltr';
    setCodeDirection(savedCodeDir);

    const savedFullHeightMode = localStorage.getItem('markdownRendererFullHeightMode');
    isFullHeightModeEnabled = savedFullHeightMode === 'true';
    fullHeightModeSwitch.checked = isFullHeightModeEnabled;
    applyFullHeightMode(isFullHeightModeEnabled);

    const savedInputVisible = localStorage.getItem('markdownRendererInputVisible');
    const isInputInitiallyVisible = savedInputVisible !== null ? (savedInputVisible === 'true') : true;
    toggleInputSwitch.checked = isInputInitiallyVisible;
    toggleInputArea();

    // Initialize font sizes from localStorage (fall back to CSS variable defaults)
    const savedInputFont = localStorage.getItem('markdownRendererInputFontSize');
    const savedOutputFont = localStorage.getItem('markdownRendererOutputFontSize');
    if (savedInputFont) {
        setInputFontSize(savedInputFont);
    } else {
        // sync UI range & display with current CSS variable
        const computedInput = getComputedStyle(rootElement).getPropertyValue('--input-font-size').trim() || '14px';
        setInputFontSize(computedInput);
    }
    if (savedOutputFont) {
        setOutputFontSize(savedOutputFont);
    } else {
        const computedOutput = getComputedStyle(rootElement).getPropertyValue('--output-font-size').trim() || '16px';
        setOutputFontSize(computedOutput);
    }

    if (saveFilePrefixInput) {
        saveFilePrefixInput.value = localStorage.getItem('markdownRendererSaveFilePrefix') || '';
    }

    updateCounts();
    syncHeaderHeights();

    const debouncedSyncHeaders = debounce(syncHeaderHeights, 100);
    window.addEventListener('resize', debouncedSyncHeaders);

    function setMathRenderState(enabled) {
        isMathRenderEnabled = enabled;
        localStorage.setItem('markdownRendererMathRender', isMathRenderEnabled);
        mathOnBtn.classList.toggle('active', enabled);
        mathOffBtn.classList.toggle('active', !enabled);
        renderMarkdown();
    }

    window.addEventListener('beforeunload', () => {
        if (activeFileId && files[activeFileId]) {
            files[activeFileId].content = markdownInput.value;
            localStorage.setItem('markdownFiles', JSON.stringify(files));
            localStorage.setItem('markdownActiveFileId', activeFileId.toString());
        }
    });

    window.addEventListener('load', () => {
        requestAnimationFrame(() => {
            setTimeout(hidePageLoader, 200);
        });
    });

});

/**
 * "Add a WAD file" modal of the WAD list: three tiles, by URL (the modal turns
 * into an address field of the browser, where an address can be pasted), a
 * local file (the system's file picker) or a free WAD (the modal turns into
 * the WADs of DoomExternalLinks.FREE_WADS). The WAD list takes over once the
 * modal closed itself.
 */
class MenuAddWadModal extends MenuModal {
    /**
     * @param {AppMenuDisplay} display
     */
    constructor(display) {
        super(display);

        this._onUrl      = null;
        this._onFile     = null;
        this._onFree     = null;
        this._fileInput  = null;
        this._url        = '';
        this._storedWads = [];
    }

    /**
     * @param {function(string): void} onUrl  - the address typed, normalized
     * @param {function(File): void}   onFile - the file picked
     * @param {function(string): void} onFree - the address of the free WAD picked
     * @param {string}                 url        - the address of a download that failed, typed again in the field
     * @param {object[]}               storedWads - the metadata of the stored WADs: a free WAD among them is greyed
     */
    open(onUrl, onFile, onFree, url = '', storedWads = []) {
        this._onUrl      = onUrl;
        this._onFile     = onFile;
        this._onFree     = onFree;
        this._url        = url;
        this._storedWads = storedWads;

        return this._showChoices();
    }

    _showChoices() {
        this.choose(appTranslator.get('menu.wad.add'), [
            {icon: 'link', label: appTranslator.get('menu.wad.byUrl'), hint: appTranslator.get('menu.wad.byUrlHint'), action: () => this._askUrl()},
            {icon: 'file', label: appTranslator.get('menu.wad.byFile'), hint: appTranslator.get('menu.wad.byFileHint'), action: () => this._fileInput.click()},
            {icon: 'download', label: appTranslator.get('menu.wad.free'), hint: appTranslator.get('menu.wad.freeHint'), action: () => this._showFree()}
        ]);
        // In the modal, not detached: some browsers only open the picker of an input of the page.
        this._fileInput        = AppMenuDom.addElement(this._overlay, 'input', 'app-menu-file-input');
        this._fileInput.type   = 'file';
        this._fileInput.accept = '.wad';
        this._fileInput.addEventListener('change', () => {
            const file = this._fileInput.files[0];
            if (file !== undefined) {
                this.close();
                this._onFile(file);
            }
        });

        return this;
    }

    // The tiles of choose(), with a Back that returns to the three ways instead of closing the modal.
    _showFree() {
        const {modal} = this._createShell(appTranslator.get('menu.wad.freeTitle'), 'app-menu-modal app-menu-modal-choice doom-menu-modal-free-wads', 'app-menu-modal-message app-menu-modal-title');
        const row     = AppMenuDom.addElement(modal, 'div', 'app-menu-tiles');
        const tiles   = [];
        for (const entry of this._freeWads()) {
            const tile = AppMenuDom.addIconButton(row, 'app-menu-button app-menu-button-secondary app-menu-tile', 'download', '', () => {
                this.close();
                this._onFree(entry.url);
            });
            AppMenuDom.addText(tile, 'app-menu-tile-label', entry.title);
            AppMenuDom.addText(tile, 'app-menu-tile-hint doom-menu-tile-lines', entry.description);
            AppMenuDom.addText(tile, 'app-menu-tile-hint doom-menu-tile-size', ((entry.stored) ? appTranslator.get('menu.wad.freeStored') : entry.size));
            // A stored WAD would only be refused as a duplicate, after its download: out of reach of every input.
            tile.disabled = entry.stored;
            if (!entry.stored) {
                tiles.push(tile);
            }
        }
        const actions = AppMenuDom.addElement(modal, 'div', 'app-menu-modal-actions');
        const back    = AppMenuDom.addButton(actions, 'app-menu-button app-menu-button-secondary', appTranslator.get('menu.back'), () => this._showChoices());

        this._nav = new AppMenuListNavigation(() => back.click(), () => !this._isTopOverlay())
            .setEscapeAsBack(true)
            .setGrid([...tiles.map((tile, index) => ({row: 0, column: index, span: 1})), {row: 1, column: 0, span: Math.max(1, tiles.length)}]);
        for (const button of [...tiles, back]) {
            this._nav.addButtonItem(button);
        }
        this._nav.attach().selectIndex(0);
        this._dismissOnOverlayClick(() => this.close());
    }

    _askUrl() {
        const {modal} = this._createShell(appTranslator.get('menu.wad.byUrlTitle'), 'app-menu-modal app-menu-modal-fit app-menu-modal-confirm', 'app-menu-modal-message app-menu-modal-title');
        const input   = AppMenuDom.addElement(modal, 'input', 'app-menu-input');
        input.type         = 'url';
        input.placeholder  = appTranslator.get('menu.wad.urlPlaceholder');
        input.autocomplete = 'off';
        input.value        = this._url;
        const errorEl = AppMenuDom.addText(modal, 'app-menu-modal-message app-menu-modal-error', '');
        const actions = AppMenuDom.addElement(modal, 'div', 'app-menu-modal-actions');
        const back    = AppMenuDom.addButton(actions, 'app-menu-button app-menu-button-secondary', appTranslator.get('menu.back'), () => this._showChoices());
        const add     = AppMenuDom.addButton(actions, 'app-menu-button', appTranslator.get('menu.wad.addButton'), () => {
            const url = WadRegistry.normalizeUrl(input.value);
            if (url === '') {
                errorEl.textContent = appTranslator.get('menu.wad.urlMissing');
                input.focus();
                return;
            }
            this.close();
            this._onUrl(url);
        });
        // The navigation leaves the keys of a field to it: Escape is wired here.
        input.addEventListener('keydown', (event) => {
            if ((event.code === 'Enter') || (event.code === 'NumpadEnter')) {
                event.preventDefault();
                add.click();
            } else if (event.code === 'Escape') {
                event.preventDefault();
                back.click();
            }
        });
        this._attachButtonsNav([back, add], back, 1);
        input.focus();
    }

    _freeWads() {
        return DoomExternalLinks.FREE_WADS.map((wad) => {
            const edition = DoomWadEditions.describe(wad.sha1);

            return {
                url:         DoomExternalLinks.FREE_WADS_BASE_URL + wad.file,
                title:       (edition?.name ?? wad.file),
                description: appTranslator.get(wad.descriptionCode),
                size:        AppMenuDom.formatSize(wad.size),
                stored:      this._isStored(edition)
            };
        });
    }

    // A stored WAD carries the title and version of its edition, found by the sha1 at its import: the same pair
    // means the same file.
    _isStored(edition) {
        if (edition === null) {
            return false;
        }

        return this._storedWads.some((meta) => ((meta.title === edition.name) && (meta.version === edition.version)));
    }
}

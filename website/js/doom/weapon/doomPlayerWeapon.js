/**
 * The player's weapon logic — a faithful port of p_pspr.c. Owns the two
 * psprites (weapon + muzzle flash), runs their state machine at 35 tics/s,
 * bobs the weapon from the player's speed, drives the raise/lower on a
 * retargetable pending weapon, consumes ammo and dispatches the fire actions
 * to the injected attack systems (hitscan / projectiles). No rendering here:
 * it writes the player's DoomWeaponView, which the presentation draws.
 */
class DoomPlayerWeapon {
    /**
     * @param {DoomItemCatalog}      itemCatalog   - weapon definitions
     * @param {Array<object>}        fallbackOrder - profile weaponFallbackOrder
     * @param {DoomWeaponView}       view          - the player's
     * @param {DoomUser}             user
     * @param {DoomRandom}           rng
     * @param {DoomTurnEvents}       events
     */
    constructor(itemCatalog, fallbackOrder, view, user, rng, events) {
        this._itemCatalog   = itemCatalog;
        this._fallbackOrder = fallbackOrder;
        this._view          = view;
        this._user          = user;
        this._rng           = rng;
        this._events        = events;
        this._hitscan       = null;
        this._projectiles   = null;

        this._weaponPsp = { stateKey: null, tics: 0 };
        this._flashPsp  = { stateKey: null, tics: 0 };
        this._motion    = new DoomWeaponMotion();

        this._readyWeapon   = user.getActiveWeapon();
        this._pendingWeapon = null;
        this._refire        = 0;
        this._attackDown    = false;
        this._fireHeld      = false;
        this._extraLight    = 0;
        this._fireCallback  = null;
        this._flashCallback = null;

        this._ticks      = 0;
        this._untickedMs = 0;
        this._weaponDown = false;

        this._bringUpWeapon();
        this._publishView();
    }

    setAttackSystems(hitscan, projectiles) {
        this._hitscan     = hitscan;
        this._projectiles = projectiles;
        return this;
    }

    // Called once per initiated attack (new press AND each refire cycle) —
    // the vanilla P_FireWeapon site of P_NoiseAlert and of the attack state of
    // the player's body, every weapon included.
    setFireCallback(callback) {
        this._fireCallback = callback;
        return this;
    }

    // Called when the muzzle flash lights (A_GunFlash: the body's flash state).
    setFlashCallback(callback) {
        this._flashCallback = callback;
        return this;
    }

    // --- Frame update ---

    update(dtMs, fireHeld) {
        this._fireHeld = fireHeld;
        this._untickedMs += dtMs;
        while (this._untickedMs >= WadConstants.MS_PER_TIC) {
            this._untickedMs -= WadConstants.MS_PER_TIC;
            this._ticks += 1;
            if (this._user.isDead()) {
                // P_DropWeapon / A_Lower dead case: the weapon slides down at
                // LOWERSPEED and stays at the bottom — states frozen, muzzle
                // flash killed, vanilla never raises it again while dead.
                this._flashPsp.stateKey = null;
                this._extraLight = 0;
                this._weaponDown = this._motion.lower(DoomPlayerWeapon.LOWERSPEED);
                continue;
            }
            this._weaponDown = false;
            this._tickPsprite(this._weaponPsp);
            this._tickPsprite(this._flashPsp);
            this._motion.ease();
        }
        this._publishView();
    }

    // The muzzle-flash extralight (0, 1 or 2 — A_Light0/1/2) is held while the
    // flash psprite runs.
    _publishView() {
        const weaponLump = ((this._weaponPsp.stateKey !== null) ? this._stateOf(this._weaponPsp).getLump() : null);
        const flashLump  = ((this._flashPsp.stateKey !== null) ? this._stateOf(this._flashPsp).getLump() : null);
        this._view
            .setWeapon(this._readyWeapon)
            .setWeaponFrame(weaponLump, ((weaponLump !== null) && this._stateOf(this._weaponPsp).isBright()))
            .setFlashFrame(flashLump)
            .setOffset(this._motion.getOffsetX(), this._motion.getOffsetY())
            .setLowered(this._weaponDown)
            .setExtraLight(this._extraLight);
    }

    _tickPsprite(psp) {
        if ((psp.stateKey === null) || (psp.tics === -1)) {
            return;
        }
        psp.tics -= 1;
        if (psp.tics <= 0) {
            this._setState(psp, this._stateOf(psp).getNext());
        }
    }

    // --- Weapon switching (retargetable pending weapon) ---

    requestWeapon(code) {
        if ((code === null) || !this._user.hasWeapon(code) || (code === this._targetWeapon())) {
            return;
        }
        this._pendingWeapon = code;
    }

    cycleWeapon(dir) {
        const owned = this._user.getOwnedWeaponCodes();
        if (owned.length === 0) {
            return;
        }
        let i = owned.indexOf(this._targetWeapon());
        if (i < 0) {
            i = 0;
        }
        this.requestWeapon(owned[(i + dir + owned.length) % owned.length]);
    }

    cycleWithin(codes) {
        const owned = codes.filter((code) => this._user.hasWeapon(code));
        if (owned.length === 0) {
            return;
        }
        const i = owned.indexOf(this._targetWeapon());
        this.requestWeapon(owned[(i + 1) % owned.length]);
    }

    _targetWeapon() {
        return ((this._pendingWeapon !== null) ? this._pendingWeapon : this._readyWeapon);
    }

    // --- State machine (P_SetPsprite / P_MovePsprites) ---

    _def() {
        return this._itemCatalog.getWeapon(this._readyWeapon);
    }

    _stateOf(psp) {
        return this._def().getState(psp.stateKey);
    }

    _setState(psp, key) {
        let stnum = key;
        let guard = 0;
        do {
            if (stnum === null) {
                psp.stateKey = null;
                // End of a flash chain = the vanilla LightDone / A_Light0 state.
                if (psp === this._flashPsp) {
                    this._extraLight = 0;
                }
                return;
            }
            const state = this._def().getState(stnum);
            psp.stateKey = stnum;
            psp.tics     = state.getTics();
            const action = state.getAction();
            if (action !== null) {
                this._runAction(action, psp);
                if (psp.stateKey === null) {
                    return;
                }
            }
            stnum = this._def().getState(psp.stateKey).getNext();
            guard += 1;
        } while ((psp.tics === 0) && (guard < 64));
    }

    // A new sound replaces the previous one: the vanilla CHAN_WEAPON behaviour
    // (the chainsaw idle re-buzzes every ready).
    _playActionSound(name) {
        const sound = this._def().getActionSound(name);
        if (sound !== null) {
            this._events.soundFromPlayer(sound, this._user, DoomSoundSystem.CHANNEL_WEAPON);
        }
    }

    // Generic verbs parameterized by the weapon def: no game-specific action
    // name may appear here.
    _runAction(name, psp) {
        this._playActionSound(name);
        switch (name) {
            case 'ready':                    this._aWeaponReady();       break;
            case 'lower':                    this._aLower();             break;
            case 'raise':                    this._aRaise();             break;
            case 'refire':                   this._aReFire();            break;
            case 'gunFlash':                 this._aGunFlash();          break;
            case 'checkReload':              this._checkAmmo();          break;
            case 'fireMelee':                this._aMelee();             break;
            case 'fireHitscan':              this._aFireHitscan(this._accurateNow()); break;
            case 'fireHitscanFlash1':        this._aFireHitscanFlash('flash1'); break;
            case 'fireHitscanFlash2':        this._aFireHitscanFlash('flash2'); break;
            case 'fireProjectiles':          this._aFireProjectiles();   break;
            case 'fireProjectilesRandFlash': this._aFireProjectilesRandFlash(); break;
            case 'light1':                   this._extraLight = 1;       break;
            case 'light2':                   this._extraLight = 2;       break;
            // The four others carry nothing but the sound _playActionSound
            // just rang. The state timing is played either way.
            case 'bfgSound':
            case 'openShotgun2':
            case 'loadShotgun2':
            case 'closeShotgun2':
            default:              break;
        }
    }

    // Accurate shot = a weapon flagged accurateFirst and not refiring (vanilla
    // pistol/chaingun first shot; Heretic goldwand/blaster outside refire).
    _accurateNow() {
        return (this._def().isAccurateFirst() && (this._refire === 0));
    }

    // --- Action functions (p_pspr.c) ---

    _aWeaponReady() {
        if (this._pendingWeapon !== null) {
            this._setState(this._weaponPsp, this._def().getEntry().down);
            return;
        }
        if (this._fireHeld) {
            if (!this._attackDown || this._def().isAutoFire()) {
                this._attackDown = true;
                this._fireWeapon();
                return;
            }
        } else {
            this._attackDown = false;
        }
        this._motion.bobTarget(this._ticks, this._user.getRealVelocityXZ());
    }

    _aReFire() {
        if (this._fireHeld && (this._pendingWeapon === null)) {
            this._refire += 1;
            this._fireWeapon();
            return;
        }
        this._refire = 0;
        this._checkAmmo();
    }

    _aLower() {
        if (!this._motion.lower(DoomPlayerWeapon.LOWERSPEED)) {
            return;
        }
        this._readyWeapon = ((this._pendingWeapon !== null) ? this._pendingWeapon : this._readyWeapon);
        this._bringUpWeapon();
    }

    _aRaise() {
        if (this._motion.raise(DoomPlayerWeapon.RAISESPEED)) {
            this._setState(this._weaponPsp, this._def().getEntry().ready);
        }
    }

    // The whole Heretic arsenal has no flash entry: a flash verb on a
    // flashless weapon is inert.
    _showFlash(flashKey) {
        if ((flashKey !== undefined) && (this._def().getState(flashKey) !== null)) {
            this._setState(this._flashPsp, flashKey);
            if (this._flashCallback !== null) {
                this._flashCallback();
            }
        }
    }

    _aGunFlash() {
        this._showFlash(this._def().getEntry().flash);
    }

    _aMelee() {
        this._hitscan.fireMelee(this._def(), this._user);
    }

    _aFireHitscan(accurate) {
        this._useAmmo();
        this._showFlash(this._def().getEntry().flash);
        this._hitscan.fire(this._def(), this._user, accurate);
    }

    // Hitscan with an explicit flash frame (A_FireCGun: the chaingun's flash
    // mirrors the barrel state that fired). An ammo-less weapon always fires.
    _aFireHitscanFlash(flashKey) {
        const type = this._def().getAmmoType();
        if ((type !== null) && (this._user.getAmmo(type) <= 0)) {
            return;
        }
        this._useAmmo();
        this._showFlash(flashKey);
        this._hitscan.fire(this._def(), this._user, this._accurateNow());
    }

    _aFireProjectilesRandFlash() {
        this._showFlash((((this._rng.next() & 1) === 0) ? 'flash1' : 'flash2'));
        this._aFireProjectiles();
    }

    // A_FireMissile / A_FirePlasma / A_FireBFG. The ammo guard lets a second
    // firing state dry-run once the ammo is gone (Heretic skullrod).
    _aFireProjectiles() {
        const type = this._def().getAmmoType();
        if ((type !== null) && (this._user.getAmmo(type) < this._def().getPerShot())) {
            return;
        }
        this._useAmmo();
        for (const shot of this._def().getProjectiles()) {
            if ((shot.altKind !== undefined) && (this._rng.next() < shot.altChance)) {
                // Rare alternative shot (A_FireMacePL1: 28/256 throws the
                // lobbed MaceFX2) — straight along the aim, no spread.
                this._projectiles.spawn(shot.altKind, this._user, 0, 0);
                continue;
            }
            this._projectiles.spawn(shot.kind, this._user, shot.angleOffset ?? 0, shot.randomSpreadH ?? 0);
        }
    }

    // --- Weapon bring-up / ammo (P_BringUpWeapon / P_CheckAmmo) ---

    _bringUpWeapon() {
        this._pendingWeapon = null;
        this._motion.dropToBottom();
        this._user.setActiveWeapon(this._readyWeapon);
        const upSound = this._def().getUpSound();
        if (upSound !== null) {
            this._events.soundFromPlayer(upSound, this._user, DoomSoundSystem.CHANNEL_WEAPON);
        }
        this._setState(this._weaponPsp, this._def().getEntry().up);
    }

    _fireWeapon() {
        if (!this._checkAmmo()) {
            return;
        }
        // P_FireWeapon wakes the neighbourhood (P_NoiseAlert) on every
        // initiated attack — fist and chainsaw included, vanilla.
        this._fireCallback();
        // Recenter for the shot: the weapon stays steady through sustained fire
        // instead of freezing mid-bob.
        this._motion.recenter();
        // A refire re-enters the hold loop when the weapon has one (zscript
        // A_ReFire jumps to the Hold state — Heretic gauntlets/blaster/mace).
        const entry = this._def().getEntry();
        const start = (((this._refire > 0) && (entry.hold !== undefined)) ? entry.hold : entry.atk);
        this._setState(this._weaponPsp, start);
    }

    _checkAmmo() {
        const def  = this._def();
        const type = def.getAmmoType();
        if ((type === null) || (this._user.getAmmo(type) >= def.getPerShot())) {
            return true;
        }
        this._pendingWeapon = this._pickAmmoWeapon();
        this._setState(this._weaponPsp, def.getEntry().down);
        return false;
    }

    _useAmmo() {
        const type = this._def().getAmmoType();
        if (type !== null) {
            this._user.useAmmo(type, this._def().getPerShot());
        }
    }

    // Weapon-preference chain when the current weapon runs dry — the order and
    // ammo thresholds are game data (profile weaponFallbackOrder; the vanilla
    // Doom chain keeps its explicit > 2 shells / > 40 cells thresholds there).
    _pickAmmoWeapon() {
        for (const entry of this._fallbackOrder) {
            if (!this._user.hasWeapon(entry.code)) {
                continue;
            }
            const def = this._itemCatalog.getWeapon(entry.code);
            if (def === null) {
                continue;
            }
            const type = def.getAmmoType();
            if (type === null) {
                return entry.code;
            }
            const min = (entry.min ?? Math.max(def.getPerShot(), 1));
            if (this._user.getAmmo(type) >= min) {
                return entry.code;
            }
        }
        return this._fallbackOrder[this._fallbackOrder.length - 1].code;
    }
}

DoomPlayerWeapon.LOWERSPEED = 6;         // psprite raise/lower speed (units/tic)
DoomPlayerWeapon.RAISESPEED = 6;

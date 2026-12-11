/**
 * External links of the application.
 */
class DoomExternalLinks {
}

DoomExternalLinks.PROJECT  = 'https://github.com/spipu/doom-js';
DoomExternalLinks.ISSUES   = DoomExternalLinks.PROJECT + '/issues';
DoomExternalLinks.FREEDOOM = 'https://freedoom.github.io/';

// Free WADs offered in one click, hosted on www.spipu.net (CORS allowed). The title shown comes from
// DoomWadEditions by the sha1; the size is announced before the download.
DoomExternalLinks.FREE_WADS_BASE_URL = 'https://www.spipu.net/wad/';
DoomExternalLinks.FREE_WADS          = Object.freeze([
    Object.freeze({
        file:            'freedoom1-0.13.0.wad',
        sha1:            '97bb88094a51457a8dcad98c58be22a2d0fa9a37',
        size:            28795076,
        descriptionCode: 'menu.wad.freeDescription.freedoom1'
    }),
    Object.freeze({
        file:            'freedoom2-0.13.0.wad',
        sha1:            '975f781e6d801c0a23e3caa33f70493efe68a880',
        size:            28787748,
        descriptionCode: 'menu.wad.freeDescription.freedoom2'
    }),
    Object.freeze({
        file:            'doom1-shareware.wad',
        sha1:            '5b2e249b9c5133ec987b3ea77596381dc0d6bc1d',
        size:            4196020,
        descriptionCode: 'menu.wad.freeDescription.doom1Shareware'
    })
]);

const axios = require('axios');
const Logger = require('#root/src/Logger.js');

const REPO = 'https://raw.githubusercontent.com/NotEnoughUpdates/NotEnoughUpdates-REPO/master/constants';
const REFRESH_MS = 12 * 60 * 60 * 1000;

const data = {
    bestiary: require('../constants/bestiary.json'),
    misc: require('../constants/neuMisc.json'),
    heartTrees: require('../constants/heartTrees.json')
};

const stripColours = (text) => (text ?? '').replace(/§./g, '').trim();
const fetchFile = async (name) => (await axios.get(`${REPO}/${name}.json`, { timeout: 15000 })).data;

function assert(condition) {
    if (!condition) {
        throw new Error('Unexpected data format');
    }
}

function normaliseMobs(mobs) {
    return mobs.map((mob) => ({
        name: stripColours(mob.name),
        cap: mob.cap,
        bracket: mob.bracket,
        ...(mob.bracketType ? { bracketType: mob.bracketType } : {}),
        ids: mob.mobs
    }));
}

function normaliseCategory(id, raw) {
    const category = { id, name: stripColours(raw.name) };

    if (raw.hasSubcategories) {
        category.subcategories = Object.entries(raw)
            .filter(([, value]) => value && typeof value === 'object' && Array.isArray(value.mobs))
            .map(([subId, value]) => ({ id: subId, name: stripColours(value.name), mobs: normaliseMobs(value.mobs) }));
    } else {
        category.mobs = normaliseMobs(raw.mobs ?? []);
    }

    return category;
}

async function fetchBestiary() {
    const { brackets, bracketSets, ...categories } = await fetchFile('bestiary');
    assert(brackets && Object.keys(categories).length > 0);

    return {
        brackets,
        bracketSets: bracketSets ?? {},
        categories: Object.entries(categories).map(([id, value]) => normaliseCategory(id, value))
    };
}

async function fetchMisc() {
    const [fairySouls, garden] = await Promise.all([fetchFile('fairy_souls'), fetchFile('garden')]);
    assert(fairySouls?.['Max Souls'] > 0 && Object.keys(garden?.visitors ?? {}).length > 0);

    return { fairySouls: { max: fairySouls['Max Souls'] }, gardenVisitors: garden.visitors };
}

function parseCurrency(costLine) {
    const match = /(§[0-9a-f])\{cost\} (.+)$/.exec(costLine ?? '');
    return { colour: match?.[1] ?? '§7', name: stripColours(match?.[2] ?? '') };
}

function normaliseHeartTree(layout, xpTable) {
    assert(Object.keys(layout?.perks ?? {}).length > 0 && layout.powders && xpTable?.length > 0);

    const maxTier = xpTable.length;
    const perks = {};

    for (const [id, perk] of Object.entries(layout.perks)) {
        perks[id] = {
            name: stripColours(perk.name),
            maxLevel: perk.maxLevel,
            tier: maxTier - perk.y,
            column: perk.x,
            currency: /^[A-Z_]+$/.test(perk.powder) ? perk.powder : null,
            ...(perk.isAbility ? { ability: true } : {})
        };
    }

    const currencies = Object.fromEntries(
        Object.entries(layout.powders).map(([id, powder]) => [id, parseCurrency(powder.costLine)])
    );

    return { maxTier, xp: xpTable, currencies, perks };
}

async function fetchHeartTrees() {
    const [hotm, hotf, leveling] = await Promise.all([
        fetchFile('hotmlayout'),
        fetchFile('hotflayout'),
        fetchFile('leveling')
    ]);

    return {
        hotm: normaliseHeartTree(hotm?.hotm, leveling?.HOTM),
        hotf: normaliseHeartTree(hotf?.hotf, leveling?.HOTF)
    };
}

async function refresh() {
    const sources = { bestiary: fetchBestiary, misc: fetchMisc, heartTrees: fetchHeartTrees };

    await Promise.all(
        Object.entries(sources).map(async ([key, fetcher]) => {
            try {
                data[key] = await fetcher();
            } catch (error) {
                Logger.warnMessage(`Could not refresh NEU ${key} data, keeping the current copy: ${error.message}`);
            }
        })
    );
}

const ready = refresh();
setInterval(refresh, REFRESH_MS).unref();

module.exports = {
    ready,
    refresh,
    getBestiaryData: () => data.bestiary,
    getMiscData: () => data.misc,
    getHeartTrees: () => data.heartTrees
};

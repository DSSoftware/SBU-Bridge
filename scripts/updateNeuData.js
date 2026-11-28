const fs = require('fs');
const path = require('path');
const axios = require('axios');

const REPO = 'https://raw.githubusercontent.com/NotEnoughUpdates/NotEnoughUpdates-REPO/master/constants';
const CONSTANTS_DIR = path.join(__dirname, '..', 'API', 'constants');

const stripColours = (text) => (text ?? '').replace(/§./g, '').trim();

function normaliseMobs(mobs) {
    return mobs.map((mob) => ({
        name: stripColours(mob.name),
        cap: mob.cap,
        bracket: mob.bracket,
        ...(mob.bracketType ? { bracketType: mob.bracketType } : {}),
        ids: mob.mobs
    }));
}

function normaliseCategory(id, data) {
    const category = { id, name: stripColours(data.name) };

    if (data.hasSubcategories) {
        category.subcategories = Object.entries(data)
            .filter(([, value]) => value && typeof value === 'object' && Array.isArray(value.mobs))
            .map(([subId, value]) => ({ id: subId, name: stripColours(value.name), mobs: normaliseMobs(value.mobs) }));
    } else {
        category.mobs = normaliseMobs(data.mobs ?? []);
    }

    return category;
}

async function updateBestiary(updated) {
    const source = `${REPO}/bestiary.json`;
    const { data } = await axios.get(source);
    const { brackets, bracketSets, ...categories } = data;

    const output = {
        source,
        updated,
        brackets,
        bracketSets: bracketSets ?? {},
        categories: Object.entries(categories).map(([id, value]) => normaliseCategory(id, value))
    };

    const mobCount = output.categories.reduce(
        (total, cat) => total + (cat.mobs?.length ?? cat.subcategories.reduce((sum, sub) => sum + sub.mobs.length, 0)),
        0
    );

    fs.writeFileSync(path.join(CONSTANTS_DIR, 'bestiary.json'), JSON.stringify(output, null, 4) + '\n');
    console.log(`Bestiary: ${output.categories.length} categories / ${mobCount} mobs`);
}

async function updateMisc(updated) {
    const [{ data: fairySouls }, { data: garden }] = await Promise.all([
        axios.get(`${REPO}/fairy_souls.json`),
        axios.get(`${REPO}/garden.json`)
    ]);

    const output = {
        source: REPO,
        updated,
        fairySouls: { max: fairySouls['Max Souls'] },
        gardenVisitors: garden.visitors
    };

    fs.writeFileSync(path.join(CONSTANTS_DIR, 'neuMisc.json'), JSON.stringify(output, null, 4) + '\n');
    console.log(
        `Misc: ${output.fairySouls.max} fairy souls, ${Object.keys(output.gardenVisitors).length} Garden visitors`
    );
}

function parseCurrency(costLine) {
    const match = /(§[0-9a-f])\{cost\} (.+)$/.exec(costLine ?? '');
    return { colour: match?.[1] ?? '§7', name: stripColours(match?.[2] ?? '') };
}

function normaliseHeartTree(layout, xpTable) {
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

async function updateHeartTrees(updated) {
    const [{ data: hotm }, { data: hotf }, { data: leveling }] = await Promise.all([
        axios.get(`${REPO}/hotmlayout.json`),
        axios.get(`${REPO}/hotflayout.json`),
        axios.get(`${REPO}/leveling.json`)
    ]);

    const output = {
        source: REPO,
        updated,
        hotm: normaliseHeartTree(hotm.hotm, leveling.HOTM),
        hotf: normaliseHeartTree(hotf.hotf, leveling.HOTF)
    };

    fs.writeFileSync(path.join(CONSTANTS_DIR, 'heartTrees.json'), JSON.stringify(output, null, 4) + '\n');
    console.log(
        `Heart trees: HOTM ${Object.keys(output.hotm.perks).length} perks / ${output.hotm.maxTier} tiers, HOTF ${
            Object.keys(output.hotf.perks).length
        } perks / ${output.hotf.maxTier} tiers`
    );
}

async function main() {
    const updated = new Date().toISOString();
    await updateBestiary(updated);
    await updateMisc(updated);
    await updateHeartTrees(updated);
}

main().catch((error) => {
    console.error('Failed to update NEU data:', error.message);
    process.exit(1);
});

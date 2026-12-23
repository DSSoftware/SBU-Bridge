const nbt = require('prismarine-nbt');
const { getPrices } = require('skyhelper-networth');
const { getItems, getNeuConstant } = require('../functions/getResources.js');

const MAGICAL_POWER = {
    COMMON: 3,
    UNCOMMON: 5,
    RARE: 8,
    EPIC: 12,
    LEGENDARY: 16,
    MYTHIC: 22,
    SPECIAL: 3,
    VERY_SPECIAL: 5
};
const CONSUMED_PRISM_POWER = 11;
const SUFFIXES = ['_TALISMAN', '_RING', '_ARTIFACT', '_RELIC', '_HEIRLOOM'];

function higherBySuffix(id) {
    const index = SUFFIXES.findIndex((suffix) => id.endsWith(suffix));
    if (index === -1) return [];

    const stem = id.slice(0, -SUFFIXES[index].length);
    return SUFFIXES.slice(index + 1).map((suffix) => stem + suffix);
}

async function getMissingAccessories(member) {
    const bag = member?.inventory?.bag_contents?.talisman_bag?.data;
    if (!bag) return null;

    const contents = nbt.simplify((await nbt.parse(Buffer.from(bag, 'base64'))).parsed).i ?? [];
    const owned = new Set(contents.map((item) => item?.tag?.ExtraAttributes?.id).filter(Boolean));
    const [items, misc, prices] = await Promise.all([getItems(), getNeuConstant('misc'), getPrices()]);

    const upgrades = misc.talisman_upgrades;
    const ignored = new Set(misc.ignored_talisman);
    const isAlias = (a, b) => Boolean(upgrades[a]?.includes(b) && upgrades[b]?.includes(a));
    const above = (id) => [...new Set([...(upgrades[id] ?? []), ...higherBySuffix(id)])];
    const higher = (id) => above(id).filter((other) => !isAlias(id, other));
    const covered = (id) => owned.has(id) || above(id).some((other) => owned.has(other));
    const powerOf = (id) => MAGICAL_POWER[items.get(id)?.tier ?? 'COMMON'] ?? 0;

    const candidates = new Set(
        [...items.values()]
            .filter((item) => item.category === 'ACCESSORY' && !ignored.has(item.id) && !covered(item.id))
            .filter((item) => item.origin !== 'RIFT' || item.rift_transferrable)
            .filter((item) => item.id !== 'RIFT_PRISM' || !member.rift?.access?.consumed_prism)
            .map((item) => item.id)
    );

    const missing = [...candidates]
        .filter((id) => !higher(id).some((other) => candidates.has(other)))
        .filter((id) => !(upgrades[id] ?? []).some((other) => isAlias(id, other) && candidates.has(other) && other < id))
        .map((id) => {
            const replaced = [...owned].filter((other) => higher(other).includes(id)).map(powerOf);
            const power = id === 'RIFT_PRISM' ? CONSUMED_PRISM_POWER : powerOf(id) - Math.max(0, ...replaced);

            return {
                id,
                name: items.get(id).name,
                tier: items.get(id).tier ?? 'COMMON',
                mp: power,
                price: prices[id] ?? null
            };
        })
        .filter((item) => item.mp > 0);

    return {
        priced: missing.filter((item) => item.price).sort((a, b) => a.price / a.mp - b.price / b.mp),
        unpriced: missing.filter((item) => !item.price).sort((a, b) => b.mp - a.mp)
    };
}

module.exports = { getMissingAccessories };

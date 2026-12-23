const nbt = require('prismarine-nbt');

const HECATOMB_BONUS = [0, 0.0056, 0.0072, 0.0088, 0.0104, 0.012, 0.0136, 0.0152, 0.0168, 0.0184, 0.02];
const SCARF_BONUS = { SCARF_STUDIES: 0.02, SCARF_THESIS: 0.04, SCARF_GRIMOIRE: 0.06 };

const decodeItems = async (data) => nbt.simplify((await nbt.parse(Buffer.from(data, 'base64'))).parsed).i ?? [];

function collectItemData(node, found = []) {
    if (node && typeof node === 'object') {
        for (const [key, value] of Object.entries(node)) {
            if (key === 'data' && typeof value === 'string') found.push(value);
            else collectItemData(value, found);
        }
    }
    return found;
}

async function getCataXpItems(member) {
    let expertRing = false;
    let hecatomb = 0;
    let scarfBonus = 0;

    const blobs = collectItemData([member?.inventory, member?.shared_inventory]);
    const containers = await Promise.all(blobs.map((data) => decodeItems(data).catch(() => [])));

    for (const items of containers) {
        for (const item of items) {
            const attributes = item?.tag?.ExtraAttributes;
            if (attributes?.id === 'CATACOMBS_EXPERT_RING') expertRing = true;
            scarfBonus = Math.max(scarfBonus, SCARF_BONUS[attributes?.id] ?? 0);
            hecatomb = Math.max(hecatomb, attributes?.enchantments?.hecatomb ?? 0);
        }
    }

    return {
        ringBonus: expertRing ? 0.1 : 0,
        hecatombBonus: HECATOMB_BONUS[Math.min(hecatomb, HECATOMB_BONUS.length - 1)],
        expertRing,
        hecatomb,
        scarfBonus
    };
}

module.exports = { getCataXpItems };

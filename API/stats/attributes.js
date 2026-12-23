const { getNeuConstant } = require('../functions/getResources.js');

async function getAttributes(member) {
    const data = await getNeuConstant('attribute_shards');
    const stacks = member?.attributes?.stacks ?? {};

    return data.attributes
        .filter((attribute) => !data.unconsumable_attributes.includes(attribute.bazaarName))
        .map((attribute) => {
            const key = attribute.internalName.replace('ATTRIBUTE_SHARD_', '').split(';')[0].toLowerCase();
            const costs = data.attribute_levelling[attribute.rarity] ?? [];
            const owned = stacks[key] ?? 0;
            let total = 0;
            const level = costs.filter((cost) => (total += cost) <= owned).length;

            return {
                ...attribute,
                level,
                maxLevel: costs.length,
                needed: Math.max(0, costs.reduce((sum, cost) => sum + cost, 0) - owned)
            };
        });
}

function costToMax(attribute, bazaar) {
    let left = attribute.needed;
    let cost = 0;

    for (const order of bazaar[attribute.bazaarName]?.buy_summary ?? []) {
        const take = Math.min(left, order.amount);
        cost += take * order.pricePerUnit;
        left -= take;
        if (left === 0) return cost;
    }

    return null;
}

module.exports = { getAttributes, costToMax };

const { getPrices } = require('skyhelper-networth');
const { getItems, getNeuConstant } = require('../functions/getResources.js');
const { titleCase } = require('../../src/contracts/commandReply.js');

async function getMuseumProgress(museum) {
    const [data, items, prices] = await Promise.all([getNeuConstant('museum'), getItems(), getPrices()]);
    const groups = Object.entries(data.items).filter(([id]) => id !== 'special');
    const known = new Set(groups.flatMap(([, ids]) => ids));
    const donated = new Set();

    for (const key of Object.keys(museum.items)) {
        const aliases = [
            key,
            data.mapped_ids[key],
            data.set_exceptions[key],
            Object.keys(data.set_exceptions).find((id) => data.set_exceptions[id] === key)
        ];
        let id = aliases.find((alias) => alias && known.has(alias));
        while (id && !donated.has(id)) {
            donated.add(id);
            id = data.children[id];
        }
    }

    const missing = [...known].filter((id) => !donated.has(id));
    const cheapest = missing
        .map((id) => {
            const pieces = data.sets_to_items[id] ?? [id];
            const buyable = pieces.every((piece) => prices[piece] && !items.get(piece)?.soulbound);

            return {
                name: data.sets_to_items[id] ? `${titleCase(id)} Set` : (items.get(id)?.name ?? titleCase(id)),
                xp: data.itemToXp[id] ?? 0,
                price: buyable ? pieces.reduce((total, piece) => total + prices[piece], 0) : null
            };
        })
        .filter((item) => item.price && item.xp)
        .sort((a, b) => a.price / a.xp - b.price / b.xp);

    return {
        donated: [...known].filter((id) => donated.has(id)).length,
        total: known.size,
        missing: missing.length,
        cheapest,
        categories: groups.map(([id, ids]) => ({
            id,
            donated: ids.filter((item) => donated.has(item)).length,
            total: ids.length
        }))
    };
}

module.exports = { getMuseumProgress };

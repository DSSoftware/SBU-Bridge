const { hypixelRequest } = require('../utils/scfAPIHandler.js');

let cache = { names: new Map(), fetched: 0 };

async function getItemNames() {
    if (cache.fetched + 12 * 60 * 60 * 1000 > Date.now()) {
        return cache.names;
    }

    try {
        const data = await hypixelRequest('https://api.hypixel.net/v2/resources/skyblock/items');
        const names = new Map(data.items.map((item) => [item.id, item.name.replace(/§./g, '')]));
        cache = { names, fetched: Date.now() };
    } catch (error) {
        return cache.names;
    }

    return cache.names;
}

module.exports = { getItemNames };

const { hypixelRequest } = require('../utils/scfAPIHandler.js');

const YEAR_ZERO = 1560275700000;
const YEAR_MS = 12 * 31 * 24 * 50_000;

let cache = { data: null, fetched: 0 };

async function getElection() {
    if (cache.data && cache.fetched + 300_000 > Date.now()) {
        return cache.data;
    }

    const data = await hypixelRequest('https://api.hypixel.net/v2/resources/skyblock/election');
    if (!data?.success || !data.mayor) {
        throw 'Failed to fetch the SkyBlock election data.';
    }

    cache = { data, fetched: Date.now() };
    return data;
}

function getSkyblockYear(time = Date.now()) {
    return Math.floor((time - YEAR_ZERO) / YEAR_MS) + 1;
}

module.exports = { getElection, getSkyblockYear };

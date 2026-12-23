const axios = require('axios');
const { hypixelRequest } = require('../utils/scfAPIHandler.js');
const Logger = require('#root/src/Logger.js');

const NEU = 'https://raw.githubusercontent.com/NotEnoughUpdates/NotEnoughUpdates-REPO/master/constants';
const HOUR = 60 * 60 * 1000;

const cache = new Map();

async function cached(key, ttl, load) {
    const entry = cache.get(key);
    if (entry && entry.fetched + ttl > Date.now()) {
        return entry.value;
    }

    try {
        const value = await load();
        if (!value) {
            throw new Error(`No data for ${key}`);
        }
        cache.set(key, { value, fetched: Date.now() });
        return value;
    } catch (error) {
        Logger.warnMessage(error);
        if (entry) {
            return entry.value;
        }
        throw 'Could not load game data, please try again later.';
    }
}

const hypixel = (path) => async () => await hypixelRequest(`https://api.hypixel.net/v2/${path}`);
const neu = (name) => async () => (await axios.get(`${NEU}/${name}.json`, { timeout: 15000 })).data;

const getItems = () =>
    cached('items', 12 * HOUR, async () => {
        const data = await hypixel('resources/skyblock/items')();
        return new Map(data.items.map((item) => [item.id, { ...item, name: item.name.replace(/§./g, '') }]));
    });

const getCollections = () =>
    cached('collections', 12 * HOUR, async () => (await hypixel('resources/skyblock/collections')()).collections);

const getBazaar = () => cached('bazaar', 5 * 60 * 1000, async () => (await hypixel('skyblock/bazaar')()).products);

const getNeuConstant = (name) => cached(`neu:${name}`, 12 * HOUR, neu(name));

module.exports = { getItems, getCollections, getBazaar, getNeuConstant };

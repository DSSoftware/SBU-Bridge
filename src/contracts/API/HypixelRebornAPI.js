const HypixelAPIReborn = require('hypixel-api-reborn');
let instance = null;

class Hypixel {
    init(api_key) {
        if (!api_key) {
            throw 'Invalid API Key';
        }

        if (instance === null) {
            instance = new HypixelAPIReborn.Client(api_key, {
                cache: true
            });
        }

        return instance;
    }
}

module.exports = Hypixel;

const { AsyncLocalStorage } = require('async_hooks');

const FRUIT_PROFILES = [
    'Apple',
    'Banana',
    'Blueberry',
    'Coconut',
    'Cucumber',
    'Grapes',
    'Kiwi',
    'Lemon',
    'Lime',
    'Mango',
    'Orange',
    'Papaya',
    'Peach',
    'Pear',
    'Pineapple',
    'Pomegranate',
    'Raspberry',
    'Strawberry',
    'Tomato',
    'Watermelon',
    'Zucchini'
];

const storage = new AsyncLocalStorage();

function matchFruitProfile(word) {
    const normalised = String(word ?? '')
        .trim()
        .toLowerCase();
    return FRUIT_PROFILES.find((fruit) => fruit.toLowerCase() === normalised) ?? null;
}

function splitProfile(message) {
    const words = message.trim().split(/ +/);
    if (words.length < 2) return { message, profile: null };

    const profile = matchFruitProfile(words[words.length - 1]);
    if (profile === null) return { message, profile: null };

    return { message: words.slice(0, -1).join(' '), profile };
}

function runWithProfile(profile, callback) {
    return storage.run({ profile }, callback);
}

function getRequestedProfile() {
    return storage.getStore()?.profile ?? null;
}

function findProfile(profiles, name) {
    return profiles.find((profile) => (profile?.cute_name ?? '').toLowerCase() === name.toLowerCase());
}

module.exports = { FRUIT_PROFILES, matchFruitProfile, splitProfile, runWithProfile, getRequestedProfile, findProfile };

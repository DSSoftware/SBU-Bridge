const { formatNumber } = require('../../contracts/helperFunctions.js');

const TITLES = {
    hotm: { colour: '§5', name: 'Heart of the Mountain' },
    hotf: { colour: '§2', name: 'Heart of the Forest' }
};

const commas = (n) => Math.floor(n).toLocaleString('en-US');

function buildHeartTreeHeader(username, tree, extraLines = []) {
    const tier =
        tree.xpForNext === null
            ? `§a${tree.tier}§7/§a${tree.maxTier} §8(MAX)`
            : `§a${tree.tier}§7/§a${tree.maxTier} §8(${commas(tree.xpCurrent)}/${commas(tree.xpForNext)} EXP)`;

    const lines = [
        `${TITLES[tree.type].colour}${username}'s ${TITLES[tree.type].name}`,
        `§7Tier ${tier} §8| §7${tree.core.name} §a${tree.core.level}§7/§a${tree.core.maxLevel}`,
        ...(tree.ability ? [`§7Ability §6${tree.ability}`] : []),
        tree.currencies
            .map(
                (currency) =>
                    `${currency.colour}${currency.name.replace(/ (Powder|Whispers)$/, '')} §f${commas(shownAmount(tree, currency))}`
            )
            .join(' §8| ')
    ];

    return [...lines, ...extraLines];
}

function shownAmount(tree, currency) {
    return tree.type === 'hotf' ? currency.total : currency.available;
}

function shortCurrencies(tree) {
    return tree.currencies
        .map((currency) => `${formatNumber(shownAmount(tree, currency))} ${currency.name}`)
        .join(', ');
}

module.exports = { buildHeartTreeHeader, shortCurrencies };

const { getBestiaryData } = require('../functions/neuData.js');

module.exports = {
    get BESTIARY_CATEGORIES() {
        return getBestiaryData().categories;
    },
    get BESTIARY_BRACKETS() {
        return getBestiaryData().brackets;
    },
    get BESTIARY_BRACKET_SETS() {
        return getBestiaryData().bracketSets;
    }
};

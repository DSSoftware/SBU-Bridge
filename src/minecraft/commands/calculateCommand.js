const { formatNumber } = require('../../contracts/helperFunctions.js');
const minecraftCommand = require('../../contracts/minecraftCommand.js');
const mathjs = require('mathjs');

const SUFFIXES = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 };
const SUFFIX_PATTERN = /(\d+(?:\.\d+)?|\.\d+)\s*([kmbt])(?![a-z])/gi;

function expandSuffixes(expression) {
    return expression.replace(SUFFIX_PATTERN, (_, number, suffix) => `(${number}*${SUFFIXES[suffix.toLowerCase()]})`);
}

function formatAnswer(value) {
    const rounded = Number(value.toPrecision(15));
    const full = rounded.toLocaleString('en-US', { maximumFractionDigits: 10, useGrouping: false });
    return Math.abs(rounded) >= 100_000 ? `${full} (${formatNumber(rounded)})` : full;
}

class CalculateCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'calculate';
        this.aliases = ['calc', 'math'];
        this.description = 'Evaluate a math expression. Supports k/m/b/t, e.g. !calc 2.1k*77m';
        this.options = [
            {
                name: 'expression',
                description: 'Any kind of math equation',
                required: true
            }
        ];
    }

    onCommand(username, message, channel = 'gc') {
        try {
            const task = this.getArgs(message).join(' ').trim();
            if (!task) {
                return this.send(`/${channel} Usage: !calc <expression>, e.g. !calc 2.1k*77m`);
            }

            const answer = mathjs.evaluate(expandSuffixes(task));

            if (typeof answer !== 'number' || !Number.isFinite(answer)) {
                return this.send(`/${channel} [ERROR] The expression cannot be evaluated.`);
            }

            this.send(`/${channel} ${username}, the answer is ${formatAnswer(answer)}`);
        } catch (error) {
            this.send(`/${channel} [ERROR] The expression cannot be evaluated.`);
        }
    }
}

module.exports = CalculateCommand;

const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { randomInt } = require('crypto');

class CoinFlipCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'coinflip';
        this.aliases = ['cf', 'coin', 'flip'];
        this.description = 'Flips a coin.';
        this.options = [];
    }

    async onCommand(username, message, channel = 'gc') {
        const result = randomInt(2) === 0 ? 'Heads' : 'Tails';
        this.send(`/${channel} ${username} flipped a coin: ${result}!`);
    }
}

module.exports = CoinFlipCommand;

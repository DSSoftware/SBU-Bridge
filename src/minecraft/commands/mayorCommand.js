const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getElection } = require('../../../API/functions/getElection.js');
const Logger = require('#root/src/Logger.js');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class MayorCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'mayor';
        this.aliases = ['election'];
        this.description = 'Current SkyBlock mayor, minister and election leader.';
        this.options = [];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const { mayor, current } = await getElection();

            const perks = mayor.perks.map((perk) => perk.name.replace(/ezpz/gi, 'E_ZPZ')).join(', ');
            const minister = mayor.minister ? ` | Minister: ${mayor.minister.name} (${mayor.minister.perk?.name?.replace(/ezpz/gi, 'E_ZPZ')})` : '';

            this.send(`/${channel} Mayor: ${mayor.name} (${perks})${minister}`);

            const candidates = current?.candidates ?? [];
            if (candidates.length === 0) {
                return;
            }

            const totalVotes = candidates.reduce((total, candidate) => total + (candidate.votes ?? 0), 0);
            const standings = [...candidates]
                .sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0))
                .map((candidate) => `${candidate.name} ${(((candidate.votes ?? 0) / totalVotes) * 100).toFixed(1)}%`)
                .join(', ');

            await delay(1000);
            this.send(`/${channel} Year ${current.year} election: ${standings}`);
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = MayorCommand;

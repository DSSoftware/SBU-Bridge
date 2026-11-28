const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getElection, getSkyblockYear } = require('../../../API/functions/getElection.js');
const Logger = require('#root/src/Logger.js');

const SPECIAL_MAYORS = ['Derpy', 'Jerry', 'Scorpius'];

function getSpecialMayor(year) {
    return { 8: 'Derpy', 16: 'Jerry', 0: 'Scorpius' }[year % 24] ?? null;
}

class SpecialMayorCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'specialmayor';
        this.aliases = ['specmayor', 'special'];
        this.description = 'Years until the next special mayor election, and who it is expected to be.';
        this.options = [];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const election = await getElection().catch(() => null);
            const year = election?.current?.year ?? getSkyblockYear();

            const yearsUntil = (8 - (year % 8)) % 8;
            const specialYear = year + yearsUntil;
            const expected = getSpecialMayor(specialYear);

            if (yearsUntil === 0) {
                const running = election?.current?.candidates?.find((candidate) =>
                    SPECIAL_MAYORS.includes(candidate.name)
                );
                return this.send(
                    `/${channel} Year ${year} is a special election! ${running?.name ?? expected} is running.`
                );
            }

            this.send(
                `/${channel} Next special election is in ${yearsUntil} year${yearsUntil === 1 ? '' : 's'} (Year ${specialYear}). Expected: ${expected}.`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = SpecialMayorCommand;

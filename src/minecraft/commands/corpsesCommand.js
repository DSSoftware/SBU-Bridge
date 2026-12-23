const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getCorpses } = require('../../../API/stats/corpses.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { formatUsername } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

const commas = (n) => n.toLocaleString('en-US');

class CorpsesCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'corpses';
        this.aliases = ['corpse'];
        this.description = 'Glacite Mineshaft corpses looted by specified user.';
        this.options = [
            {
                name: 'username',
                description: 'Minecraft username',
                required: false
            }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            username = this.getArgs(message)[0] || username;

            const data = await getLatestProfile(username);
            const displayName = formatUsername((await getUsername(data.uuid)) ?? username, data.profileData?.game_mode);
            const corpses = getCorpses(data.profile);

            if (corpses.total === 0) {
                return this.send(`/${channel} ${displayName} hasn't looted any corpses on this profile.`);
            }

            const types = corpses.types.map((corpse) => `${corpse.name} ${commas(corpse.count)}`).join(' | ');

            const { tier, max, needed } = corpses.milestone;
            const next = needed.map((corpse) => `${commas(corpse.count)} ${corpse.name}`).join(', ');
            const milestone = `Milestone ${tier}/${max}${next ? ` (next: ${next})` : ''}`;

            this.send(
                `/${channel} ${displayName}'s Corpses: ${types} | Total ${commas(corpses.total)} | Mineshafts ${commas(corpses.mineshafts)} | ${milestone}`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = CorpsesCommand;

const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getBestiary } = require('../../../API/stats/bestiary.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { formatUsername } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

const commas = (n) => n.toLocaleString('en-US');

class DianaCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'diana';
        this.aliases = ['mythos', 'myth'];
        this.description = 'Mythological Ritual stats of specified user.';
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

            const mythos = data.profile?.player_stats?.mythos ?? {};
            const chains = mythos.burrows_chains_complete ?? {};
            const mythological = getBestiary(data.profile)?.categories?.mythological_creatures;
            const totalKills = mythos.kills ?? 0;

            if (totalKills === 0 && !chains.total) {
                return this.send(`/${channel} ${displayName} hasn't done the Mythological Ritual on this profile.`);
            }

            const kills = (name) => mythological?.mobs.find((mob) => mob.name === name)?.kills ?? 0;

            this.send(
                `/${channel} ${displayName}'s Diana: Legendary chain ${commas(chains.LEGENDARY ?? 0)} | Mythic chain ${commas(chains.MYTHIC ?? 0)} | Total kills ${commas(totalKills)} | Sphinxes ${commas(kills('Sphinx'))} | Inquisitors ${commas(kills('Minos Inquisitor'))} | Kings ${commas(kills('King Minos'))} | Manticore ${commas(kills('Manticore'))}`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = DianaCommand;

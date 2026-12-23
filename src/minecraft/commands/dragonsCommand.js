const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { formatUsername } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

const DRAGONS = ['superior', 'strong', 'unstable', 'young', 'old', 'protector', 'wise'];

const commas = (n) => n.toLocaleString('en-US');

class DragonsCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'dragons';
        this.aliases = ['dragon'];
        this.description = 'Summoning eyes placed and bestiary kills of each dragon.';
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

            const eyes = data.profile?.player_stats?.end_island?.dragon_fight?.summoning_eyes_contributed?.total ?? 0;
            const kills = DRAGONS.map((type) => ({
                name: type.charAt(0).toUpperCase() + type.slice(1),
                count: data.profile?.bestiary?.kills?.[`${type}_dragon_100`] ?? 0
            }));
            const total = kills.reduce((sum, dragon) => sum + dragon.count, 0);

            if (eyes === 0 && total === 0) {
                return this.send(`/${channel} ${displayName} hasn't fought any dragons on this profile.`);
            }

            const types = kills.map((dragon) => `${dragon.name} ${commas(dragon.count)}`).join(' | ');

            this.send(
                `/${channel} ${displayName}'s Dragons: Eyes placed ${commas(eyes)} | ${types} | Total kills ${commas(total)}`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = DragonsCommand;

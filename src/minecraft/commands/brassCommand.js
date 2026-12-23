const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const Logger = require('#root/src/Logger.js');

class BrassCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'brass';
        this.aliases = ['copper'];
        this.description = 'Shows the Brass of a User.';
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
            console.log(data.garden);
            username = formatUsername(username, data.profileData?.game_mode);

            let brass = data?.v2?.profile?.garden_player_data.copper;

            this.send(
                `/${channel} ${username} has ${brass} Brass!`
            );
        } catch (error) {
            Logger.warnMessage(error);

            this.send(`/${channel} [ERROR] ${error}`);
        }
    }
}

module.exports = BrassCommand;

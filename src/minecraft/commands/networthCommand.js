const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getProfileNetworth } = require('../../../API/stats/networth.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const Logger = require('#root/src/Logger.js');

class NetWorthCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'networth';
        this.aliases = ['nw'];
        this.description = 'Networth of specified user on their selected profile.';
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

            const data = await getLatestProfile(username, { museum: true });
            const nw = await getProfileNetworth(data.profileData, data.uuid, { museumMembers: data.museumData });

            const realName = (await getUsername(data.uuid)) ?? username;
            const displayName = formatUsername(realName, data.profileData?.game_mode);

            if (nw.noInventory) {
                return this.send(`/${channel} ${displayName} has their Inventory API turned off!`);
            }

            const bank =
                nw.personalBank === null
                    ? formatNumber(nw.coopBank ?? 0)
                    : `${formatNumber(nw.coopBank ?? 0)} / ${formatNumber(nw.personalBank)}`;
            const museum = nw.museum === null ? 'N/A' : formatNumber(nw.museum);

            this.send(
                `/${channel} ${displayName}'s Networth: ${formatNumber(nw.networth)} (Unsoulbound: ${formatNumber(
                    nw.unsoulboundNetworth
                )}) | Purse: ${formatNumber(nw.purse)} | Bank: ${bank} | Pets: ${formatNumber(nw.pets)} | Museum: ${museum} | Profile: ${data.profileData?.cute_name ?? 'Unknown'}`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = NetWorthCommand;

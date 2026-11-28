const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const { getProfileNetworth } = require('../../../API/stats/networth.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const Logger = require('#root/src/Logger.js');

class NetWorthCoopCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'networthcoop';
        this.aliases = ['nwc'];
        this.description = 'Networth of the whole coop on the selected profile.';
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
            const realName = (await getUsername(data.uuid)) ?? username;
            const displayName = formatUsername(realName, data.profileData?.game_mode);

            const memberUuids = Object.entries(data.profileData?.members ?? {})
                .filter(([, member]) => member?.profile?.deletion_notice == null)
                .map(([uuid]) => uuid);

            if (memberUuids.length === 0) {
                return this.send(`/${channel} ${displayName} has no active coop members on this profile.`);
            }

            const members = await Promise.all(
                memberUuids.map(async (uuid) => {
                    const [nw, name] = await Promise.all([
                        getProfileNetworth(data.profileData, uuid, {
                            museumMembers: data.museumData,
                            includeCoopBank: false
                        }),
                        getUsername(uuid).catch(() => null)
                    ]);
                    return { name: name ?? uuid, networth: nw.networth, noInventory: nw.noInventory };
                })
            );

            const coopBank = data.profileData?.banking?.balance ?? 0;
            const total = members.reduce((sum, member) => sum + member.networth, 0) + coopBank;
            const hiddenApi = members.some((member) => member.noInventory) ? ' (some members have API off)' : '';

            members.sort((a, b) => b.networth - a.networth);

            this.send(
                `/${channel} ${displayName}'s Coop Networth: ${formatNumber(total)} | Coop Bank: ${formatNumber(coopBank)} | Members: ${members.length}${hiddenApi}`
            );
            this.send(
                `/${channel} ${members.map((member) => `${member.name}: ${formatNumber(member.networth)}`).join(' | ')}`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = NetWorthCoopCommand;

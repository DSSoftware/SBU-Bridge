const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getProfileNetworth } = require('../../../API/stats/networth.js');
const { hypixelRequest } = require('../../../API/utils/scfAPIHandler.js');
const { getUUID } = require('../../contracts/API/PlayerDBAPI.js');
const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const config = require('#root/config.js').getConfig();
const Logger = require('#root/src/Logger.js');

const FRUIT_PROFILES = [
    'Apple',
    'Banana',
    'Blueberry',
    'Coconut',
    'Cucumber',
    'Grapes',
    'Kiwi',
    'Lemon',
    'Lime',
    'Mango',
    'Orange',
    'Papaya',
    'Peach',
    'Pear',
    'Pineapple',
    'Pomegranate',
    'Raspberry',
    'Strawberry',
    'Tomato',
    'Watermelon',
    'Zucchini'
];

class NetWorthProfileCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.handlesProfile = true;
        this.name = 'networthprofile';
        this.aliases = ['nwp', 'networthp'];
        this.description = 'Networth of selected profile, or a specific fruit profile.';
        this.options = [
            {
                name: 'username',
                description: 'Minecraft username (optional)',
                required: false
            },
            {
                name: 'profile',
                description: 'Profile fruit name (optional)',
                required: false
            }
        ];
    }

    async onCommand(username, message, channel = 'gc') {
        try {
            const args = this.getArgs(message).filter((arg) => arg !== '');
            let targetUsername = username;
            let profileName = null;

            if (args.length === 1) {
                const oneArgProfile = normalizeFruitProfile(args[0]);
                if (oneArgProfile != null) {
                    profileName = oneArgProfile;
                } else {
                    targetUsername = args[0];
                }
            } else if (args.length >= 2) {
                targetUsername = args[0];
                profileName = normalizeFruitProfile(args[1]);
                if (profileName == null) {
                    return this.send(`/${channel} Invalid profile. Use one of: ${FRUIT_PROFILES.join(', ')}`);
                }
            }

            const uuidResponse = await getUUID(targetUsername, true);
            const targetUuid = uuidResponse?.uuid;
            const resolvedUsername = uuidResponse?.username ?? targetUsername;

            if (!targetUuid) {
                return this.send(`/${channel} Invalid username provided.`);
            }

            const profilesResponse = await hypixelRequest(
                `https://api.hypixel.net/v2/skyblock/profiles?key=${config.API.hypixelAPIkey}&uuid=${targetUuid}`
            );

            const profiles = profilesResponse?.profiles ?? [];
            if (profiles.length === 0) {
                return this.send(`/${channel} ${resolvedUsername} has no SkyBlock profiles.`);
            }

            const profileData =
                profileName == null
                    ? profiles.find((profile) => profile?.selected) || null
                    : profiles.find(
                          (profile) => (profile?.cute_name ?? '').toLowerCase() === profileName.toLowerCase()
                      );

            if (profileData == null) {
                if (profileName == null) {
                    return this.send(`/${channel} ${resolvedUsername} does not have a selected profile.`);
                }

                return this.send(`/${channel} ${resolvedUsername} does not have the ${profileName} profile.`);
            }

            const resolvedProfileName = profileData?.cute_name ?? profileName ?? 'Selected';

            if (profileData?.members?.[targetUuid] == null) {
                return this.send(`/${channel} ${resolvedUsername} is not on that profile.`);
            }

            const nw = await getProfileNetworth(profileData, targetUuid);

            if (nw.noInventory === true) {
                return this.send(`/${channel} ${resolvedUsername} has their Inventory API turned off!`);
            }

            const displayName = formatUsername(resolvedUsername, profileData?.game_mode);
            const coopLabel = nw.coopBank === null ? 'N/A' : formatNumber(nw.coopBank);
            const bankingData =
                nw.personalBank === null ? coopLabel : `${coopLabel} / ${formatNumber(nw.personalBank)}`;
            const museum = nw.museum === null ? 'N/A' : formatNumber(nw.museum);

            this.send(
                `/${channel} ${displayName}'s ${resolvedProfileName} Networth is ${formatNumber(nw.networth)} | Unsoulbound Networth: ${formatNumber(nw.unsoulboundNetworth)} | Purse: ${formatNumber(nw.purse)} | Bank: ${bankingData} | Museum: ${museum}`
            );
        } catch (error) {
            Logger.warnMessage(error);
            this.send(`/${channel} [ERROR] ${error}`);
        }
    }
}

function normalizeFruitProfile(profileName) {
    if (typeof profileName !== 'string') {
        return null;
    }

    const normalized = profileName.trim().toLowerCase();
    if (normalized.length === 0) {
        return null;
    }

    return FRUIT_PROFILES.find((fruit) => fruit.toLowerCase() === normalized) ?? null;
}

module.exports = NetWorthProfileCommand;

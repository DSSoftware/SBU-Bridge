const { formatNumber, formatUsername } = require('../../contracts/helperFunctions.js');
const { getLatestProfile } = require('../../../API/functions/getLatestProfile.js');
const minecraftCommand = require('../../contracts/minecraftCommand.js');
const { getProfileNetworth } = require('../../../API/stats/networth.js');
const { getUsername } = require('../../contracts/API/PlayerDBAPI.js');
const getTalismans = require('../../../API/stats/talismans.js');
const getDungeons = require('../../../API/stats/dungeons.js');
const getSkills = require('../../../API/stats/skills.js');
const getSlayer = require('../../../API/stats/slayer.js');

const COSMETIC_SKILLS = ['runecrafting', 'social'];

class SkyblockCommand extends minecraftCommand {
    constructor(minecraft) {
        super(minecraft);

        this.name = 'skyblock';
        this.aliases = ['stats', 'sb'];
        this.description = 'Skyblock Stats of specified user.';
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

            const [skills, slayer, networth, dungeons, talismans] = await Promise.all([
                getSkills(data.profile),
                getSlayer(data.profile),
                getProfileNetworth(data.profileData, data.uuid, { museumMembers: data.museumData }),
                getDungeons(data.profile, data.v2.profile),
                getTalismans(data.profile)
            ]);

            const level = (data.profile.leveling?.experience ?? 0) / 100;

            const countedSkills = Object.keys(skills).filter((skill) => !COSMETIC_SKILLS.includes(skill));
            const skillAverage =
                countedSkills.reduce((total, skill) => total + (skills[skill].levelWithProgress ?? 0), 0) /
                countedSkills.length;

            const slayerXp = Object.values(slayer).reduce((total, slayerData) => total + (slayerData.xp ?? 0), 0);

            const catacombsLevel = dungeons.catacombs.skill.levelWithProgress ?? 0;
            const classes = Object.values(dungeons.classes);
            const classAverage =
                classes.reduce((total, dungeonClass) => total + (dungeonClass.levelWithProgress ?? 0), 0) /
                classes.length;

            const networthText = networth.noInventory ? 'API off' : formatNumber(networth.networth);

            this.send(
                `/${channel} ${displayName}'s Level: ${level.toFixed(2)} | Skill Average: ${skillAverage.toFixed(2)} | Slayer: ${formatNumber(slayerXp)} | Catacombs: ${catacombsLevel.toFixed(2)} | Class Average: ${classAverage.toFixed(2)} | Networth: ${networthText} | Accessories: ${talismans?.total ?? 0} | Recombobulated: ${talismans?.recombed ?? 0} | Enriched: ${talismans?.enriched ?? 0}`
            );
        } catch (error) {
            this.send(`/${channel} [ERROR] ${error?.message ?? error}`);
        }
    }
}

module.exports = SkyblockCommand;

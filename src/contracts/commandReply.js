const { getLatestProfile } = require('../../API/functions/getLatestProfile.js');
const { getUsername } = require('./API/PlayerDBAPI.js');
const { uploadImage } = require('./API/imgurAPI.js');
const { renderLore } = require('./renderItem.js');
const { formatUsername } = require('./helperFunctions.js');
const config = require('#root/config.js').getConfig();

async function getPlayer(username) {
    const data = await getLatestProfile(username);
    const name = formatUsername((await getUsername(data.uuid)) ?? username, data.profileData?.game_mode);
    return { data, name };
}

async function replyWithImage(command, channel, summary, title, lore) {
    const image = await renderLore(title, lore);
    const upload = await uploadImage(image);

    if (!config.minecraft.commands.integrate_images) {
        command.send(`/${channel} ${summary}. Full response in Discord.`);
        command.sendDiscordFollowup(channel, upload.data.link, [image]);
        return;
    }

    command.send(`/${channel} ${summary}: ${upload.data.link}`);
}

const normalise = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const titleCase = (id) =>
    id
        .toLowerCase()
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
const commas = (number) => Math.round(number).toLocaleString('en-US');

module.exports = { getPlayer, replyWithImage, normalise, titleCase, commas };

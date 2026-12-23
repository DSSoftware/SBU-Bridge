# Hypixel Discord Chat Bridge

A two-way chat bridge between [Hypixel](https://hypixel.net/) guild chat and a [Discord](https://discord.com/) channel. The application utilizes [discord.js v14](https://github.com/discordjs/discord.js) for communicating with Discord, and [mineflayer](https://github.com/PrismarineJS/mineflayer) for communicating with Hypixel.

> [!WARNING]
> This software allows access to Hypixel using Mineflayer, a non-standard Minecraft client. Using this application carries the risk of your Minecraft account being banned from Hypixel. Therefore, use it at your own discretion. I hold no responsibility for any bans resulting from its usage.

<hr>

If you found this project helpful or interesting, please consider giving it a star. It helps other developers find the project and shows your appreciation for the work that went into it. Thank you!

## Table of Content

- [Installation using NodeJS](#nodejs)
- [Commands](#commands-2)
- [Configuration](#configuration)

## NodeJS

- Git
- NodeJS >= 16.9
- A Minecraft account

### Setup Guide for NodeJS

To get started, clone down the repository using:

    cd /home/node && mkdir bridge && cd bridge &&
    git clone https://github.com/DSSoftware/SBU-Bridge .

Next go into the `hypixel-discord-chat-bridge` folder and install all the dependencies using NPM.

    npm install

While the dependencies are being installed you can edit the configuration file. The configuration file is called `config.example.json`. It is pretty self explanatory, but if you need help with it, you can check out the [Configuration](#configuration) section. Once you are done editing, save it as another file by the name of `config.js`. Both files are required for the bot to work.

Once edited and the dependencies are installed, you can start the application using:

    node index.js

Using the link provided in the console, you sign into the Minecraft account of your choice.

## Configuration

#### Minecraft

#### Bot

The `bot` section contains configuration options for the minecraft bot, including the `prefix`, `messageFormat`, and `messageRepeatBypassLength`.

The prefix option determines the command prefix used for minecraft commands. By default, this is set to `!`.

The messageFormat option is a format for the chat message on the minecraft side, this can be customized to whatever you want, default format is `{username} » {message}`, some of the popular formats are `{username} > {message}` and `{username}: {message}`.

> Possible options for this are `{username}` and `{message}`.

The messageRepeatBypassLength option is a number value that determines the length of a string that will be sent after message in case `You cannot say the same message twice!` occurs.

### Frag Bot

> [!NOTE]  
> Please be aware that this feature is now obsolete, as the Hypixel's [August Patch](https://hypixel.net/threads/august-3rd-skyblock-patch-notes.5450046/) has introduced support for solo dungeons.

The fragBot section contains options for the bot's fragBot feature, which manages a whitelist and blacklist of users.

The `enabled` option determines whether the fragBot is enabled. By default, this is set to true.

The `whitelist` option determines whether the whitelist feature is enabled. By default, this is set to false.

The `whitelisted` option is an array of user usernames or UUIDs that will be added to the whitelist which already includes Guild members. By default, this is set to an empty array.

The `blacklist` option determines whether the blacklist feature is enabled. By default, this is set to false.

The `blacklisted` option is an array of user usernames or UUIDs, blacklisted played won't be able to use fragBot. By default, this is set to an empty array.

### Guild

The guild section contains options related to the Hypixel guild.

The `guildExp` option is a number value required for the `!gexp` command, which is used to check how much more guild experience a user needs to collect to meet the guild's requirements. By default, this is set to 50,000.

### API

The API options include information about APIs which are being used, the only values which needs to be changed are `hypixelAPIkey` and `imgurAPIkey`.

You can receive Hypixel API key by going to [Hypixel Developer Dashboard](https://developer.hypixel.net/dashboard/) and creating new application.

> Hypixel API is used for most of stats related commands.

Imgur API can be generated [Here](https://api.imgur.com/oauth2/addclient). For `Authorization type` you should select `Anonymous usage without user authorization`. Once you have created the application, you can find the `Client ID` and `Client Secret` on the application page and you can use the `Client ID` as the `imgurAPIkey`.

> Imgur API is used for rendering commands like `!armor`, `!pet`, `!equipment` etc.

### guildRequirements

The `guildRequirements` section contains options related to the Hypixel Guild's requirements.

The `enabled` option determines whether guild requirements are enabled. By default, this is set to false.

The `autoAccept` option determines whether guild invites should be automatically accepted if the user meets the guild's requirements. By default, this is set to false.

The requirements option is an object containing various requirements for joining the guild, including `bedwarsStars`, `bedwarsStarsWithFKDR`, `bedwarsFKDR`, `skywarsStars`, `skywarsStarsWithKDR`, `skywarsKDR`, `duelsWins`, `duelsWinsWithWLR`, `duelsWLR`, `senitherWeight`, `lilyWeight`, and `skyblockLevel`. By default, all of these requirements are set to 0.

### skyblockEventsNotifications

The bot also has a feature called event notifier. It lets you send messages in the guild chat before an event starts. By default, all events are turned on.

The `skyblockEventsNotifications` object contains the settings related to Skyblock events notifications.

The `enabled` property determines whether the feature is enabled or not. If it's set to true, the bot will send a message to the Guild chat 5 minutes and moment before the event starts.

The `notifiers` object contains a list of events that the bot will notify for, and whether each event is enabled or not. By default, all events are enabled. You can disable an event by setting its value to false.

Here's a list of the supported events:

- BANK_INTEREST: When bank interest is given to players.
- DARK_AUCTION: When the Dark Auction event starts.
- ELECTION_BOOTH_OPENS: When the election booth opens.
- ELECTION_OVER: When the election is over and the results are announced.
- FALLEN_STAR_CULT: When the Fallen Star Cult event starts.
- FEAR_MONGERER: When the Fear Mongerer event starts.
- JACOBS_CONTEST: When the Jacob's Contest event starts.
- JERRYS_WORKSHOP: When Jerry's Workshop event starts.
- NEW_YEAR_CELEBRATION: When the New Year's Celebration event starts.
- SEASON_OF_JERRY: When the Season of Jerry event starts.
- SPOOKY_FESTIVAL: When the Spooky Festival event starts.
- TRAVELING_ZOO: When the Traveling Zoo event starts.

The `customTime` is object that has key with minute amount and value with events which will be sent key minutes before event occurs. For example `"10": ["JACOBS_CONTEST"]` will send message 10 minutes before Jacob's Contest event starts

Preview

> ![image](https://github.com/DuckySoLucky/hypixel-discord-chat-bridge/assets/75372052/0fc99431-3213-40fa-949b-6acca62ef63c)

### hypixelUpdates

This configuration enables Hypixel updates and includes settings for Hypixel news, status updates, and skyblock version changes.

The `enabled` property determines whether the feature is enabled or not. If it's set to true, the bot will send a message to the Guild chat when a new Hypixel news article is posted, when Hypixel's status changes, and when the Skyblock version changes.

The `hypixelNews` property determines whether the bot should send a message when a new Hypixel news article is posted.

The `statusUpdates` property determines whether the bot should send a message when new incident occurs or update regarding it is posted.

The `skyblockVersion` property determines whether the bot should send a message when the Skyblock version changes.

### Commands

The `commands` object contains the settings related to the bot's commands.

The `normal` property determines whether the normal commands are enabled or not. If it's set to true, the bot will listen for commands in the guild chat.

The `soopy` property determines whether the Soopy commands are enabled or not. If it's set to true, the bot will listen for commands in the guild chat.

#### Discord

### Bot

The `bot` options include the `token`, and `serverID` options.

The `token` is the Discord application token, if you don't already have a Discord App, you can [create a new app](https://discordapp.com/developers), then convert the app to a Discord bot, and then get your Discord bot token on the "Bot" page.

The `serverID` is the ID of the server. You can get it by right clicking on server and clicking on Copy ID. You need to enable Developer Mode in Discord to do this, You can enable it by going to `Settings > App > Advanced > Developer Mode`.

### Channels

The `guildChatChannel` is the ID of the text channel where the bot is gonna send messages from Guild Chat.

The `officerChannel` is the ID of the text channel where the bot is gonna send messages from Officer Chat.

The `loggingChannel` is the ID of the text channel where the bot is gonna send guild logs, for example guild kicks, invites, mutes etc.

The `debugMode` is a boolean setting which is an ability to toggle `debugChannel`

The `debugChannel` is the ID of text channel the bot should be linked with for the chat, the bot will send every single minecraft message here, anyone can send and execute commands from this channel and it will be executed in minecraft. This is useful for debugging and testing purposes.

The `allowedBots` is a list of discord bot IDs which are allowed to send messages in the guild chat, their messages will not be blocked.

### Commands

The `checkPerms` is ability to toggle checking permissions for commands, if it's set to `true` the bot will check if user has required role to execute the command.

The `commandRole` is the ID of any role on the server , any user with the role will be able to run all the Discord commands built into the bot, like `/kick` and `/promote`.

The `users` is a list of user IDs which are allowed to run all the Discord commands, this is an alternative to the `commandRole` option.

### Other

The `messageMode` can either be `bot`, `webhook` or `minecraft`. This selects how the messages should be displayed when sent from Minecraft to Discord. If webhook mode is selected the bot requires the `Manage Webhooks` permission in the channel it's running in. The bot always requires the `Send Messages` and `View Channel` permissions in the channel you're using it in.

- Webhook Example

  > ![image](https://github.com/DuckySoLucky/hypixel-discord-chat-bridge/assets/75372052/f53e46d0-fae5-49f5-bdda-c6f6520e1921)

- Bot Example

  > ![image](https://github.com/DuckySoLucky/hypixel-discord-chat-bridge/assets/75372052/7e693926-1408-4f7c-8da8-5f4984fd6ac2)

- Minecraft Example (Default)
  > ![image](https://cdn.discordapp.com/attachments/1072863636596465726/1152304997824999554/Qwack_Bot.png)

> Note - The Discord rate limit for webhooks is 30 requests every 60 seconds, where as for bot and minecraft messages it's 5 messages every 5 seconds. Using webhooks effectively halves the number of messages the bot can send per minute which may cause issues in an active guild.

The messageFormat option is a format for the chat message on the discord side, this can be customized to whatever you want, default format is `{chatType} > {skin} {rank} {username} {guildRank}§f: {message}`.

> Possible options for this are `{chatType}`, `{skin}`, `{rank}`, `{username}`, `{guildRank}` and `{message}`. They're self explanation but here's in case you don't know what they are:
>
> - `{chatType}` - Type of chat message, the only possible cases are `Guild` and `Officer`
> - `{skin}` - Skin of the player who sent the message
> - `{rank}` - Hypixel Rank of the player who sent the message
> - `{username}` - Username of the player who sent the message
> - `{guildRank}` - Guild rank of the player who sent the message
> - `{message}` - Message sent by the player

The filterMessage is ability to toggle filtering messages. This should be set to `true` otherwise bot might get banned.

The joinMessage is ability to toggle join and leave message being sent to the discord channel.

The autoLimbo is ability to toggle if the bot is sent to Limbo or stays in public lobbies.

### Commands

`< >` = Required arguments, `[ ]` = Optional arguments

`Discord`

| Command   | Description                                      | Syntax                      | Example                             | Response                           |
| --------- | ------------------------------------------------ | --------------------------- | ----------------------------------- | ---------------------------------- |
| blacklist | Blacklists specified user from using bot.        | `/blacklist [arg] [player]` | `/blacklist add DuckySoSkilled`     | ![](https://imgur.com/Ybaj9wj.png) |
| demote    | Demotes the given user by one guild rank.        | `/demote [player]`          | `/demote DuckySoSkilled`            | ![](https://imgur.com/liHDaOW.png) |
| guildtop  | Top 10 members with the most guild xp.           | `/guildtop [number]`        | `/guildtop 5`                       | ![](https://imgur.com/7oV77ey.png) |
| help      | Shows help menu.                                 | `/help`                     | `/help`                             | ![](https://imgur.com/CLka3pQ.png) |
| info      | Shows information about bot.                     | `/info`                     | `/info`                             | ![](https://imgur.com/pRONsiE.png) |
| invite    | Invites the specified user to the guild.         | `/invite [player]`          | `/invite DuckySoSkilled`            | ![](https://imgur.com/DIfzSS7.png) |
| kick      | Kicks the specified user from the guild.         | `/kick [player] [reason]`   | `/kick DuckySoSkilled`              | ![](https://imgur.com/auMbSD9.png) |
| mute      | Mutes the given user for a given amount of time. | `/mute [player] [time]`     | `/mute DuckySoSkilled 1h`           | ![](https://imgur.com/fQxoyHv.png) |
| online    | View online player in the guild.                 | `/online`                   | `/online`                           | ![](https://imgur.com/Ny4vTRQ.png) |
| execute   | Executes commands as the minecraft bot.          | `/execute [command]`        | `/execute /g unmute DuckySoSkilled` | ![](https://imgur.com/fBi2Bv2.png) |
| ping      | Shows the latency of the bot.                    | `/ping`                     | `/ping`                             | ![](https://imgur.com/9sHFgGT.png) |
| promote   | Promotes the specified user by 1 rank.           | `/promote [player]`         | `/promote DuckySoSkilled`           | ![](https://imgur.com/wmMWP5b.png) |
| restart   | Restarts the bot.                                | `/restart`                  | `/restart`                          | ![](https://imgur.com/Zn1xnBc.png) |
| unmute    | Unmutes the given user.                          | `/unmute [player]`          | `/unmute DuckySoSkilled`            | ![](https://imgur.com/nlu8lo6.png) |
| uptime    | Shows the uptime of the bot.                     | `/uptime`                   | `/uptime`                           | ![](https://imgur.com/R1cnJfn.png) |

`Minecraft`

| Command      | Description                                 | Syntax                         | Example                    | Response                                                                                                                                                                                                                     |
| ------------ | ------------------------------------------- | ------------------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 8ball        | Ask an 8ball a question.                    | `!8ball <question>`            | `!8ball Is this bot good?` | `Yes definitely.`                                                                                                                                                                                                            |
| accessories  | Accessories of specified user.              | `!accessories [player]`        | `!accessories Refraction`  | `Refraction's Accessories » 98 Recombobulated » 97 Enriched » 43` & `Refraction's Accessories » Common - 0 Uncommon - 16 Rare - 13 Epic - 26 Legendary - 16 Special - 0  Very Special - 2`                                   |
| armor        | Renders armor of specified user.            | `!armor [player]`              | `!armor DeathStreeks`      | `DeathStreeks's armor » https://i.imgur.com/JdijFmo.png https://i.imgur.com/8uBpRrY.png https://i.imgur.com/oVQl6WV.png https://i.imgur.com/x7wlfnk.png`                                                                     |
| auction      | Active Auctions of specified user.          | `!auction [player]`            | `!auction DuckySoSkilled`  | `DuckySoSkilled's Active Auctions » https://i.imgur.com/9Jw8zCK.png`                                                                                                                                                         |
| auctioncoop | Active auctions of the whole coop. | `!ahc [player]` | `!ahc Decogradation` | `Decogradation's Coop AH: 26 auctions totalling 18.23B \| SlavicMommyASMR: 11 (9.37B) \| Decogradation: 15 (8.86B)` |
| bedwars      | BedWars stats of specified user.            | `!bedwars [player]`            | `!bedwars Refraction`      | `[13✫] Refraction FK: 358 FKDR: 7.31 Wins: 83 WLR: 1.54 BB: 216 BLR: 3.09 WS: 3`                                                                                                                                             |
| catacombs    | Skyblock Dungeons Stats of specified user.  | `!catacombs [player]`          | `!catacombs DeathStreeks`  | `DeathStreeks's Catacombs: 62.29 Class Average: 50 Secrets Found: 279,088 (8.50 SPR) Classes: H - 50 M - 50 B - 50 A - 50 T - 50`                                                                                            |
| coinflip     | Flips a coin.                               | `!coinflip`                    | `!cf`                      | `DuckySoSkilled flipped a coin: Heads!`                                                                                                                                                                                      |
| collection | Collection progress of specified user. | `!collection [player] [item\|category]` | `!collection minemort mining` | `minemort's Collections: 83/91 maxed \| Farming 20/20 \| Mining 26/26 \| Combat 10/11 \| Foraging 15/15 \| Fishing 11/12 \| Rift 1/7` |
| corpses | Glacite Mineshaft corpses of specified user. | `!corpses [player]` | `!corpses minemort` | `minemort's Corpses: Lapis 518 \| Umber 102 \| Tungsten 121 \| Vanguard 93 \| Total 834 \| Mineshafts 487 \| Milestone 6/7 (next: 482 Lapis)` |
| crimson | Faction, reputation, dojo and Kuudra. | `!crimson [player]` | `!crimson minemort` | `minemort's Crimson Isle: Current Faction: Barbarians \| Mage Rep 12,760 \| Barb Rep 4,640 \| Dojo 5,768` |
| diana | Mythological Ritual stats of specified user. | `!diana [player]` | `!diana minemort` | `minemort's Diana: Legendary chain 27 \| Mythic chain 84 \| Total kills 1,160 \| Sphinxes 25 \| Inquisitors 30 \| Kings 5 \| Manticore 4` |
| dragons | Summoning eyes and kills of each dragon. | `!dragons [player]` | `!dragons minemort` | `minemort's Dragons: Eyes placed 228 \| Superior 6 \| Strong 21 \| Unstable 21 \| Young 24 \| Old 19 \| Protector 21 \| Wise 28 \| Total kills 140` |
| duels        | Duel stats of specified user.               | `!duels [player]`              | `!duels DuckySoSkilled`    | `[Duels] [Godlike II] DuckySoSkilled Wins: 27044 CWS: 6 BWS: 536 WLR: 4.95`                                                                                                                                                  |
| equipment    | Renders equipment of specified user.        | `!equipment [name]`            | `!equipment Refraction`    | `Refraction's Equipment » https://i.imgur.com/QOU2r0O.png https://i.imgur.com/dUrotYa.png https://i.imgur.com/0Fxnkjd.png https://i.imgur.com/wIEcrZX.png`                                                                   |
| essence      | Essence of specified user.                  | `!essence [player]`            | `!essence Refraction`      | `Refraction's Essence: Wither: 0 \| Spider: 0 \| Undead: 43 \| Dragon: 4 \| Gold: 2,571 \| Diamond: 1,047 \| Ice: 0 \| Crimson: 0`                                                                                           |
| fairysouls   | Fairy Souls of specified user.              | `!fairysouls [player]`         | `!fairysouls DeathStreeks` | `DeathStreeks's Fairy Souls: 238/238  Progress: 100.00%`                                                                                                                                                                     |
| fetchur      | Information about an item for Fetchur.      | `!fetchur [item]`              | `!fetchur`                 | `Fetchur Requests » 1x Superboom TNT Description: This item can be purchased from the Auction House or found in dungeons`                                                                                                    |
| floor        | Dungeon floor stats (f1-f7, m1-m7).         | `!m7 [player]`                 | `!m7 DeathStreeks`         | `DeathStreeks's M7: 10 completions \| Best Score: 314 (S+) \| S+: 10m 38s \| S: 11m 27s \| Fastest: 10m 38s`                                                                                                                 |
| guildexp     | Guilds experience of specified user.        | `!guildexp [player]`           | `!guildexp DuckySoSkilled` | `Your Weekly Guild Experience » 1,495`                                                                                                                                                                                       |
| help         | Shows help menu.                            | `!help`                        | `!help`                    | `https://imgur.com/BQBQXwN.png`                                                                                                                                                                                              |
| hotf         | Heart of the Forest of specified user.      | `!hotf [player]`               | `!hotf DeathStreeks`       | `DeathStreeks's HOTF: Tier 7/8 \| COTF 5/5 \| 11.75M Forest Whispers, 3.14M Desert Whispers`                                                                                                                                 |
| hotm | Heart of the Mountain of specified user. | `!hotm [player]` | `!hotm minemort` | `minemort's HOTM: Tier 10 (MAX) \| COTM 10/10 \| 9.79M Mithril Powder, 20.57M Gemstone Powder, 22.62M Glacite Powder \| 57 Nucleus Runs` |
| kitty        | Random image of cute cat.                   | `!kitty`                       | `!kitty`                   | `https://i.imgur.com/jgUI7KO.jpg`                                                                                                                                                                                            |
| level        | Skyblock Level of specified user.           | `level [player]`               | `!level DeathStreeks`      | `DeathStreek's Skyblock Level » 354.59`                                                                                                                                                                                      |
| math         | Calculate any kind of math problem.         | `!math <calculation>`          | `!math 6 * 9 + 6 + 9`      | `6*9+6+9 = 69`                                                                                                                                                                                                               |
| mayor        | Current mayor and election standings.       | `!mayor`                       | `!mayor`                   | `Mayor: Diaz (Shopping Spree, Stock Exchange, Volume Trading, Long Term Investment) \| Minister: Diana (Huntress' Intuition)`                                                                                                |
| missing | Missing accessories, cheapest per magical power. | `!missing [player]` | `!missing minemort` | `minemort's Missing Accessories: Artifact of Control 1.92B (+16) \| Rift Prism 1.32B (+11)` |
| monthly      | Get monthly stats of specified user.        | `!monthly [player]`            | `!monthly DuckySoSkilled`  | `DuckySoSkilled has gained 0 karma and gained 0.1 levels in the last month.`                                                                                                                                                 |
| museum | Museum progress and cheapest next donation. | `!museum [player]` | `!museum minemort` | `minemort's Museum: 627/647 donated \| Cheapest next: Dark Claymore 189.00M (+30 XP)` |
| networth     | Networth of specified user.                 | `!networth [player]`           | `!networth Refraction`     | `Refraction's Networth is 114 B Unsoulbound Networth: 61.9 B Purse: 3.56 B Bank: 1.07 B`                                                                                                                                     |
| pet          | Renders active pet of specified user.       | `!pet [player]`                | `!pet Refraction`          | `Refraction's Active Pet » https://i.imgur.com/FVuLQk4.png`                                                                                                                                                                  |
| render       | Renders item of specified user.             | `!render [player] [slot]`      | `!render DuckySoSkilled`   | `DuckySoSkilled's item at slot 1 » https://i.imgur.com/U2dIcSc.png`                                                                                                                                                          |
| rift | Rift timecharms, enigma souls and motes. | `!rift [player]` | `!rift minemort` | `minemort's Rift: Timecharms 8/8 \| Enigma Souls 45 \| Montezuma 9/9 \| Motes 581,868` |
| rtc | Master Mode runs needed for a Catacombs level. | `!rtc [player] [floor] [level]` | `!rtc minemort m7 50` | `minemort needs ~1,079 M7 runs to reach Catacombs 50 (533.72M XP left, 495.00K per run)` |
| rtca         | Runs needed to reach a class average.       | `!rtca [player] [floor] [avg]` | `!rtca DeathStreeks m7 50` | `DeathStreeks needs ~2,348 M7 runs to reach class average 50 (Healer 458 \| Mage 483 \| Berserk 479 \| Archer 468 \| Tank 460)`                                                                                              |
| sacks | Value of sacks or of a single item. | `!sacks [player] [item]` | `!sacks minemort` | `minemort's Sacks Value: 40.22M` |
| shards | Attribute shard progress and costs. | `!shards [player] [shard\|attribute]` | `!shards minemort` | `minemort's Attributes: 324/325 unlocked \| 323 maxed \| Cheapest to max: Fragment Extract 37.63M` |
| skills       | Skills and Skill Average of specified user. | `!skills [player]`             | `!skills DuckySoSkilled`   | `Skill Average » 54.44 Farming - 60.00 Mining - 60.00 Combat - 60.00 Enchanting - 60.00 Fishing - 50.00 Foraging - 50.00 Alchemy - 50.00 Taming - 50.00 Carpentry - 50.00`                                                   |
| skywars      | Skywars stats of specified user.            | `!skywars [player]`            | `!skywars DuckySoSkilled`  | `[38✫] Refraction KDR: 6.04 WLR: 1.01 WS: 0`                                                                                                                                                                                 |
| skyblock     | Skyblock Stats of specified user.           | `!skyblock [player]`           | `!skyblock DeathStreeks`   | `DeathStreeks's Level » 354.59 Senither Weight » 44,455 Lily Weight » 39,268 Skill Average » 54.4 Slayer » 7,918,100 Catacombs » 62 Class Average » 50 Networth » 133 B Accessories » 98 Recombobulated » 97 Enriched » 44`  |
| personalbest | View Best times of a user's dungeon runs.   | `!pb [player] [floor] [score]` | `!pb For_Science51 F7 S+`  | `For_Science51's PB on F7 woth S+ score is 4:57`                                                                                                                                                                             |
| slayer       | Slayer of specified user.                   | `!slayer [player] [type]`      | `!slayer DeathStreeks`     | `DeathStreeks's Slayer -  Zombie: Level: 9 Experience: 3,165,000 Spider: Level: 9 Experience: 1,000,625 Wolf: Level: 9 Experience: 1,002,000 Enderman: Level: 9 Experience: 1,715,475 Blaze: Level: 9 Experience: 1,035,000` |
| specialmayor | Years until the next special mayor.         | `!specialmayor`                | `!specialmayor`            | `Year 528 is a special election! Scorpius is running.`                                                                                                                                                                       |
| trophyfrog   | Trophy Frogs of specified user.             | `!trophyfrog [player]`         | `!frogs Refraction`        | `Refraction's Trophy Frogs: 12/12 Bronze \| 12/12 Silver \| 12/12 Gold \| 12/12 Diamond \| Total catches: 5,273`                                                                                                             |
| UHC          | UHC Stats of specified user.                | `!UHC [player]`                | `!UHC DuckySoSkilled`      | `[6✫] Refraction KDR: 2.54 WLR: 69 Heads: 578`                                                                                                                                                                               |
| visitor      | Garden visitors of specified user.          | `!visitor [player]`            | `!visitor DuckySoSkilled`  | `DuckySoSkilled's Visitors: 915 served \| Unique: 133/148 (U 60/60, R 46/49, L 27/34, M 0/3, S 0/2)`                                                                                                                         |
| woolwars     | WoolWars stats of specified user.           | `!woolwars [player]`           | `!woolwars DuckySoSkilled` | `[2✫] DuckySoSkilled » W: 5 WLR: 0.5 KDR: 1.19 BB: 37 WP: 45`                                                                                                                                                                |

SkyBlock commands use the selected profile by default. Add a profile name as the last argument to use another one, for example `!skills DuckySoSkilled pear`.

### Soopy V2 Commands

Bot also supports Soopy V2 commands, prefix is same as mod's prefix.

> ![image](https://github.com/DuckySoLucky/hypixel-discord-chat-bridge/assets/75372052/7de05d26-6b2d-4c42-b5d1-1ef0da7edafa)

#### Web

The web section contains configuration options for the web server, including the enabled, port, token, and WebSocket functionality.

The enabled option determines whether the web server is enabled. By default, this is set to false.

The port option is the port the web server will listen on. By default, this is set to 1439.

The token option is the token required to access the web server.

The web server also supports WebSocket connections for third-party applications to listen to chat messages. This is achieved by connecting to the `/chat` endpoint. Through this endpoint, clients can receive real-time updates on messages sent in the chat.

Additionally, there's an `/uptime` endpoint available to check the server's uptime. This endpoint can be accessed to verify if the WebSocket server is running and to retrieve information about its uptime.

An example of how to connect to the WebSocket server using JavaScript:

```javascript
// Import WebSocket module
const WebSocket = require("ws");

// Create a new WebSocket connection
const ws = new WebSocket("ws://localhost:1439/message");

// Event listener for when the connection is established
ws.on("open", () => {
  console.log("Connected");
});

// Event listener for when the connection is closed
ws.on("close", () => {
  console.log("Disconnected");
});

// Event listener for incoming messages
ws.on("message", (data) => {
  console.log(`Received: ${data}`);
});

// Send a message to the server
new Promise((resolve) => {
  if (ws.readyState === ws.OPEN) {
    resolve();
  }
}).then(() => {
  // Define the message to be sent
  const send = {
    type: "message",
    data: "/gc Example message",
    token: "WEBSOCKET_TOKEN",
  };

  // Send the message
  ws.send(JSON.stringify(send));
});
```

### Chat Triggers Module

If you think that message format is boring, you can check out my repository for ChatTriggers module which changes the way messages from Bot look like. [Click Here](https://github.com/DuckySoLucky/Hypixel-Guild-Chat-Format)

> [!IMPORTANT]  
> This CTJS module has been deprecated and is no longer maintained.

### To-Do List

- [x] Nothing.

## Credits

- [jacobs.strassburger.dev](https://github.com/KartoffelChipss/jacob-contests)
- [Hypixel API Reborn](https://github.com/Hypixel-API-Reborn/hypixel-api-reborn)
- [SkyHelper API](https://github.com/Altpapier/SkyHelperAPI)
- [PlayerDB API](https://playerdb.co/)
- [Hypixel API](http://api.hypixel.net/)
- [Altpapier](https://github.com/altpapier/hypixel-discord-guild-bridge/)
- [SkyCrypt](https://github.com/SkyCryptWebsite/SkyCrypt)
- [Senither](https://github.com/Senither)
- [Pixelicc](https://github.com/Pixelicc)
- [DawJaw](https://dawjaw.net/jacobs)
- [Soopy](https://soopy.dev/)

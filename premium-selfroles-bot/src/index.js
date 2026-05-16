/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║           PREMIUM SELF-ROLES BOT                                 ║
 * ║                                                                  ║
 * ║  A professional Discord bot for self-role management with        ║
 * ║  modern design, interactive components, and advanced features.   ║
 * ║                                                                  ║
 * ║  Features:                                                       ║
 * ║  • Interactive buttons & dropdown menus for self-roles          ║
 * ║  • Auto-role on join                                             ║
 * ║  • Temporary roles with auto-expiration                          ║
 * ║  • Anti-spam cooldown system                                     ║
 * ║  • Multi-language support (6 languages)                          ║
 * ║  • Beautiful embeds with modern design                           ║
 * ║  • Role categories & organization                                ║
 * ║  • Advanced permission checks                                    ║
 * ║  • Comprehensive logging                                         ║
 * ║                                                                  ║
 * ║  Setup Instructions:                                             ║
 * ║  1. Copy .env.example to .env and fill in your bot token        ║
 * ║  2. Configure your roles in config/settings.js                   ║
 * ║  3. Run `npm install` to install dependencies                    ║
 * ║  4. Run `node src/deploy-commands.js` to register slash commands ║
 * ║  5. Run `npm start` to start the bot                             ║
 * ║                                                                  ║
 * ║  Requirements:                                                   ║
 * ║  • Node.js 18+                                                   ║
 * ║  • Discord.js v14+                                               ║
 * ║                                                                  ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const settings = require('../config/settings');
const CommandHandler = require('./handlers/commandHandler');
const EventHandler = require('./handlers/eventHandler');
const { log } = require('./utils/colors');

// ─── Validate Configuration ───
if (!settings.token) {
    console.error('❌ DISCORD_TOKEN is required! Please check your .env file.');
    process.exit(1);
}

if (!settings.clientId) {
    console.error('❌ CLIENT_ID is required! Please check your .env file.');
    process.exit(1);
}

// ─── Create Discord Client ───
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions
    ],
    partials: [
        Partials.Channel,
        Partials.Message,
        Partials.Reaction,
        Partials.GuildMember,
        Partials.User
    ],
    presence: {
        status: 'online',
        activities: [{
            name: settings.bot.status,
            type: settings.bot.activityType
        }]
    }
});

// ─── Initialize Collections ───
client.commands = new Collection();
client.cooldowns = new Collection();

// ─── Initialize Handlers ───
const commandHandler = new CommandHandler(client);
const eventHandler = new EventHandler(client);

// ─── Startup Sequence ───
async function startup() {
    try {
        log('info', 'Starting Premium Self-Roles Bot...');

        // Load commands
        await commandHandler.loadCommands();

        // Load events
        await eventHandler.loadEvents();

        // Login to Discord
        await client.login(settings.token);

    } catch (error) {
        log('error', 'Failed to start bot:', error.message);
        process.exit(1);
    }
}

// ─── Graceful Shutdown ───
process.on('SIGINT', async () => {
    log('warning', 'Received SIGINT, shutting down gracefully...');

    const cooldownManager = require('./utils/cooldown');
    cooldownManager.destroy();

    await client.destroy();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    log('warning', 'Received SIGTERM, shutting down gracefully...');

    const cooldownManager = require('./utils/cooldown');
    cooldownManager.destroy();

    await client.destroy();
    process.exit(0);
});

// ─── Uncaught Error Handling ───
process.on('uncaughtException', (error) => {
    log('error', 'Uncaught Exception:', error.message);
    console.error(error.stack);
});

process.on('unhandledRejection', (reason, promise) => {
    log('error', 'Unhandled Rejection:', reason);
});

// ─── Start Bot ───
startup();
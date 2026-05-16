/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║           DEPLOY SLASH COMMANDS                                  ║
 * ║                                                                  ║
 * ║  Run this script to register slash commands with Discord:        ║
 * ║  node src/deploy-commands.js                                     ║
 * ║                                                                  ║
 * ║  Use GUILD_ID in .env for instant updates (development)          ║
 * ║  Remove GUILD_ID for global deployment (production)              ║
 * ║                                                                  ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const settings = require('../config/settings');
const { log } = require('./utils/colors');

async function deployCommands() {
    // Validate token
    if (!settings.token) {
        console.error('❌ DISCORD_TOKEN is required!');
        process.exit(1);
    }

    if (!settings.clientId) {
        console.error('❌ CLIENT_ID is required!');
        process.exit(1);
    }

    const commands = [];
    const commandsPath = path.join(__dirname, 'commands');

    // Check if commands directory exists
    if (!fs.existsSync(commandsPath)) {
        console.error('❌ Commands directory not found!');
        process.exit(1);
    }

    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    log('info', `Loading ${commandFiles.length} commands for deployment...`);

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);

        if ('data' in command && 'execute' in command) {
            commands.push(command.data.toJSON());
            log('success', `Prepared: ${command.data.name}`);
        } else {
            log('warning', `Skipped: ${file} (missing data or execute)`);
        }
    }

    const rest = new REST({ version: '10' }).setToken(settings.token);

    try {
        log('info', 'Deploying slash commands...');

        if (settings.guildId) {
            // Guild-specific deployment (instant, for development)
            log('info', `Deploying to guild: ${settings.guildId}`);

            const data = await rest.put(
                Routes.applicationGuildCommands(settings.clientId, settings.guildId),
                { body: commands }
            );

            log('success', `Successfully deployed ${data.length} commands to guild ${settings.guildId}`);
            log('info', 'Commands will be available immediately in this guild.');
        } else {
            // Global deployment (takes up to 1 hour to propagate)
            log('info', 'Deploying globally...');

            const data = await rest.put(
                Routes.applicationCommands(settings.clientId),
                { body: commands }
            );

            log('success', `Successfully deployed ${data.length} global commands`);
            log('warning', 'Global commands may take up to 1 hour to appear in all servers.');
        }

    } catch (error) {
        log('error', 'Failed to deploy commands:', error.message);
        console.error(error);
        process.exit(1);
    }
}

deployCommands();
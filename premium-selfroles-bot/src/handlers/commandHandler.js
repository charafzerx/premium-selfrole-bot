/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              COMMAND HANDLER                                     ║
 * ║         Loads and manages slash commands                         ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { Collection } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { log } = require('../utils/colors');

class CommandHandler {
    constructor(client) {
        this.client = client;
        this.commands = new Collection();
        this.cooldowns = new Collection();
    }

    /**
     * Load all commands from the commands directory
     */
    async loadCommands() {
        const commandsPath = path.join(__dirname, '../commands');

        // Check if directory exists
        if (!fs.existsSync(commandsPath)) {
            log('warning', 'Commands directory not found, creating...');
            fs.mkdirSync(commandsPath, { recursive: true });
            return;
        }

        const commandFiles = fs.readdirSync(commandsPath)
            .filter(file => file.endsWith('.js'));

        log('info', `Loading ${commandFiles.length} commands...`);

        for (const file of commandFiles) {
            const filePath = path.join(commandsPath, file);
            delete require.cache[require.resolve(filePath)];

            try {
                const command = require(filePath);

                // Validate command structure
                if (!command.data || !command.execute) {
                    log('warning', `Command ${file} is missing required properties`);
                    continue;
                }

                this.commands.set(command.data.name, command);
                log('success', `Loaded command: ${command.data.name}`);
            } catch (error) {
                log('error', `Failed to load command ${file}:`, error.message);
            }
        }

        this.client.commands = this.commands;
        log('success', `Successfully loaded ${this.commands.size} commands`);
    }

    /**
     * Register slash commands with Discord
     */
    async registerCommands() {
        const { REST, Routes } = require('discord.js');
        const settings = require('../../config/settings');

        const rest = new REST({ version: '10' }).setToken(settings.token);

        const commandsData = this.commands.map(cmd => cmd.data.toJSON());

        try {
            log('info', 'Registering slash commands...');

            if (settings.guildId) {
                // Register to specific guild (faster for development)
                await rest.put(
                    Routes.applicationGuildCommands(settings.clientId, settings.guildId),
                    { body: commandsData }
                );
                log('success', `Registered ${commandsData.length} commands to guild ${settings.guildId}`);
            } else {
                // Register globally (takes up to 1 hour to propagate)
                await rest.put(
                    Routes.applicationCommands(settings.clientId),
                    { body: commandsData }
                );
                log('success', `Registered ${commandsData.length} global commands`);
            }
        } catch (error) {
            log('error', 'Failed to register commands:', error.message);
        }
    }

    /**
     * Handle command execution
     * @param {Interaction} interaction - Discord interaction
     */
    async handleCommand(interaction) {
        const command = this.commands.get(interaction.commandName);

        if (!command) {
            log('warning', `No command found for ${interaction.commandName}`);
            return;
        }

        try {
            await command.execute(interaction, this.client);
        } catch (error) {
            log('error', `Error executing command ${interaction.commandName}:`, error.message);

            const reply = {
                content: '❌ An error occurred while executing this command.',
                ephemeral: true
            };

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(reply);
            } else {
                await interaction.reply(reply);
            }
        }
    }
}

module.exports = CommandHandler;
/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              INTERACTION CREATE EVENT                            ║
 * ║         Routes all interactions to handlers                      ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const InteractionHandler = require('../handlers/interactionHandler');
const logger = require('../utils/logger');
const { log } = require('../utils/colors');

module.exports = {
    name: 'interactionCreate',
    once: false,

    async execute(interaction, client) {
        const handler = new InteractionHandler(client);

        try {
            // ─── Slash Commands ───
            if (interaction.isChatInputCommand()) {
                logger.command(interaction);

                const command = client.commands.get(interaction.commandName);
                if (!command) {
                    log('warning', `No command found for ${interaction.commandName}`);
                    return;
                }

                await command.execute(interaction, client);
                return;
            }

            // ─── Button Interactions ───
            if (interaction.isButton()) {
                await handler.handleButton(interaction);
                return;
            }

            // ─── Select Menu Interactions ───
            if (interaction.isStringSelectMenu()) {
                await handler.handleSelectMenu(interaction);
                return;
            }

            // ─── Modal Submissions ───
            if (interaction.isModalSubmit()) {
                // Handle modal submissions if needed in future
                return;
            }

            // ─── Context Menu Commands ───
            if (interaction.isContextMenuCommand()) {
                logger.command(interaction, 'context');
                return;
            }

        } catch (error) {
            logger.interactionError(interaction, error);

            // Try to respond to the interaction
            try {
                const reply = {
                    content: '❌ An error occurred while processing your interaction.',
                    ephemeral: true
                };

                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp(reply);
                } else {
                    await interaction.reply(reply);
                }
            } catch {
                // Interaction might have expired
            }
        }
    }
};
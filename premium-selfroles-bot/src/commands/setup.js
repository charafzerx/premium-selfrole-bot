/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              /SETUP COMMAND                                      ║
 * ║         Creates the self-roles panel in a channel                ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const settings = require('../../config/settings');
const PermissionManager = require('../utils/permissions');
const { createRolePanel, createRoleButtons, successEmbed, errorEmbed, warningEmbed } = require('../utils/embeds');
const { log } = require('../utils/colors');
const logger = require('../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Create the self-roles panel in this channel')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption(option =>
            option
                .setName('channel')
                .setDescription('Channel to send the panel to (defaults to current channel)')
                .setRequired(false)
        )
        .addStringOption(option =>
            option
                .setName('title')
                .setDescription('Custom panel title')
                .setRequired(false)
        ),

    async execute(interaction, client) {
        // Check admin permissions
        if (!PermissionManager.isAdmin(interaction)) {
            return interaction.reply({
                embeds: [errorEmbed('Permission Denied', 'Only administrators can use this command.')],
                ephemeral: true
            });
        }

        await interaction.deferReply({ ephemeral: true });

        try {
            const targetChannel = interaction.options.getChannel('channel') || interaction.channel;
            const customTitle = interaction.options.getString('title');

            // Validate channel permissions
            const botPerms = PermissionManager.checkBotPermissions(interaction.guild);
            if (!botPerms.hasAll) {
                const missing = botPerms.missing.map(p => PermissionManager.getPermissionError(p)).join(', ');
                return interaction.editReply({
                    embeds: [errorEmbed('Missing Permissions', `I need the following permissions: ${missing}`)]
                });
            }

            // Validate roles configuration
            const validation = await PermissionManager.validateRoles(interaction.guild);

            if (validation.invalid.length > 0) {
                const invalidList = validation.invalid.map(r => `• ${r.label}: ${r.reason}`).join('\n');
                await interaction.editReply({
                    embeds: [warningEmbed(
                        'Invalid Roles Detected',
                        `Some roles couldn't be validated:\n\n${invalidList}\n\nThe panel will still be created, but these roles won't work.`
                    )]
                });
            }

            // Create the panel embed
            const panelEmbed = createRolePanel(interaction.guild);

            if (customTitle) {
                panelEmbed.setTitle(`✨ ${customTitle}`);
            }

            // Create category buttons
            const buttonRows = createRoleButtons();

            // Send the panel
            const panelMessage = await targetChannel.send({
                embeds: [panelEmbed],
                components: buttonRows
            });

            // Log the setup
            logger.command(interaction);
            log('success', `Self-roles panel created in #${targetChannel.name} by ${interaction.user.tag}`);

            // Success response
            const successResponse = successEmbed(
                'Setup Complete! 🎉',
                [
                    `The self-roles panel has been created in ${targetChannel.toString()}`,
                    '',
                    `**Panel Message:** [Jump to Message](${panelMessage.url})`,
                    `**Valid Roles:** ${validation.valid.length}`,
                    `**Invalid Roles:** ${validation.invalid.length}`,
                    '',
                    '✅ Members can now use the buttons and dropdowns to manage their roles!'
                ].join('\n')
            );

            await interaction.editReply({ embeds: [successResponse] });

        } catch (error) {
            logger.error('setup command', error);
            await interaction.editReply({
                embeds: [errorEmbed('Setup Failed', `An error occurred: ${error.message}`)]
            });
        }
    }
};
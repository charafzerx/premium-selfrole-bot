/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              /TEMPROLE COMMAND                                   ║
 * ║         Assign temporary roles to users                          ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const settings = require('../../config/settings');
const PermissionManager = require('../utils/permissions');
const db = require('../utils/database');
const { successEmbed, errorEmbed, infoEmbed } = require('../utils/embeds');
const { parseDuration, formatDuration } = require('../utils/helpers');
const { log } = require('../utils/colors');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('temprole')
        .setDescription('Assign a temporary role to a user')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('User to assign the temporary role to')
                .setRequired(true)
        )
        .addRoleOption(option =>
            option
                .setName('role')
                .setDescription('Role to assign temporarily')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('duration')
                .setDescription('Duration (e.g., 1h, 30m, 1d, 1w)')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for temporary role')
                .setRequired(false)
        ),

    async execute(interaction, client) {
        const targetUser = interaction.options.getUser('user');
        const role = interaction.options.getRole('role');
        const durationStr = interaction.options.getString('duration');
        const reason = interaction.options.getString('reason') || 'No reason provided';

        // Check permissions
        if (!PermissionManager.isAdmin(interaction)) {
            return interaction.reply({
                embeds: [errorEmbed('Permission Denied', 'Only administrators can use temporary roles.')],
                ephemeral: true
            });
        }

        // Parse duration
        const durationMs = parseDuration(durationStr);
        if (!durationMs) {
            return interaction.reply({
                embeds: [errorEmbed('Invalid Duration', 'Please provide a valid duration (e.g., 1h, 30m, 1d, 1w).')],
                ephemeral: true
            });
        }

        // Check max duration
        const maxDuration = parseDuration(settings.temporaryRoles.maxDuration);
        if (maxDuration && durationMs > maxDuration) {
            return interaction.reply({
                embeds: [errorEmbed('Duration Too Long', `Maximum allowed duration is **${formatDuration(maxDuration)}**.`)],
                ephemeral: true
            });
        }

        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        if (!member) {
            return interaction.reply({
                embeds: [errorEmbed('User Not Found', 'The specified user is not in this server.')],
                ephemeral: true
            });
        }

        // Check if bot can manage this role
        if (!PermissionManager.canManageRole(interaction.guild, role)) {
            return interaction.reply({
                embeds: [errorEmbed('Cannot Manage Role', 'I don\'t have permission to manage this role.')],
                ephemeral: true
            });
        }

        try {
            await member.roles.add(role.id);
            await db.addTemporaryRole(
                targetUser.id,
                role.id,
                interaction.guild.id,
                Date.now() + durationMs
            );

            log('success', `Temporary role ${role.name} assigned to ${targetUser.tag} for ${formatDuration(durationMs)}`);

            const embed = successEmbed(
                '✅ Temporary Role Assigned',
                [
                    `**User:** ${targetUser.toString()}`,
                    `**Role:** ${role.toString()}`,
                    `**Duration:** ${formatDuration(durationMs)}`,
                    `**Expires:** <t:${Math.floor((Date.now() + durationMs) / 1000)}:R>`,
                    `**Reason:** ${reason}`,
                    '',
                    '_The role will be automatically removed when the duration expires._'
                ].join('\n')
            );

            await interaction.reply({ embeds: [embed] });

            // Try to DM the user
            try {
                const dmEmbed = infoEmbed(
                    '⏱️ Temporary Role',
                    [
                        `You have been assigned a temporary role in **${interaction.guild.name}**:`,
                        '',
                        `**Role:** ${role.name}`,
                        `**Duration:** ${formatDuration(durationMs)}`,
                        `**Expires:** <t:${Math.floor((Date.now() + durationMs) / 1000)}:R>`,
                        `**Reason:** ${reason}`
                    ].join('\n')
                );
                await targetUser.send({ embeds: [dmEmbed] });
            } catch {
                // User has DMs disabled
            }

        } catch (error) {
            log('error', `Failed to assign temporary role: ${error.message}`);
            await interaction.reply({
                embeds: [errorEmbed('Error', `Failed to assign temporary role: ${error.message}`)],
                ephemeral: true
            });
        }
    }
};
/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              INTERACTION HANDLER                                 ║
 * ║         Handles buttons, select menus, and modals                ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const settings = require('../../config/settings');
const cooldownManager = require('../utils/cooldown');
const PermissionManager = require('../utils/permissions');
const db = require('../utils/database');
const { log } = require('../utils/colors');
const logger = require('../utils/logger');
const { 
    successEmbed, 
    errorEmbed, 
    warningEmbed, 
    createCategoryEmbed,
    createCategoryDropdown,
    cooldownEmbed,
    roleActionEmbed
} = require('../utils/embeds');
const { formatDuration, sleep } = require('../utils/helpers');

class InteractionHandler {
    constructor(client) {
        this.client = client;
    }

    /**
     * Handle button interactions
     * @param {ButtonInteraction} interaction - Discord button interaction
     */
    async handleButton(interaction) {
        const { customId, user, guild, member } = interaction;

        // Check cooldown
        if (settings.cooldown.enabled && !cooldownManager.hasBypass(member)) {
            const cooldown = cooldownManager.check(user.id, customId);
            if (cooldown.onCooldown) {
                logger.cooldown(user, customId, cooldown.remaining);
                return interaction.reply({
                    embeds: [cooldownEmbed(cooldown.remaining)],
                    ephemeral: true
                });
            }
        }

        // Handle category buttons
        if (customId.startsWith('category_')) {
            return this.handleCategoryButton(interaction);
        }

        // Handle role toggle buttons
        if (customId.startsWith('role_')) {
            return this.handleRoleButton(interaction);
        }

        // Handle remove all roles
        if (customId === 'remove_all_roles') {
            return this.handleRemoveAll(interaction);
        }

        // Handle temporary role buttons
        if (customId.startsWith('temp_')) {
            return this.handleTempRoleButton(interaction);
        }
    }

    /**
     * Handle select menu interactions
     * @param {SelectMenuInteraction} interaction - Discord select menu interaction
     */
    async handleSelectMenu(interaction) {
        const { customId, user, guild, member } = interaction;

        // Check cooldown
        if (settings.cooldown.enabled && !cooldownManager.hasBypass(member)) {
            const cooldown = cooldownManager.check(user.id, customId);
            if (cooldown.onCooldown) {
                logger.cooldown(user, customId, cooldown.remaining);
                return interaction.reply({
                    embeds: [cooldownEmbed(cooldown.remaining)],
                    ephemeral: true
                });
            }
        }

        // Handle category dropdowns
        if (customId.startsWith('dropdown_')) {
            return this.handleCategoryDropdown(interaction);
        }

        // Handle temporary role duration selector
        if (customId === 'temp_duration') {
            return this.handleTempDuration(interaction);
        }
    }

    /**
     * Handle category button click
     */
    async handleCategoryButton(interaction) {
        const categoryId = interaction.customId.replace('category_', '');
        const category = settings.categories.find(c => c.id === categoryId);

        if (!category) {
            return interaction.reply({
                embeds: [errorEmbed('Category Not Found', 'This category no longer exists.')],
                ephemeral: true
            });
        }

        // Create category embed and dropdown
        const embed = createCategoryEmbed(category, interaction.guild);
        const dropdown = createCategoryDropdown(category);

        await interaction.reply({
            embeds: [embed],
            components: [dropdown],
            ephemeral: true
        });
    }

    /**
     * Handle role toggle button
     */
    async handleRoleButton(interaction) {
        const roleId = interaction.customId.replace('role_', '');
        const { member, guild } = interaction;

        try {
            const role = await guild.roles.fetch(roleId);

            if (!role) {
                return interaction.reply({
                    embeds: [errorEmbed('Role Not Found', 'This role no longer exists.')],
                    ephemeral: true
                });
            }

            // Check permissions
            if (!PermissionManager.canManageRole(guild, role)) {
                return interaction.reply({
embeds: [errorEmbed('Cannot Manage Role', 'I don\'t have permission to manage this role.')],
                    ephemeral: true
                });
            }

            const hasRole = member.roles.cache.has(roleId);

            if (hasRole) {
                await member.roles.remove(roleId);
                logger.roleAction('remove', role, interaction.user, 'button');

                await interaction.reply({
                    embeds: [roleActionEmbed('removed', role, interaction.user)],
                    ephemeral: true
                });
            } else {
                await member.roles.add(roleId);
                logger.roleAction('add', role, interaction.user, 'button');
                await db.incrementRoleStat(roleId, guild.id);

                await interaction.reply({
                    embeds: [roleActionEmbed('added', role, interaction.user)],
                    ephemeral: true
                });
            }
        } catch (error) {
            logger.interactionError(interaction, error);
            await interaction.reply({
                embeds: [errorEmbed('Error', 'An error occurred while managing this role.')],
                ephemeral: true
            });
        }
    }

    /**
     * Handle category dropdown selection
     */
    async handleCategoryDropdown(interaction) {
        const categoryId = interaction.customId.replace('dropdown_', '');
        const category = settings.categories.find(c => c.id === categoryId);
        const { member, guild } = interaction;

        if (!category) {
            return interaction.reply({
                embeds: [errorEmbed('Category Not Found', 'This category no longer exists.')],
                ephemeral: true
            });
        }

        const selectedValues = interaction.values;
        const categoryRoleIds = category.roles.map(r => r.id);
        const addedRoles = [];
        const removedRoles = [];
        const errors = [];

        // Process selections
        for (const roleId of categoryRoleIds) {
            const role = await guild.roles.fetch(roleId).catch(() => null);
            if (!role) continue;

            const isSelected = selectedValues.includes(roleId);
            const hasRole = member.roles.cache.has(roleId);

            try {
                if (isSelected && !hasRole) {
                    if (PermissionManager.canManageRole(guild, role)) {
                        await member.roles.add(roleId);
                        addedRoles.push(role);
                        await db.incrementRoleStat(roleId, guild.id);
                    }
                } else if (!isSelected && hasRole) {
                    if (PermissionManager.canManageRole(guild, role)) {
                        await member.roles.remove(roleId);
                        removedRoles.push(role);
                    }
                }
            } catch (error) {
                errors.push(role.name);
            }
        }

        // Build response
        const embed = successEmbed('Roles Updated', 'Your roles have been updated!');

        if (addedRoles.length > 0) {
            embed.addFields({
                name: '✅ Added',
                value: addedRoles.map(r => r.toString()).join('\n'),
                inline: true
            });
        }

        if (removedRoles.length > 0) {
            embed.addFields({
                name: '🗑️ Removed',
                value: removedRoles.map(r => r.toString()).join('\n'),
                inline: true
            });
        }

        if (errors.length > 0) {
            embed.addFields({
                name: '⚠️ Errors',
                value: errors.join(', '),
                inline: false
            });
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    /**
     * Handle remove all self-roles
     */
    async handleRemoveAll(interaction) {
        const { member, guild } = interaction;
        const allRoleIds = settings.categories.flatMap(c => c.roles.map(r => r.id));
        const removedRoles = [];
        const errors = [];

        for (const roleId of allRoleIds) {
            if (member.roles.cache.has(roleId)) {
                const role = await guild.roles.fetch(roleId).catch(() => null);
                if (role && PermissionManager.canManageRole(guild, role)) {
                    try {
                        await member.roles.remove(roleId);
                        removedRoles.push(role);
                    } catch {
                        errors.push(role.name);
                    }
                }
            }
        }

        const embed = successEmbed('All Roles Removed', 'All your self-assigned roles have been cleared.');

        if (removedRoles.length > 0) {
            embed.addFields({
                name: '🗑️ Removed Roles',
                value: removedRoles.map(r => r.toString()).join('\n') || 'None'
            });
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    /**
     * Handle temporary role button
     */
    async handleTempRoleButton(interaction) {
        // Show duration selector
        const { createDurationSelector } = require('../utils/embeds');
        const row = createDurationSelector();

        // Store pending temp role in a temporary map (would use better storage in production)
        interaction.client.pendingTempRoles = interaction.client.pendingTempRoles || new Map();
        interaction.client.pendingTempRoles.set(interaction.user.id, {
            roleId: interaction.customId.replace('temp_', ''),
            guildId: interaction.guild.id
        });

        await interaction.reply({
            embeds: [infoEmbed('Select Duration', 'How long should this role last?')],
            components: [row],
            ephemeral: true
        });
    }

    /**
     * Handle temporary role duration selection
     */
    async handleTempDuration(interaction) {
        const duration = interaction.values[0];
        const pending = interaction.client.pendingTempRoles?.get(interaction.user.id);

        if (!pending) {
            return interaction.reply({
                embeds: [errorEmbed('Session Expired', 'Please try again.')],
                ephemeral: true
            });
        }

        const { parseDuration } = require('../utils/helpers');
        const durationMs = parseDuration(duration);

        if (!durationMs) {
            return interaction.reply({
                embeds: [errorEmbed('Invalid Duration', 'Please select a valid duration.')],
                ephemeral: true
            });
        }

        const role = await interaction.guild.roles.fetch(pending.roleId).catch(() => null);
        if (!role) {
            return interaction.reply({
                embeds: [errorEmbed('Role Not Found', 'This role no longer exists.')],
                ephemeral: true
            });
        }

        try {
            await interaction.member.roles.add(pending.roleId);
            await db.addTemporaryRole(
                interaction.user.id,
                pending.roleId,
                interaction.guild.id,
                Date.now() + durationMs
            );

            await interaction.reply({
                embeds: [successEmbed(
                    'Temporary Role Added',
                    `You have **${role.name}** for **${formatDuration(durationMs)}**.`
                )],
                ephemeral: true
            });

            // Clean up pending
            interaction.client.pendingTempRoles.delete(interaction.user.id);
        } catch (error) {
            await interaction.reply({
                embeds: [errorEmbed('Error', 'Failed to add temporary role.')],
                ephemeral: true
            });
        }
    }
}

module.exports = InteractionHandler;
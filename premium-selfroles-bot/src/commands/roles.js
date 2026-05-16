/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              /ROLES COMMAND                                      ║
 * ║         Manage your self-roles directly                          ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');
const settings = require('../../config/settings');
const { successEmbed, errorEmbed, infoEmbed, warningEmbed, createEmbed } = require('../utils/embeds');
const { log } = require('../utils/colors');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('roles')
        .setDescription('Manage your self-assigned roles')
        .addSubcommand(subcommand =>
            subcommand
                .setName('list')
                .setDescription('List all available self-roles')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('mine')
                .setDescription('Show your current self-roles')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('Add a self-role')
                .addRoleOption(option =>
                    option
                        .setName('role')
                        .setDescription('Role to add')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('Remove a self-role')
                .addRoleOption(option =>
                    option
                        .setName('role')
                        .setDescription('Role to remove')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('clear')
                .setDescription('Remove all your self-roles')
        ),

    async execute(interaction, client) {
        const subcommand = interaction.options.getSubcommand();
        const { member, guild } = interaction;

        switch (subcommand) {
            case 'list':
                return this.handleList(interaction);
            case 'mine':
                return this.handleMine(interaction);
            case 'add':
                return this.handleAdd(interaction);
            case 'remove':
                return this.handleRemove(interaction);
            case 'clear':
                return this.handleClear(interaction);
            default:
                return interaction.reply({
                    embeds: [errorEmbed('Unknown Subcommand', 'Please use a valid subcommand.')],
                    ephemeral: true
                });
        }
    },

    async handleList(interaction) {
        const embed = createEmbed({
            title: '📋 Available Self-Roles',
            description: 'Here are all the self-assignable roles in this server:',
            color: settings.bot.color.info
        });

        for (const category of settings.categories) {
            const rolesList = [];

            for (const roleConfig of category.roles) {
                const role = await interaction.guild.roles.fetch(roleConfig.id).catch(() => null);
                if (role) {
                    const hasRole = interaction.member.roles.cache.has(roleConfig.id);
                    const status = hasRole ? '✅' : '⬜';
                    rolesList.push(`${status} ${roleConfig.emoji} **${role.name}** — ${roleConfig.description}`);
                }
            }

            if (rolesList.length > 0) {
                embed.addFields({
                    name: `${category.name}`,
                    value: rolesList.join('\n'),
                    inline: false
                });
            }
        }

        embed.addFields({
            name: '💡 How to get roles:',
            value: '> Use the buttons in the self-roles panel or use `/roles add <role>`',
            inline: false
        });

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },

    async handleMine(interaction) {
        const allRoleIds = settings.categories.flatMap(c => c.roles.map(r => r.id));
        const myRoles = [];

        for (const roleId of allRoleIds) {
            if (interaction.member.roles.cache.has(roleId)) {
                const role = await interaction.guild.roles.fetch(roleId).catch(() => null);
                if (role) myRoles.push(role);
            }
        }

        if (myRoles.length === 0) {
            return interaction.reply({
                embeds: [infoEmbed('No Self-Roles', 'You don\'t have any self-assigned roles yet. Use `/roles list` to see available roles.')],
                ephemeral: true
            });
        }

        const embed = createEmbed({
            title: '🎭 Your Self-Roles',
            description: `You have **${myRoles.length}** self-assigned role${myRoles.length !== 1 ? 's' : ''}:`,
            color: settings.bot.color.success
        });

        // Group by category
        for (const category of settings.categories) {
            const categoryRoles = myRoles.filter(r => 
                category.roles.some(cr => cr.id === r.id)
            );

            if (categoryRoles.length > 0) {
                embed.addFields({
                    name: `${category.name}`,
                    value: categoryRoles.map(r => `• ${r.toString()}`).join('\n'),
                    inline: true
                });
            }
        }

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },

    async handleAdd(interaction) {
        const role = interaction.options.getRole('role');
        const { member, guild } = interaction;

        // Check if role is in config
        const isSelfRole = settings.categories.some(c => 
            c.roles.some(r => r.id === role.id)
        );

        if (!isSelfRole) {
            return interaction.reply({
                embeds: [errorEmbed('Not a Self-Role', 'This role is not available for self-assignment.')],
                ephemeral: true
            });
        }

        if (member.roles.cache.has(role.id)) {
            return interaction.reply({
                embeds: [warningEmbed('Already Have Role', `You already have the **${role.name}** role.`)],
                ephemeral: true
            });
        }

        try {
            await member.roles.add(role.id);
            log('success', `${interaction.user.tag} added role ${role.name} via /roles add`);

            await interaction.reply({
                embeds: [successEmbed('Role Added! 🎉', `You now have the **${role.name}** role!`)],
                ephemeral: true
            });
        } catch (error) {
            await interaction.reply({
                embeds: [errorEmbed('Error', `Failed to add role: ${error.message}`)],
                ephemeral: true
            });
        }
    },

    async handleRemove(interaction) {
        const role = interaction.options.getRole('role');
        const { member } = interaction;

        // Check if role is in config
        const isSelfRole = settings.categories.some(c => 
            c.roles.some(r => r.id === role.id)
        );

        if (!isSelfRole) {
            return interaction.reply({
                embeds: [errorEmbed('Not a Self-Role', 'This role is not a self-assigned role.')],
                ephemeral: true
            });
        }

        if (!member.roles.cache.has(role.id)) {
            return interaction.reply({
                embeds: [warningEmbed('Don\'t Have Role', `You don't have the **${role.name}** role.`)],
                ephemeral: true
            });
        }

        try {
            await member.roles.remove(role.id);
            log('success', `${interaction.user.tag} removed role ${role.name} via /roles remove`);

            await interaction.reply({
                embeds: [successEmbed('Role Removed', `The **${role.name}** role has been removed.`)],
                ephemeral: true
            });
        } catch (error) {
            await interaction.reply({
                embeds: [errorEmbed('Error', `Failed to remove role: ${error.message}`)],
                ephemeral: true
            });
        }
    },

    async handleClear(interaction) {
        const allRoleIds = settings.categories.flatMap(c => c.roles.map(r => r.id));
        const removedRoles = [];

        for (const roleId of allRoleIds) {
            if (interaction.member.roles.cache.has(roleId)) {
                const role = await interaction.guild.roles.fetch(roleId).catch(() => null);
                if (role) {
                    try {
                        await interaction.member.roles.remove(roleId);
                        removedRoles.push(role.name);
                    } catch {
                        // Skip roles we can't remove
                    }
                }
            }
        }

        if (removedRoles.length === 0) {
            return interaction.reply({
                embeds: [infoEmbed('No Roles to Remove', 'You don\'t have any self-assigned roles.')],
                ephemeral: true
            });
        }

        await interaction.reply({
            embeds: [successEmbed(
                'All Roles Cleared',
                `Removed **${removedRoles.length}** role${removedRoles.length !== 1 ? 's' : ''}:\n${removedRoles.map(r => `• ${r}`).join('\n')}`
            )],
            ephemeral: true
        });
    }
};
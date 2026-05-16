/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              /CONFIG COMMAND                                     ║
 * ║         Configure bot settings for your server                   ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const settings = require('../../config/settings');
const PermissionManager = require('../utils/permissions');
const db = require('../utils/database');
const { successEmbed, errorEmbed, infoEmbed, createEmbed } = require('../utils/embeds');
const { log } = require('../utils/colors');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('config')
        .setDescription('Configure bot settings for this server')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('View current configuration')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('logchannel')
                .setDescription('Set the log channel')
                .addChannelOption(option =>
                    option
                        .setName('channel')
                        .setDescription('Channel for bot logs')
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('welcome')
                .setDescription('Toggle welcome messages')
                .addBooleanOption(option =>
                    option
                        .setName('enabled')
                        .setDescription('Enable or disable welcome messages')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('autorole')
                .setDescription('Configure auto-role on join')
                .addBooleanOption(option =>
                    option
                        .setName('enabled')
                        .setDescription('Enable or disable auto-role')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('cooldown')
                .setDescription('Set interaction cooldown (in seconds)')
                .addIntegerOption(option =>
                    option
                        .setName('seconds')
                        .setDescription('Cooldown duration in seconds (1-60)')
                        .setMinValue(1)
                        .setMaxValue(60)
                        .setRequired(true)
                )
        ),

    async execute(interaction, client) {
        if (!PermissionManager.isAdmin(interaction)) {
            return interaction.reply({
                embeds: [errorEmbed('Permission Denied', 'Only administrators can configure the bot.')],
                ephemeral: true
            });
        }

        const subcommand = interaction.options.getSubcommand();
        const guildId = interaction.guild.id;

        switch (subcommand) {
            case 'view':
                return this.handleView(interaction, guildId);
            case 'logchannel':
                return this.handleLogChannel(interaction, guildId);
            case 'welcome':
                return this.handleWelcome(interaction, guildId);
            case 'autorole':
                return this.handleAutoRole(interaction, guildId);
            case 'cooldown':
                return this.handleCooldown(interaction, guildId);
        }
    },

    async handleView(interaction, guildId) {
        const logChannel = await db.getGuildSetting(guildId, 'logChannel');
        const welcomeEnabled = await db.getGuildSetting(guildId, 'welcomeEnabled', true);
        const autoRoleEnabled = await db.getGuildSetting(guildId, 'autoRoleEnabled', settings.autoRole.enabled);
        const cooldownDuration = await db.getGuildSetting(guildId, 'cooldownDuration', settings.cooldown.duration);

        const embed = createEmbed({
            title: '⚙️ Server Configuration',
            description: `Current settings for **${interaction.guild.name}**:`,
            color: settings.bot.color.info
        });

        embed.addFields(
            {
                name: '📝 Log Channel',
                value: logChannel ? `<#${logChannel}>` : 'Not set',
                inline: true
            },
            {
                name: '👋 Welcome Messages',
                value: welcomeEnabled ? '✅ Enabled' : '❌ Disabled',
                inline: true
            },
            {
                name: '🎭 Auto-Role',
                value: autoRoleEnabled ? '✅ Enabled' : '❌ Disabled',
                inline: true
            },
            {
                name: '⏱️ Cooldown',
                value: `${cooldownDuration / 1000}s`,
                inline: true
            },
            {
                name: '🎨 Categories',
                value: `${settings.categories.length}`,
                inline: true
            },
            {
                name: '🎭 Total Roles',
                value: `${settings.categories.reduce((a, c) => a + c.roles.length, 0)}`,
                inline: true
            }
        );

        await interaction.reply({ embeds: [embed], ephemeral: true });
    },

    async handleLogChannel(interaction, guildId) {
        const channel = interaction.options.getChannel('channel');
        await db.setGuildSetting(guildId, 'logChannel', channel.id);

        log('success', `Log channel set to #${channel.name} in ${interaction.guild.name}`);

        await interaction.reply({
            embeds: [successEmbed('Log Channel Set', `Bot logs will now be sent to ${channel.toString()}.`)],
            ephemeral: true
        });
    },

    async handleWelcome(interaction, guildId) {
        const enabled = interaction.options.getBoolean('enabled');
        await db.setGuildSetting(guildId, 'welcomeEnabled', enabled);

        await interaction.reply({
            embeds: [successEmbed(
                'Welcome Messages Updated',
                `Welcome messages are now **${enabled ? 'enabled' : 'disabled'}**.`
            )],
            ephemeral: true
        });
    },

    async handleAutoRole(interaction, guildId) {
        const enabled = interaction.options.getBoolean('enabled');
        await db.setGuildSetting(guildId, 'autoRoleEnabled', enabled);

        await interaction.reply({
            embeds: [successEmbed(
                'Auto-Role Updated',
                `Auto-role on join is now **${enabled ? 'enabled' : 'disabled'}**.`
            )],
            ephemeral: true
        });
    },

    async handleCooldown(interaction, guildId) {
        const seconds = interaction.options.getInteger('seconds');
        const duration = seconds * 1000;
        await db.setGuildSetting(guildId, 'cooldownDuration', duration);

        await interaction.reply({
            embeds: [successEmbed(
                'Cooldown Updated',
                `Interaction cooldown is now set to **${seconds} seconds**.`
            )],
            ephemeral: true
        });
    }
};
/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              /HELP COMMAND                                       ║
 * ║         Display help information                                 ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const settings = require('../../config/settings');
const { createEmbed, infoEmbed } = require('../utils/embeds');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Display help information about the bot'),

    async execute(interaction, client) {
        const embed = createEmbed({
            title: '📖 Help & Information',
            description: [
                `Welcome to **${settings.bot.name}** — the most advanced self-roles system for Discord!`,
                '',
                '### 🚀 Getting Started',
                '> 1. Use `/setup` to create a self-roles panel in a channel',
                '> 2. Members can click buttons or use dropdowns to get roles',
                '> 3. Use `/roles` to manage roles via commands',
                '',
                '### 📋 Available Commands',
            ].join('\n'),
            color: settings.bot.color.primary,
            thumbnail: client.user.displayAvatarURL({ dynamic: true })
        });

        // Admin Commands
        embed.addFields({
            name: '👑 Admin Commands',
            value: [
                '`/setup` — Create the self-roles panel',
                '`/setup [channel]` — Create panel in specific channel',
                '`/temprole @user @role <duration>` — Assign temporary roles',
                '`/config` — Configure bot settings',
                '`/stats` — View bot statistics'
            ].join('\n'),
            inline: false
        });

        // User Commands
        embed.addFields({
            name: '👤 User Commands',
            value: [
                '`/roles list` — List all available roles',
                '`/roles mine` — Show your current roles',
                '`/roles add <role>` — Add a role',
                '`/roles remove <role>` — Remove a role',
                '`/roles clear` — Remove all self-roles',
                '`/language` — Change your language'
            ].join('\n'),
            inline: false
        });

        // Features
        embed.addFields({
            name: '✨ Features',
            value: [
                '🎨 **Color Roles** — Express yourself with colors',
                '🔔 **Notification Roles** — Choose your notifications',
                '🎮 **Gaming Roles** — Show your favorite games',
                '💭 **Interest Roles** — Connect with like-minded people',
                '⏱️ **Temporary Roles** — Auto-expiring roles',
                '🌍 **Multi-Language** — 6 languages supported',
                '🛡️ **Anti-Spam** — Built-in cooldown system'
            ].join('\n'),
            inline: false
        });

        embed.setFooter({ 
            text: `${settings.bot.name} v1.0.0 • Use /stats for more info`,
            iconURL: client.user.displayAvatarURL({ dynamic: true })
        });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setLabel('Support Server')
                .setStyle(ButtonStyle.Link)
                .setEmoji('💬')
                .setURL('https://discord.gg/your-support-server'),
            new ButtonBuilder()
                .setLabel('Invite Bot')
                .setStyle(ButtonStyle.Link)
                .setEmoji('🤖')
                .setURL(`https://discord.com/api/oauth2/authorize?client_id=${client.user.id}&permissions=268435456&scope=bot%20applications.commands`)
        );

        await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
    }
};
/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              /STATS COMMAND                                      ║
 * ║         View bot and role statistics                             ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { SlashCommandBuilder, version: djsVersion } = require('discord.js');
const settings = require('../../config/settings');
const db = require('../utils/database');
const { createEmbed, successEmbed } = require('../utils/embeds');
const { formatNumber } = require('../utils/helpers');
const cooldownManager = require('../utils/cooldown');
const os = require('os');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('View bot statistics and information'),

    async execute(interaction, client) {
        const { guild } = interaction;

        // Get role stats
        const roleStats = await db.getRoleStats(guild.id);
        const totalAssignments = Object.values(roleStats).reduce((a, b) => a + b, 0);

        // Get top roles
        const sortedRoles = Object.entries(roleStats)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        const topRoles = [];
        for (const [roleId, count] of sortedRoles) {
            const role = await guild.roles.fetch(roleId).catch(() => null);
            if (role) {
                topRoles.push(`• ${role.toString()}: **${formatNumber(count)}** assignments`);
            }
        }

        // System stats
        const memoryUsage = process.memoryUsage();
        const uptime = Math.floor(process.uptime());
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor((uptime % 86400) / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);

        const embed = createEmbed({
            title: '📊 Bot Statistics',
            description: `**${client.user.username}** — Premium Self-Roles System`,
            color: settings.bot.color.premium,
            thumbnail: client.user.displayAvatarURL({ dynamic: true })
        });

        // Bot Info
        embed.addFields({
            name: '🤖 Bot Info',
            value: [
                `**Name:** ${client.user.tag}`,
                `**ID:** ${client.user.id}`,
                `**Uptime:** ${days}d ${hours}h ${minutes}m`,
                `**Ping:** ${client.ws.ping}ms`,
                `**Version:** 1.0.0`
            ].join('\n'),
            inline: true
        });

        // Server Stats
        embed.addFields({
            name: '📈 Server Stats',
            value: [
                `**Guilds:** ${formatNumber(client.guilds.cache.size)}`,
                `**Users:** ${formatNumber(client.users.cache.size)}`,
                `**Channels:** ${formatNumber(client.channels.cache.size)}`,
                `**Commands:** ${client.commands?.size || 0}`
            ].join('\n'),
            inline: true
        });

        // System Info
        embed.addFields({
            name: '💻 System',
            value: [
                `**Node.js:** ${process.version}`,
                `**Discord.js:** v${djsVersion}`,
                `**Platform:** ${os.platform()} ${os.arch()}`,
                `**Memory:** ${(memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`
            ].join('\n'),
            inline: true
        });

        // Role Stats
        if (topRoles.length > 0) {
            embed.addFields({
                name: '🎭 Top Self-Roles',
                value: topRoles.join('\n'),
                inline: false
            });
        }

        embed.addFields({
            name: '📊 Role Activity',
            value: [
                `**Total Assignments:** ${formatNumber(totalAssignments)}`,
                `**Categories:** ${settings.categories.length}`,
                `**Total Roles:** ${settings.categories.reduce((a, c) => a + c.roles.length, 0)}`
            ].join('\n'),
            inline: false
        });

        // Cooldown stats
        const cdStats = cooldownManager.getStats();
        embed.addFields({
            name: '⏱️ Cooldown System',
            value: [
                `**Active Users:** ${cdStats.users}`,
                `**Active Cooldowns:** ${cdStats.totalCooldowns}`,
                `**Duration:** ${settings.cooldown.duration / 1000}s`
            ].join('\n'),
            inline: true
        });

        embed.setFooter({ 
            text: `Requested by ${interaction.user.tag}`, 
            iconURL: interaction.user.displayAvatarURL({ dynamic: true }) 
        });
        embed.setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
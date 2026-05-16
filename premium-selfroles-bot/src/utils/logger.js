/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              ADVANCED LOGGER                                     ║
 * ║         Beautiful console logging with timestamps                ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { colors, log, banner } = require('./colors');
const settings = require('../../config/settings');

class Logger {
    constructor() {
        this.startTime = Date.now();
    }

    /**
     * Log bot startup
     * @param {Client} client - Discord client
     */
    async startup(client) {
        const ascii = await banner('PREMIUM ROLES');

        console.clear();
        console.log('');
        console.log(colors.primary(ascii));
        console.log('');
        console.log(colors.dim('═'.repeat(60)));
        console.log(colors.bold('  🚀 Bot Started Successfully!'));
        console.log(colors.dim('═'.repeat(60)));
        console.log('');

        log('system', `Bot Name: ${colors.bold(client.user.tag)}`);
        log('system', `Bot ID: ${colors.bold(client.user.id)}`);
        log('system', `Guilds: ${colors.bold(client.guilds.cache.size)}`);
        log('system', `Users: ${colors.bold(client.users.cache.size)}`);
        log('system', `Commands: ${colors.bold(client.commands?.size || 0)}`);
        log('system', `Node.js: ${colors.bold(process.version)}`);
        log('system', `Discord.js: ${colors.bold(require('discord.js').version)}`);
        console.log('');
        log('success', 'Bot is online and ready!');
        console.log(colors.dim('═'.repeat(60)));
        console.log('');
    }

    /**
     * Log command execution
     * @param {Interaction} interaction - Discord interaction
     * @param {string} type - Command type
     */
    command(interaction, type = 'slash') {
        const user = interaction.user;
        const guild = interaction.guild;
        const command = interaction.commandName || interaction.customId || 'unknown';

        log('command', 
            `${colors.bold(user.tag)} (${user.id}) used ${colors.bold(command)} ` +
            `in ${colors.bold(guild?.name || 'DM')} (${guild?.id || 'N/A'})`
        );
    }

    /**
     * Log role action
     * @param {string} action - add/remove
     * @param {Role} role - Discord role
     * @param {User} user - Discord user
     * @param {string} method - button/dropdown/command
     */
    roleAction(action, role, user, method = 'button') {
        const emoji = action === 'add' ? '✅' : '🗑️';
        const actionText = action === 'add' ? 'added' : 'removed';

        log('event', 
            `${emoji} ${colors.bold(user.tag)} ${actionText} role ${colors.bold(role.name)} ` +
            `via ${colors.bold(method)}`
        );
    }

    /**
     * Log error
     * @param {string} context - Error context
     * @param {Error} error - Error object
     */
    error(context, error) {
        log('error', `Error in ${colors.bold(context)}:`);
        console.log(colors.error('  └─'), colors.dim(error.stack || error.message));
    }

    /**
     * Log guild events
     * @param {string} event - Event type
     * @param {Guild} guild - Discord guild
     * @param {object} extra - Extra data
     */
    guild(event, guild, extra = {}) {
        const eventEmojis = {
            join: '📥',
            leave: '📤',
            available: '✅',
            unavailable: '⚠️'
        };

        log('event', 
            `${eventEmojis[event] || '•'} Guild ${event}: ${colors.bold(guild.name)} ` +
            `(${guild.id}) ${extra.memberCount ? `| ${extra.memberCount} members` : ''}`
        );
    }

    /**
     * Log member events
     * @param {string} event - Event type
     * @param {GuildMember} member - Guild member
     */
    member(event, member) {
        const eventEmojis = {
            join: '👋',
            leave: '👋',
            autoRole: '🎭'
        };

        log('event', 
            `${eventEmojis[event] || '•'} Member ${event}: ${colors.bold(member.user.tag)} ` +
            `in ${colors.bold(member.guild.name)}`
        );
    }

    /**
     * Log database operations
     * @param {string} operation - Operation type
     * @param {string} details - Operation details
     */
    database(operation, details) {
        log('database', `${colors.bold(operation)}: ${details}`);
    }

    /**
     * Log interaction errors
     * @param {Interaction} interaction - Discord interaction
     * @param {Error} error - Error object
     */
    interactionError(interaction, error) {
        const user = interaction.user;
        const command = interaction.commandName || interaction.customId;

        log('error', 
            `Interaction error for ${colors.bold(user.tag)} ` +
            `in command ${colors.bold(command)}:`
        );
        console.log(colors.error('  └─'), colors.dim(error.message));
    }

    /**
     * Log cooldown violations
     * @param {User} user - Discord user
     * @param {string} command - Command name
     * @param {number} remaining - Remaining cooldown
     */
    cooldown(user, command, remaining) {
        log('warning', 
            `Cooldown hit by ${colors.bold(user.tag)} on ${colors.bold(command)} ` +
            `(${remaining}ms remaining)`
        );
    }

    /**
     * Get uptime
     * @returns {string}
     */
    getUptime() {
        const uptime = Date.now() - this.startTime;
        const seconds = Math.floor(uptime / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days}d ${hours % 24}h ${minutes % 60}m`;
        if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    }

    /**
     * Log stats
     */
    stats(client) {
        console.log('');
        log('info', '═══ BOT STATISTICS ═══');
        log('info', `Uptime: ${colors.bold(this.getUptime())}`);
        log('info', `Guilds: ${colors.bold(client.guilds.cache.size)}`);
        log('info', `Users: ${colors.bold(client.users.cache.size)}`);
        log('info', `Channels: ${colors.bold(client.channels.cache.size)}`);
        log('info', `Memory: ${colors.bold((process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2) + ' MB')}`);
        console.log('');
    }
}

module.exports = new Logger();
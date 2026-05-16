/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              PREMIUM EMBED BUILDER                               ║
 * ║         Modern, aesthetic embeds with animations                 ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');
const settings = require('../../config/settings');

/**
 * Create a premium embed with modern styling
 * @param {object} options - Embed options
 * @returns {EmbedBuilder}
 */
function createEmbed(options = {}) {
    const embed = new EmbedBuilder();

    // ─── Colors ───
    const color = options.color || settings.bot.color.primary;
    embed.setColor(color);

    // ─── Content ───
    if (options.title) embed.setTitle(options.title);
    if (options.description) embed.setDescription(options.description);
    if (options.url) embed.setURL(options.url);

    // ─── Images ───
    if (options.thumbnail) embed.setThumbnail(options.thumbnail);
    if (options.image) embed.setImage(options.image);
    if (options.banner) embed.setImage(options.banner);

    // ─── Footer ───
    const footerText = options.footer || settings.bot.name;
    const footerIcon = options.footerIcon || null;
    embed.setFooter({ text: footerText, iconURL: footerIcon });

    // ─── Timestamp ───
    if (options.timestamp !== false) {
        embed.setTimestamp();
    }

    // ─── Author ───
    if (options.author) {
        embed.setAuthor({
            name: options.author.name,
            iconURL: options.author.icon,
            url: options.author.url
        });
    }

    // ─── Fields ───
    if (options.fields) {
        options.fields.forEach(field => {
            embed.addFields({
                name: field.name,
                value: field.value,
                inline: field.inline || false
            });
        });
    }

    return embed;
}

/**
 * Create the main self-roles panel embed
 * @param {Guild} guild - Discord guild
 * @returns {EmbedBuilder}
 */
function createRolePanel(guild) {
    const embed = createEmbed({
        title: `✨ ${settings.panel.title}`,
        description: [
            `## 🎯 Welcome to **${guild.name}**!`,
            '',
            `${settings.panel.description}`,
            '',
            '### 📋 How to use:',
            '> • Click the **buttons** below to toggle roles instantly',
            '> • Use the **dropdown menus** for category selection',
            '> • Your roles will be updated in real-time',
            '> • Use `/roles` to manage your roles anytime',
            '',
            '### 🎨 Available Categories:',
            ...settings.categories.map(cat => `> ${cat.name}`),
            '',
            '*Need help? Contact a staff member!*'
        ].join('\n'),
        color: settings.bot.color.premium,
        thumbnail: guild.iconURL({ dynamic: true, size: 512 }) || null,
        image: settings.panel.banner,
        footer: `${settings.panel.footer} • ${guild.memberCount} members`,
        timestamp: true
    });

    return embed;
}

/**
 * Create a category embed for dropdown menus
 * @param {object} category - Category config
 * @param {Guild} guild - Discord guild
 * @returns {EmbedBuilder}
 */
function createCategoryEmbed(category, guild) {
    return createEmbed({
        title: `${category.name}`,
        description: [
            `*${category.description}*`,
            '',
            '**Available Roles:**',
            ...category.roles.map(role => 
                `> ${role.emoji} **${role.label}** — ${role.description}`
            ),
            '',
            '_Select roles from the dropdown below_'
        ].join('\n'),
        color: getCategoryColor(category.style),
        thumbnail: guild.iconURL({ dynamic: true, size: 256 }),
        footer: `Category: ${category.id} • Use dropdown to select`
    });
}

/**
 * Get color based on button style
 * @param {string} style - Button style
 * @returns {number} Color hex
 */
function getCategoryColor(style) {
    const colorMap = {
        'PRIMARY': settings.bot.color.primary,
        'SECONDARY': settings.bot.color.secondary,
        'SUCCESS': settings.bot.color.success,
        'DANGER': settings.bot.color.error
    };
    return colorMap[style] || settings.bot.color.primary;
}

/**
 * Create success embed
 * @param {string} title - Embed title
 * @param {string} description - Embed description
 * @returns {EmbedBuilder}
 */
function successEmbed(title, description) {
    return createEmbed({
        title: `✅ ${title}`,
        description: description,
        color: settings.bot.color.success
    });
}

/**
 * Create error embed
 * @param {string} title - Embed title
 * @param {string} description - Embed description
 * @returns {EmbedBuilder}
 */
function errorEmbed(title, description) {
    return createEmbed({
        title: `❌ ${title}`,
        description: description,
        color: settings.bot.color.error
    });
}

/**
 * Create warning embed
 * @param {string} title - Embed title
 * @param {string} description - Embed description
 * @returns {EmbedBuilder}
 */
function warningEmbed(title, description) {
    return createEmbed({
        title: `⚠️ ${title}`,
        description: description,
        color: settings.bot.color.warning
    });
}

/**
 * Create info embed
 * @param {string} title - Embed title
 * @param {string} description - Embed description
 * @returns {EmbedBuilder}
 */
function infoEmbed(title, description) {
    return createEmbed({
        title: `ℹ️ ${title}`,
        description: description,
        color: settings.bot.color.info
    });
}

/**
 * Create premium embed
 * @param {string} title - Embed title
 * @param {string} description - Embed description
 * @returns {EmbedBuilder}
 */
function premiumEmbed(title, description) {
    return createEmbed({
        title: `⭐ ${title}`,
        description: description,
        color: settings.bot.color.premium
    });
}

/**
 * Create role action embed (added/removed)
 * @param {string} action - 'added' or 'removed'
 * @param {Role} role - Discord role
 * @param {User} user - Discord user
 * @returns {EmbedBuilder}
 */
function roleActionEmbed(action, role, user) {
    const isAdded = action === 'added';
    return createEmbed({
        title: isAdded ? '🎉 Role Added!' : '🗑️ Role Removed!',
        description: [
            `**${user.tag}** has ${action} the role **${role.name}**`,
            '',
            isAdded 
                ? '> Enjoy your new perks and permissions! 🎊'
                : '> You can re-add this role anytime using the panel.'
        ].join('\n'),
        color: isAdded ? settings.bot.color.success : settings.bot.color.warning,
        thumbnail: user.displayAvatarURL({ dynamic: true })
    });
}

/**
 * Create welcome embed for new members
 * @param {GuildMember} member - Guild member
 * @returns {EmbedBuilder}
 */
function welcomeEmbed(member) {
    const guild = member.guild;
    return createEmbed({
        title: `🎉 Welcome to ${guild.name}!`,
        description: [
            `## Hey ${member.user}! 👋`,
            '',
            'We\'re thrilled to have you join our community!',
            '',
            '### 🚀 Quick Start:',
            '> • Head to <#ROLES_CHANNEL_ID> to pick your roles',
            '> • Read the rules in <#RULES_CHANNEL_ID>',
            '> • Introduce yourself in <#INTRO_CHANNEL_ID>',
            '',
            '### 📊 Server Stats:',
            `> 👥 **${guild.memberCount}** members`,
            `> 🎭 **${guild.roles.cache.size}** roles available`,
            `> 📅 Joined: <t:${Math.floor(Date.now() / 1000)}:R>`,
            '',
            '*Have a great time here! 🌟*'
        ].join('\n'),
        color: settings.bot.color.success,
        thumbnail: member.user.displayAvatarURL({ dynamic: true, size: 512 }),
        image: guild.bannerURL({ size: 1024 }) || null,
        footer: `Member #${guild.memberCount} • ${guild.name}`
    });
}

/**
 * Create cooldown embed
 * @param {number} remaining - Remaining time in ms
 * @returns {EmbedBuilder}
 */
function cooldownEmbed(remaining) {
    const seconds = Math.ceil(remaining / 1000);
    return createEmbed({
        title: '⏳ Cooldown Active',
        description: [
            'Please wait before using this interaction again.',
            '',
            `> **Remaining:** ${seconds} second${seconds !== 1 ? 's' : ''}`,
            `> **Cooldown:** ${settings.cooldown.duration / 1000}s`,
            '',
            '_This prevents spam and ensures smooth operation_'
        ].join('\n'),
        color: settings.bot.color.warning
    });
}

/**
 * Create permission error embed
 * @param {string} permission - Missing permission
 * @returns {EmbedBuilder}
 */
function permissionEmbed(permission) {
    return createEmbed({
        title: '🚫 Permission Denied',
        description: [
            'You don\'t have the required permissions to use this feature.',
            '',
            `> **Required:** \`${permission}\``,
            '',
            '_Contact a server administrator if you believe this is an error._'
        ].join('\n'),
        color: settings.bot.color.error
    });
}

/**
 * Create button components for role categories
 * @returns {ActionRowBuilder[]}
 */
function createRoleButtons() {
    const rows = [];
    let currentRow = new ActionRowBuilder();
    let buttonCount = 0;

    settings.categories.forEach(category => {
        // Add category label button (disabled, for visual separation)
        if (buttonCount > 0 && buttonCount % 5 === 0) {
            rows.push(currentRow);
            currentRow = new ActionRowBuilder();
        }

        // Create category button
        const button = new ButtonBuilder()
            .setCustomId(`category_${category.id}`)
            .setLabel(category.name.replace(/[🎨🔔🎮💭]/g, '').trim())
            .setEmoji(category.name.match(/[🎨🔔🎮💭]/)[0] || '⭐')
            .setStyle(category.style);

        currentRow.addComponents(button);
        buttonCount++;

        if (buttonCount % 5 === 0) {
            rows.push(currentRow);
            currentRow = new ActionRowBuilder();
        }
    });

    // Add remove all button
    if (currentRow.components.length > 0) {
        rows.push(currentRow);
    }

    const removeRow = new ActionRowBuilder();
    removeRow.addComponents(
        new ButtonBuilder()
            .setCustomId('remove_all_roles')
            .setLabel('Remove All Self-Roles')
            .setEmoji('🗑️')
            .setStyle('Danger')
    );
    rows.push(removeRow);

    return rows;
}

/**
 * Create dropdown menu for a category
 * @param {object} category - Category config
 * @returns {ActionRowBuilder}
 */
function createCategoryDropdown(category) {
    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId(`dropdown_${category.id}`)
        .setPlaceholder(`🎯 Select ${category.name.replace(/[🎨🔔🎮💭]/g, '').trim()} roles...`)
        .setMinValues(0)
        .setMaxValues(category.roles.length);

    category.roles.forEach(role => {
        selectMenu.addOptions(
            new StringSelectMenuOptionBuilder()
                .setLabel(role.label)
                .setDescription(role.description)
                .setValue(role.id)
                .setEmoji(role.emoji)
        );
    });

    return new ActionRowBuilder().addComponents(selectMenu);
}

/**
 * Create temporary role duration selector
 * @returns {ActionRowBuilder}
 */
function createDurationSelector() {
    const selectMenu = new StringSelectMenuBuilder()
        .setCustomId('temp_duration')
        .setPlaceholder('⏱️ Select duration...')
        .addOptions(
            { label: '15 minutes', value: '15m', emoji: '⏱️', description: 'Short temporary role' },
            { label: '1 hour', value: '1h', emoji: '🕐', description: 'One hour duration' },
            { label: '6 hours', value: '6h', emoji: '🕕', description: 'Six hours duration' },
            { label: '12 hours', value: '12h', emoji: '🕛', description: 'Half day duration' },
            { label: '1 day', value: '1d', emoji: '📅', description: 'One day duration' },
            { label: '1 week', value: '7d', emoji: '📆', description: 'One week duration' }
        );

    return new ActionRowBuilder().addComponents(selectMenu);
}

module.exports = {
    createEmbed,
    createRolePanel,
    createCategoryEmbed,
    createCategoryColor: getCategoryColor,
    successEmbed,
    errorEmbed,
    warningEmbed,
    infoEmbed,
    premiumEmbed,
    roleActionEmbed,
    welcomeEmbed,
    cooldownEmbed,
    permissionEmbed,
    createRoleButtons,
    createCategoryDropdown,
    createDurationSelector
};
/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║           PREMIUM SELF-ROLES BOT - CONFIGURATION                 ║
 * ║                                                                  ║
 * ║  Edit this file to customize your bot's appearance and behavior  ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

require('dotenv').config();

module.exports = {
    // ─── Core Settings ───
    token: process.env.DISCORD_TOKEN,
    clientId: process.env.CLIENT_ID,
    guildId: process.env.GUILD_ID || null,

    // ─── Bot Appearance ───
    bot: {
        name: 'Premium Roles',
        status: process.env.BOT_STATUS || 'Self-Roles System',
        activityType: 'WATCHING', // PLAYING, WATCHING, LISTENING, COMPETING
        color: {
            primary: 0x6366f1,    // Indigo
            secondary: 0x8b5cf6,  // Violet
            success: 0x22c55e,    // Green
            error: 0xef4444,      // Red
            warning: 0xf59e0b,    // Amber
            info: 0x3b82f6,       // Blue
            premium: 0xf59e0b,    // Gold
            dark: 0x1f2937,       // Dark Gray
            light: 0xf3f4f6       // Light Gray
        }
    },

    // ─── Role Categories ───
    // Organize your self-roles into beautiful categories
    categories: [
        {
            id: 'colors',
            name: '🎨 Color Roles',
            description: 'Express yourself with unique colors',
            style: 'PRIMARY',
            roles: [
                { id: 'RED_ROLE_ID', label: '🔴 Red', emoji: '🔴', description: 'Passionate Red' },
                { id: 'BLUE_ROLE_ID', label: '🔵 Blue', emoji: '🔵', description: 'Calm Blue' },
                { id: 'GREEN_ROLE_ID', label: '🟢 Green', emoji: '🟢', description: 'Nature Green' },
                { id: 'YELLOW_ROLE_ID', label: '🟡 Yellow', emoji: '🟡', description: 'Sunny Yellow' },
                { id: 'PURPLE_ROLE_ID', label: '🟣 Purple', emoji: '🟣', description: 'Royal Purple' },
                { id: 'ORANGE_ROLE_ID', label: '🟠 Orange', emoji: '🟠', description: 'Energetic Orange' }
            ]
        },
        {
            id: 'notifications',
            name: '🔔 Notification Roles',
            description: 'Choose what notifications you want to receive',
            style: 'SECONDARY',
            roles: [
                { id: 'ANNOUNCEMENTS_ROLE_ID', label: '📢 Announcements', emoji: '📢', description: 'Server announcements' },
                { id: 'EVENTS_ROLE_ID', label: '🎉 Events', emoji: '🎉', description: 'Event notifications' },
                { id: 'GIVEAWAYS_ROLE_ID', label: '🎁 Giveaways', emoji: '🎁', description: 'Giveaway alerts' },
                { id: 'UPDATES_ROLE_ID', label: '🔔 Updates', emoji: '🔔', description: 'Bot updates & news' }
            ]
        },
        {
            id: 'gaming',
            name: '🎮 Gaming Roles',
            description: 'Show off your favorite games',
            style: 'SUCCESS',
            roles: [
                { id: 'MINECRAFT_ROLE_ID', label: '⛏️ Minecraft', emoji: '⛏️', description: 'Block building fun' },
                { id: 'VALORANT_ROLE_ID', label: '🔫 Valorant', emoji: '🔫', description: 'Tactical shooter' },
                { id: 'LOL_ROLE_ID', label: '⚔️ League of Legends', emoji: '⚔️', description: 'MOBA action' },
                { id: 'ROBLOX_ROLE_ID', label: '🧱 Roblox', emoji: '🧱', description: 'Infinite worlds' },
                { id: 'FORTNITE_ROLE_ID', label: '🏰 Fortnite', emoji: '🏰', description: 'Battle royale' }
            ]
        },
        {
            id: 'interests',
            name: '💭 Interest Roles',
            description: 'Connect with people who share your interests',
            style: 'DANGER',
            roles: [
                { id: 'ART_ROLE_ID', label: '🎨 Art', emoji: '🎨', description: 'Creative souls' },
                { id: 'MUSIC_ROLE_ID', label: '🎵 Music', emoji: '🎵', description: 'Music lovers' },
                { id: 'TECH_ROLE_ID', label: '💻 Tech', emoji: '💻', description: 'Technology enthusiasts' },
                { id: 'ANIME_ROLE_ID', label: '🎌 Anime', emoji: '🎌', description: 'Anime & manga fans' },
                { id: 'MOVIES_ROLE_ID', label: '🎬 Movies', emoji: '🎬', description: 'Film buffs' }
            ]
        }
    ],

    // ─── Auto Role on Join ───
    autoRole: {
        enabled: true,
        roles: ['MEMBER_ROLE_ID'], // Role IDs to assign on join
        delay: 2000 // Delay in ms before assigning (prevents rate limits)
    },

    // ─── Temporary Roles ───
    temporaryRoles: {
        enabled: true,
        defaultDuration: '1h', // Default: 1 hour (supports: s, m, h, d, w)
        maxDuration: '30d'     // Maximum allowed duration
    },

    // ─── Cooldown Settings ───
    cooldown: {
        enabled: true,
        duration: parseInt(process.env.COOLDOWN_DURATION) || 3000, // 3 seconds
        bypassRoles: ['ADMIN_ROLE_ID', 'MOD_ROLE_ID'] // Roles that bypass cooldown
    },

    // ─── Permission Settings ───
    permissions: {
        adminRole: 'ADMIN_ROLE_ID',
        modRole: 'MOD_ROLE_ID',
        requiredPermissions: ['ManageRoles', 'SendMessages', 'EmbedLinks']
    },

    // ─── Language Settings ───
    language: {
        default: process.env.DEFAULT_LANGUAGE || 'en',
        supported: ['en', 'es', 'fr', 'de', 'pt', 'ru']
    },

    // ─── Logging ───
    logging: {
        enabled: true,
        channelId: process.env.LOG_CHANNEL_ID || null,
        consoleColors: true
    },

    // ─── Premium Features ───
    premium: {
        enabled: process.env.PREMIUM_MODE === 'true',
        features: ['custom_banners', 'unlimited_categories', 'priority_support']
    },

    // ─── Panel Settings ───
    panel: {
        title: '✨ Self-Roles Panel',
        description: 'Select your roles below to customize your experience!',
        banner: null, // Banner image URL (optional)
        thumbnail: null, // Thumbnail URL (optional)
        footer: 'Premium Self-Roles System',
        timestamp: true
    }
};
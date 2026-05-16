/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              ANTI-SPAM COOLDOWN SYSTEM                           ║
 * ║         Prevents interaction spam with smart caching             ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { Collection } = require('discord.js');
const settings = require('../../config/settings');
const { log } = require('./colors');

class CooldownManager {
    constructor() {
        // Store cooldowns: Map<userId, Map<commandId, timestamp>>
        this.cooldowns = new Collection();

        // Cleanup interval (every 5 minutes)
        this.cleanupInterval = setInterval(() => this.cleanup(), 300000);
    }

    /**
     * Check if user is on cooldown
     * @param {string} userId - User ID
     * @param {string} commandId - Command/Interaction ID
     * @param {number} duration - Cooldown duration in ms
     * @returns {object} { onCooldown: boolean, remaining: number }
     */
    check(userId, commandId, duration = settings.cooldown.duration) {
        const now = Date.now();

        // Get or create user cooldowns
        if (!this.cooldowns.has(userId)) {
            this.cooldowns.set(userId, new Collection());
        }

        const userCooldowns = this.cooldowns.get(userId);
        const expirationTime = userCooldowns.get(commandId);

        if (expirationTime && now < expirationTime) {
            const remaining = expirationTime - now;
            return { onCooldown: true, remaining };
        }

        // Set new cooldown
        userCooldowns.set(commandId, now + duration);
        return { onCooldown: false, remaining: 0 };
    }

    /**
     * Check if user has bypass permission
     * @param {GuildMember} member - Guild member
     * @returns {boolean}
     */
    hasBypass(member) {
        if (!member || !settings.cooldown.bypassRoles) return false;

        return settings.cooldown.bypassRoles.some(roleId => 
            member.roles.cache.has(roleId)
        );
    }

    /**
     * Reset cooldown for a user
     * @param {string} userId - User ID
     * @param {string} commandId - Command ID (optional)
     */
    reset(userId, commandId = null) {
        if (!this.cooldowns.has(userId)) return;

        if (commandId) {
            this.cooldowns.get(userId).delete(commandId);
        } else {
            this.cooldowns.delete(userId);
        }
    }

    /**
     * Cleanup expired cooldowns
     */
    cleanup() {
        const now = Date.now();
        let cleaned = 0;

        for (const [userId, userCooldowns] of this.cooldowns) {
            for (const [commandId, expiration] of userCooldowns) {
                if (now > expiration) {
                    userCooldowns.delete(commandId);
                    cleaned++;
                }
            }

            if (userCooldowns.size === 0) {
                this.cooldowns.delete(userId);
            }
        }

        if (cleaned > 0) {
            log('debug', `Cleaned up ${cleaned} expired cooldowns`);
        }
    }

    /**
     * Get cooldown stats
     * @returns {object}
     */
    getStats() {
        let totalCooldowns = 0;
        for (const userCooldowns of this.cooldowns.values()) {
            totalCooldowns += userCooldowns.size;
        }

        return {
            users: this.cooldowns.size,
            totalCooldowns,
            cleanupInterval: '5 minutes'
        };
    }

    /**
     * Destroy the manager
     */
    destroy() {
        clearInterval(this.cleanupInterval);
        this.cooldowns.clear();
    }
}

// Export singleton instance
module.exports = new CooldownManager();
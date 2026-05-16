/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              DATABASE MANAGER                                    ║
 * ║         Quick.db wrapper with clean API                          ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { QuickDB } = require('quick.db');
const path = require('path');
const { log } = require('./colors');

class DatabaseManager {
    constructor() {
        this.db = new QuickDB({
            filePath: path.join(__dirname, '../../data/database.sqlite')
        });
        this.initialized = false;
    }

    /**
     * Initialize database tables
     */
    async init() {
        if (this.initialized) return;

        try {
            // Ensure tables exist
            await this.db.table('temporaryRoles');
            await this.db.table('userPreferences');
            await this.db.table('guildSettings');
            await this.db.table('roleStats');

            this.initialized = true;
            log('database', 'Database initialized successfully');
        } catch (error) {
            log('error', 'Failed to initialize database', error.message);
            throw error;
        }
    }

    // ─── Temporary Roles ───

    /**
     * Add temporary role
     * @param {string} userId - User ID
     * @param {string} roleId - Role ID
     * @param {string} guildId - Guild ID
     * @param {number} expiresAt - Expiration timestamp
     */
    async addTemporaryRole(userId, roleId, guildId, expiresAt) {
        const key = `temporaryRoles.${guildId}.${userId}.${roleId}`;
        await this.db.set(key, {
            userId,
            roleId,
            guildId,
            addedAt: Date.now(),
            expiresAt,
            active: true
        });
    }

    /**
     * Get temporary roles for user
     * @param {string} userId - User ID
     * @param {string} guildId - Guild ID
     * @returns {array}
     */
    async getTemporaryRoles(userId, guildId) {
        const data = await this.db.get(`temporaryRoles.${guildId}.${userId}`);
        return data ? Object.values(data).filter(r => r.active) : [];
    }

    /**
     * Remove temporary role
     * @param {string} userId - User ID
     * @param {string} roleId - Role ID
     * @param {string} guildId - Guild ID
     */
    async removeTemporaryRole(userId, roleId, guildId) {
        const key = `temporaryRoles.${guildId}.${userId}.${roleId}`;
        await this.db.delete(key);
    }

    /**
     * Get all expired temporary roles
     * @returns {array}
     */
    async getExpiredRoles() {
        const allData = await this.db.get('temporaryRoles');
        const expired = [];

        if (!allData) return expired;

        for (const guildId of Object.keys(allData)) {
            for (const userId of Object.keys(allData[guildId])) {
                for (const roleId of Object.keys(allData[guildId][userId])) {
                    const role = allData[guildId][userId][roleId];
                    if (role.active && role.expiresAt <= Date.now()) {
                        expired.push(role);
                    }
                }
            }
        }

        return expired;
    }

    // ─── User Preferences ───

    /**
     * Set user language preference
     * @param {string} userId - User ID
     * @param {string} language - Language code
     */
    async setUserLanguage(userId, language) {
        await this.db.set(`userPreferences.${userId}.language`, language);
    }

    /**
     * Get user language preference
     * @param {string} userId - User ID
     * @returns {string}
     */
    async getUserLanguage(userId) {
        return await this.db.get(`userPreferences.${userId}.language`) || 'en';
    }

    // ─── Guild Settings ───

    /**
     * Set guild setting
     * @param {string} guildId - Guild ID
     * @param {string} key - Setting key
     * @param {any} value - Setting value
     */
    async setGuildSetting(guildId, key, value) {
        await this.db.set(`guildSettings.${guildId}.${key}`, value);
    }

    /**
     * Get guild setting
     * @param {string} guildId - Guild ID
     * @param {string} key - Setting key
     * @param {any} defaultValue - Default value
     * @returns {any}
     */
    async getGuildSetting(guildId, key, defaultValue = null) {
        const value = await this.db.get(`guildSettings.${guildId}.${key}`);
        return value !== undefined ? value : defaultValue;
    }

    // ─── Role Statistics ───

    /**
     * Increment role assignment count
     * @param {string} roleId - Role ID
     * @param {string} guildId - Guild ID
     */
    async incrementRoleStat(roleId, guildId) {
        const key = `roleStats.${guildId}.${roleId}`;
        const current = await this.db.get(key) || 0;
        await this.db.set(key, current + 1);
    }

    /**
     * Get role statistics
     * @param {string} guildId - Guild ID
     * @returns {object}
     */
    async getRoleStats(guildId) {
        return await this.db.get(`roleStats.${guildId}`) || {};
    }
}

// Export singleton instance
module.exports = new DatabaseManager();
/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              PERMISSION MANAGER                                  ║
 * ║         Advanced permission checking system                      ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { PermissionFlagsBits } = require('discord.js');
const settings = require('../../config/settings');
const { log } = require('./colors');

class PermissionManager {
    /**
     * Check if bot has required permissions
     * @param {Guild} guild - Discord guild
     * @returns {object} Permission check result
     */
    static checkBotPermissions(guild) {
        const botMember = guild.members.me;
        const missing = [];

        const requiredPerms = [
            PermissionFlagsBits.ManageRoles,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.EmbedLinks,
            PermissionFlagsBits.UseExternalEmojis,
            PermissionFlagsBits.AddReactions,
            PermissionFlagsBits.ReadMessageHistory
        ];

        for (const perm of requiredPerms) {
            if (!botMember.permissions.has(perm)) {
                missing.push(Object.keys(PermissionFlagsBits).find(key => PermissionFlagsBits[key] === perm));
            }
        }

        return {
            hasAll: missing.length === 0,
            missing,
            canManageRoles: botMember.permissions.has(PermissionFlagsBits.ManageRoles)
        };
    }

    /**
     * Check if member is admin or mod
     * @param {GuildMember} member - Guild member
     * @returns {boolean}
     */
    static isStaff(member) {
        if (!member) return false;

        // Check administrator permission
        if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;

        // Check configured admin/mod roles
        const adminRole = settings.permissions.adminRole;
        const modRole = settings.permissions.modRole;

        if (adminRole && member.roles.cache.has(adminRole)) return true;
        if (modRole && member.roles.cache.has(modRole)) return true;

        // Check manage server permission
        if (member.permissions.has(PermissionFlagsBits.ManageGuild)) return true;

        return false;
    }

    /**
     * Check if bot can manage a specific role
     * @param {Guild} guild - Discord guild
     * @param {Role} role - Role to check
     * @returns {boolean}
     */
    static canManageRole(guild, role) {
        const botMember = guild.members.me;

        // Check if bot has ManageRoles permission
        if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) return false;

        // Check role hierarchy - bot's highest role must be higher than target role
        const botHighestRole = botMember.roles.highest;
        if (botHighestRole.position <= role.position) return false;

        // Check if role is managed by integration (bot roles, boost roles, etc.)
        if (role.managed) return false;

        return true;
    }

    /**
     * Check if member can receive a role
     * @param {GuildMember} member - Guild member
     * @param {Role} role - Role to check
     * @returns {boolean}
     */
    static canReceiveRole(member, role) {
        if (!member || !role) return false;

        // Cannot assign @everyone
        if (role.id === member.guild.id) return false;

        // Cannot assign managed roles
        if (role.managed) return false;

        return true;
    }

    /**
     * Check if interaction user has permission to use admin commands
     * @param {Interaction} interaction - Discord interaction
     * @returns {boolean}
     */
    static isAdmin(interaction) {
        if (!interaction.member) return false;
        return this.isStaff(interaction.member);
    }

    /**
     * Get permission error message
     * @param {string} permission - Missing permission name
     * @returns {string}
     */
    static getPermissionError(permission) {
        const permNames = {
            'ManageRoles': 'Manage Roles',
            'SendMessages': 'Send Messages',
            'EmbedLinks': 'Embed Links',
            'UseExternalEmojis': 'Use External Emojis',
            'AddReactions': 'Add Reactions',
            'ReadMessageHistory': 'Read Message History'
        };
        return permNames[permission] || permission;
    }

    /**
     * Validate role configuration
     * @param {Guild} guild - Discord guild
     * @returns {object} Validation result
     */
    static async validateRoles(guild) {
        const results = {
            valid: [],
            invalid: [],
            warnings: []
        };

        for (const category of settings.categories) {
            for (const roleConfig of category.roles) {
                const role = await guild.roles.fetch(roleConfig.id).catch(() => null);

                if (!role) {
                    results.invalid.push({
                        category: category.id,
                        roleId: roleConfig.id,
                        label: roleConfig.label,
                        reason: 'Role not found'
                    });
                    continue;
                }

                if (!this.canManageRole(guild, role)) {
                    results.invalid.push({
                        category: category.id,
                        roleId: roleConfig.id,
                        label: roleConfig.label,
                        reason: 'Bot cannot manage this role (hierarchy or permissions)'
                    });
                    continue;
                }

                if (role.managed) {
                    results.warnings.push({
                        category: category.id,
                        roleId: roleConfig.id,
                        label: roleConfig.label,
                        reason: 'Role is managed by integration'
                    });
                }

                results.valid.push({
                    category: category.id,
                    roleId: roleConfig.id,
                    label: roleConfig.label,
                    role
                });
            }
        }

        return results;
    }
}

module.exports = PermissionManager;
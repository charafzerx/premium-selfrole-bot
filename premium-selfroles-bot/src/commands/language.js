/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              /LANGUAGE COMMAND                                   ║
 * ║         Change your preferred language                           ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const { SlashCommandBuilder } = require('discord.js');
const { setUserLanguage, getUserLanguage, getAvailableLanguages, t } = require('../utils/i18n');
const { successEmbed, errorEmbed, createEmbed } = require('../utils/embeds');
const settings = require('../../config/settings');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('language')
        .setDescription('Change your preferred language')
        .addStringOption(option =>
            option
                .setName('lang')
                .setDescription('Select your language')
                .setRequired(true)
                .addChoices(
                    { name: '🇺🇸 English', value: 'en' },
                    { name: '🇪🇸 Español', value: 'es' },
                    { name: '🇫🇷 Français', value: 'fr' },
                    { name: '🇩🇪 Deutsch', value: 'de' },
                    { name: '🇧🇷 Português', value: 'pt' },
                    { name: '🇷🇺 Русский', value: 'ru' }
                )
        ),

    async execute(interaction, client) {
        const langCode = interaction.options.getString('lang');
        const userId = interaction.user.id;

        try {
            await setUserLanguage(userId, langCode);
            const currentLang = await getUserLanguage(userId);

            const languages = getAvailableLanguages();
            const selectedLang = languages.find(l => l.code === langCode);

            const embed = successEmbed(
                '🌐 Language Updated',
                [
                    `Your language has been set to **${selectedLang.flag} ${selectedLang.name}**.`,
                    '',
                    'All bot messages will now appear in your selected language.',
                    '',
                    '*Note: Some system messages may still appear in English.*'
                ].join('\n')
            );

            await interaction.reply({ embeds: [embed], ephemeral: true });
        } catch (error) {
            await interaction.reply({
                embeds: [errorEmbed('Error', `Failed to set language: ${error.message}`)],
                ephemeral: true
            });
        }
    }
};
/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              INTERNATIONALIZATION SYSTEM                         ║
 * ║         Multi-language support with easy expansion               ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const settings = require('../../config/settings');
const db = require('./database');

// ─── Language Translations ───
const translations = {
    en: {
        // General
        botName: 'Premium Self-Roles',
        loading: 'Loading...',
        success: 'Success!',
        error: 'Error!',
        warning: 'Warning!',
        info: 'Information',

        // Role Actions
        roleAdded: 'Role Added',
        roleRemoved: 'Role Removed',
        roleAddedDesc: 'You now have the **{role}** role!',
        roleRemovedDesc: 'The **{role}** role has been removed.',
        allRolesRemoved: 'All self-roles removed',
        allRolesRemovedDesc: 'All your self-assigned roles have been cleared.',

        // Errors
        roleNotFound: 'Role not found',
        roleNotFoundDesc: 'The requested role could not be found in this server.',
        noPermission: 'Permission Denied',
        noPermissionDesc: 'You don\'t have permission to manage this role.',
        hierarchyError: 'Role Hierarchy Error',
        hierarchyErrorDesc: 'I cannot manage roles higher than my highest role.',
        cooldown: 'Cooldown Active',
        cooldownDesc: 'Please wait **{time}** seconds before trying again.',

        // Categories
        selectCategory: 'Select a Category',
        selectRoles: 'Select your roles',

        // Temporary Roles
        tempRoleAdded: 'Temporary Role Added',
        tempRoleAddedDesc: 'You have **{role}** for **{duration}**.',
        tempRoleExpired: 'Temporary Role Expired',
        tempRoleExpiredDesc: 'Your **{role}** role has expired.',

        // Welcome
        welcomeTitle: 'Welcome!',
        welcomeDesc: 'Welcome to **{server}**, {user}!',

        // Panel
        panelTitle: '✨ Self-Roles Panel',
        panelDesc: 'Customize your experience by selecting roles below!',

        // Commands
        cmdSetupSuccess: 'Setup Complete',
        cmdSetupDesc: 'The self-roles panel has been created in {channel}.',
        cmdRolesTitle: 'Your Roles',
        cmdRolesDesc: 'Here are your current self-assigned roles:',
        cmdNoRoles: 'No Self-Roles',
        cmdNoRolesDesc: 'You don\'t have any self-assigned roles yet.',

        // Admin
        adminOnly: 'Admin Only',
        adminOnlyDesc: 'This command is restricted to administrators.'
    },

    es: {
        botName: 'Auto-Roles Premium',
        loading: 'Cargando...',
        success: '¡Éxito!',
        error: '¡Error!',
        warning: '¡Advertencia!',
        info: 'Información',
        roleAdded: 'Rol Añadido',
        roleRemoved: 'Rol Eliminado',
        roleAddedDesc: '¡Ahora tienes el rol **{role}**!',
        roleRemovedDesc: 'El rol **{role}** ha sido eliminado.',
        allRolesRemoved: 'Todos los roles eliminados',
        allRolesRemovedDesc: 'Todos tus roles auto-asignados han sido limpiados.',
        roleNotFound: 'Rol no encontrado',
        roleNotFoundDesc: 'El rol solicitado no se encontró en este servidor.',
        noPermission: 'Permiso Denegado',
        noPermissionDesc: 'No tienes permiso para gestionar este rol.',
        hierarchyError: 'Error de Jerarquía',
        hierarchyErrorDesc: 'No puedo gestionar roles superiores a mi rol más alto.',
        cooldown: 'Enfriamiento Activo',
        cooldownDesc: 'Por favor espera **{time}** segundos antes de intentar de nuevo.',
        selectCategory: 'Selecciona una Categoría',
        selectRoles: 'Selecciona tus roles',
        tempRoleAdded: 'Rol Temporal Añadido',
        tempRoleAddedDesc: 'Tienes **{role}** por **{duration}**.',
        tempRoleExpired: 'Rol Temporal Expirado',
        tempRoleExpiredDesc: 'Tu rol **{role}** ha expirado.',
        welcomeTitle: '¡Bienvenido!',
        welcomeDesc: '¡Bienvenido a **{server}**, {user}!',
        panelTitle: '✨ Panel de Auto-Roles',
        panelDesc: '¡Personaliza tu experiencia seleccionando roles abajo!',
        cmdSetupSuccess: 'Configuración Completa',
        cmdSetupDesc: 'El panel de auto-roles ha sido creado en {channel}.',
        cmdRolesTitle: 'Tus Roles',
        cmdRolesDesc: 'Aquí están tus roles auto-asignados actuales:',
        cmdNoRoles: 'Sin Auto-Roles',
        cmdNoRolesDesc: 'Aún no tienes roles auto-asignados.',
        adminOnly: 'Solo Administradores',
        adminOnlyDesc: 'Este comando está restringido a administradores.'
    },

    fr: {
        botName: 'Auto-Rôles Premium',
        loading: 'Chargement...',
        success: 'Succès !',
        error: 'Erreur !',
        warning: 'Attention !',
        info: 'Information',
        roleAdded: 'Rôle Ajouté',
        roleRemoved: 'Rôle Retiré',
        roleAddedDesc: 'Vous avez maintenant le rôle **{role}** !',
        roleRemovedDesc: 'Le rôle **{role}** a été retiré.',
        allRolesRemoved: 'Tous les rôles retirés',
        allRolesRemovedDesc: 'Tous vos rôles auto-assignés ont été effacés.',
        roleNotFound: 'Rôle non trouvé',
        roleNotFoundDesc: 'Le rôle demandé n\'a pas été trouvé sur ce serveur.',
        noPermission: 'Permission Refusée',
        noPermissionDesc: 'Vous n\'avez pas la permission de gérer ce rôle.',
        hierarchyError: 'Erreur de Hiérarchie',
        hierarchyErrorDesc: 'Je ne peux pas gérer les rôles supérieurs à mon rôle le plus élevé.',
        cooldown: 'Refroidissement Actif',
        cooldownDesc: 'Veuillez attendre **{time}** secondes avant de réessayer.',
        selectCategory: 'Sélectionnez une Catégorie',
        selectRoles: 'Sélectionnez vos rôles',
        tempRoleAdded: 'Rôle Temporaire Ajouté',
        tempRoleAddedDesc: 'Vous avez **{role}** pendant **{duration}**.',
        tempRoleExpired: 'Rôle Temporaire Expiré',
        tempRoleExpiredDesc: 'Votre rôle **{role}** a expiré.',
        welcomeTitle: 'Bienvenue !',
        welcomeDesc: 'Bienvenue sur **{server}**, {user} !',
        panelTitle: '✨ Panneau d\'Auto-Rôles',
        panelDesc: 'Personnalisez votre expérience en sélectionnant des rôles ci-dessous !',
        cmdSetupSuccess: 'Configuration Terminée',
        cmdSetupDesc: 'Le panneau d\'auto-rôles a été créé dans {channel}.',
        cmdRolesTitle: 'Vos Rôles',
        cmdRolesDesc: 'Voici vos rôles auto-assignés actuels :',
        cmdNoRoles: 'Aucun Auto-Rôle',
        cmdNoRolesDesc: 'Vous n\'avez pas encore de rôles auto-assignés.',
        adminOnly: 'Admin Uniquement',
        adminOnlyDesc: 'Cette commande est réservée aux administrateurs.'
    },

    de: {
        botName: 'Premium Selbst-Rollen',
        loading: 'Laden...',
        success: 'Erfolg!',
        error: 'Fehler!',
        warning: 'Warnung!',
        info: 'Information',
        roleAdded: 'Rolle Hinzugefügt',
        roleRemoved: 'Rolle Entfernt',
        roleAddedDesc: 'Du hast jetzt die **{role}** Rolle!',
        roleRemovedDesc: 'Die **{role}** Rolle wurde entfernt.',
        allRolesRemoved: 'Alle Rollen Entfernt',
        allRolesRemovedDesc: 'Alle deine selbst-zugewiesenen Rollen wurden gelöscht.',
        roleNotFound: 'Rolle Nicht Gefunden',
        roleNotFoundDesc: 'Die angeforderte Rolle wurde auf diesem Server nicht gefunden.',
        noPermission: 'Berechtigung Verweigert',
        noPermissionDesc: 'Du hast keine Berechtigung, diese Rolle zu verwalten.',
        hierarchyError: 'Rollen-Hierarchie Fehler',
        hierarchyErrorDesc: 'Ich kann keine Rollen verwalten, die höher sind als meine höchste Rolle.',
        cooldown: 'Abklingzeit Aktiv',
        cooldownDesc: 'Bitte warte **{time}** Sekunden, bevor du es erneut versuchst.',
        selectCategory: 'Kategorie Auswählen',
        selectRoles: 'Wähle deine Rollen',
        tempRoleAdded: 'Temporäre Rolle Hinzugefügt',
        tempRoleAddedDesc: 'Du hast **{role}** für **{duration}**.',
        tempRoleExpired: 'Temporäre Rolle Abgelaufen',
        tempRoleExpiredDesc: 'Deine **{role}** Rolle ist abgelaufen.',
        welcomeTitle: 'Willkommen!',
        welcomeDesc: 'Willkommen bei **{server}**, {user}!',
        panelTitle: '✨ Selbst-Rollen Panel',
        panelDesc: 'Passe deine Erfahrung an, indem du unten Rollen auswählst!',
        cmdSetupSuccess: 'Einrichtung Abgeschlossen',
        cmdSetupDesc: 'Das Selbst-Rollen Panel wurde in {channel} erstellt.',
        cmdRolesTitle: 'Deine Rollen',
        cmdRolesDesc: 'Hier sind deine aktuellen selbst-zugewiesenen Rollen:',
        cmdNoRoles: 'Keine Selbst-Rollen',
        cmdNoRolesDesc: 'Du hast noch keine selbst-zugewiesenen Rollen.',
        adminOnly: 'Nur Administratoren',
        adminOnlyDesc: 'Dieser Befehl ist auf Administratoren beschränkt.'
    },

    pt: {
        botName: 'Auto-Cargos Premium',
        loading: 'Carregando...',
        success: 'Sucesso!',
        error: 'Erro!',
        warning: 'Aviso!',
        info: 'Informação',
        roleAdded: 'Cargo Adicionado',
        roleRemoved: 'Cargo Removido',
        roleAddedDesc: 'Você agora tem o cargo **{role}**!',
        roleRemovedDesc: 'O cargo **{role}** foi removido.',
        allRolesRemoved: 'Todos os cargos removidos',
        allRolesRemovedDesc: 'Todos os seus cargos auto-atribuídos foram limpos.',
        roleNotFound: 'Cargo não encontrado',
        roleNotFoundDesc: 'O cargo solicitado não foi encontrado neste servidor.',
        noPermission: 'Permissão Negada',
        noPermissionDesc: 'Você não tem permissão para gerenciar este cargo.',
        hierarchyError: 'Erro de Hierarquia',
        hierarchyErrorDesc: 'Não posso gerenciar cargos superiores ao meu cargo mais alto.',
        cooldown: 'Tempo de Recarga Ativo',
        cooldownDesc: 'Por favor, aguarde **{time}** segundos antes de tentar novamente.',
        selectCategory: 'Selecione uma Categoria',
        selectRoles: 'Selecione seus cargos',
        tempRoleAdded: 'Cargo Temporário Adicionado',
        tempRoleAddedDesc: 'Você tem **{role}** por **{duration}**.',
        tempRoleExpired: 'Cargo Temporário Expirado',
        tempRoleExpiredDesc: 'Seu cargo **{role}** expirou.',
        welcomeTitle: 'Bem-vindo!',
        welcomeDesc: 'Bem-vindo ao **{server}**, {user}!',
        panelTitle: '✨ Painel de Auto-Cargos',
        panelDesc: 'Personalize sua experiência selecionando cargos abaixo!',
        cmdSetupSuccess: 'Configuração Concluída',
        cmdSetupDesc: 'O painel de auto-cargos foi criado em {channel}.',
        cmdRolesTitle: 'Seus Cargos',
        cmdRolesDesc: 'Aqui estão seus cargos auto-atribuídos atuais:',
        cmdNoRoles: 'Sem Auto-Cargos',
        cmdNoRolesDesc: 'Você ainda não tem cargos auto-atribuídos.',
        adminOnly: 'Apenas Administradores',
        adminOnlyDesc: 'Este comando é restrito a administradores.'
    },

    ru: {
        botName: 'Премиум Авто-Роли',
        loading: 'Загрузка...',
        success: 'Успех!',
        error: 'Ошибка!',
        warning: 'Предупреждение!',
        info: 'Информация',
        roleAdded: 'Роль Добавлена',
        roleRemoved: 'Роль Удалена',
        roleAddedDesc: 'Теперь у вас есть роль **{role}**!',
        roleRemovedDesc: 'Роль **{role}** была удалена.',
        allRolesRemoved: 'Все роли удалены',
        allRolesRemovedDesc: 'Все ваши само-назначенные роли были очищены.',
        roleNotFound: 'Роль не найдена',
        roleNotFoundDesc: 'Запрошенная роль не найдена на этом сервере.',
        noPermission: 'Доступ Запрещен',
        noPermissionDesc: 'У вас нет разрешения на управление этой ролью.',
        hierarchyError: 'Ошибка Иерархии',
        hierarchyErrorDesc: 'Я не могу управлять ролями выше моей высшей роли.',
        cooldown: 'Перезарядка Активна',
        cooldownDesc: 'Пожалуйста, подождите **{time}** секунд перед повторной попыткой.',
        selectCategory: 'Выберите Категорию',
        selectRoles: 'Выберите свои роли',
        tempRoleAdded: 'Временная Роль Добавлена',
        tempRoleAddedDesc: 'У вас есть **{role}** на **{duration}**.',
        tempRoleExpired: 'Временная Роль Истекла',
        tempRoleExpiredDesc: 'Ваша роль **{role}** истекла.',
        welcomeTitle: 'Добро Пожаловать!',
        welcomeDesc: 'Добро пожаловать на **{server}**, {user}!',
        panelTitle: '✨ Панель Авто-Ролей',
        panelDesc: 'Настройте свой опыт, выбрав роли ниже!',
        cmdSetupSuccess: 'Настройка Завершена',
        cmdSetupDesc: 'Панель авто-ролей создана в {channel}.',
        cmdRolesTitle: 'Ваши Роли',
        cmdRolesDesc: 'Вот ваши текущие само-назначенные роли:',
        cmdNoRoles: 'Нет Авто-Ролей',
        cmdNoRolesDesc: 'У вас пока нет само-назначенных ролей.',
        adminOnly: 'Только Администраторы',
        adminOnlyDesc: 'Эта команда ограничена администраторами.'
    }
};

/**
 * Get translation string
 * @param {string} key - Translation key
 * @param {string} lang - Language code
 * @param {object} vars - Variables to replace
 * @returns {string}
 */
function t(key, lang = 'en', vars = {}) {
    const locale = translations[lang] || translations[settings.language.default];
    let text = locale[key] || translations['en'][key] || key;

    // Replace variables
    for (const [varKey, value] of Object.entries(vars)) {
        text = text.replace(new RegExp(`{${varKey}}`, 'g'), value);
    }

    return text;
}

/**
 * Get user's preferred language
 * @param {string} userId - User ID
 * @returns {Promise<string>}
 */
async function getUserLanguage(userId) {
    try {
        return await db.getUserLanguage(userId);
    } catch {
        return settings.language.default;
    }
}

/**
 * Set user's preferred language
 * @param {string} userId - User ID
 * @param {string} lang - Language code
 */
async function setUserLanguage(userId, lang) {
    if (!settings.language.supported.includes(lang)) {
        throw new Error(`Unsupported language: ${lang}`);
    }
    await db.setUserLanguage(userId, lang);
}

/**
 * Get available languages
 * @returns {array}
 */
function getAvailableLanguages() {
    return settings.language.supported.map(code => ({
        code,
        name: getLanguageName(code),
        flag: getLanguageFlag(code)
    }));
}

function getLanguageName(code) {
    const names = {
        en: 'English',
        es: 'Español',
        fr: 'Français',
        de: 'Deutsch',
        pt: 'Português',
        ru: 'Русский'
    };
    return names[code] || code;
}

function getLanguageFlag(code) {
    const flags = {
        en: '🇺🇸',
        es: '🇪🇸',
        fr: '🇫🇷',
        de: '🇩🇪',
        pt: '🇧🇷',
        ru: '🇷🇺'
    };
    return flags[code] || '🌐';
}

module.exports = {
    t,
    getUserLanguage,
    setUserLanguage,
    getAvailableLanguages,
    translations
};
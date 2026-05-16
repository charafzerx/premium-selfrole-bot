# ✨ Premium Self-Roles Bot

A professional, modern Discord bot for self-role management with beautiful design and advanced features.

![Discord.js](https://img.shields.io/badge/Discord.js-v14.14.1-5865F2?style=for-the-badge&logo=discord)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## 🚀 Features

- **🎨 Interactive Self-Roles** — Beautiful buttons and dropdown menus
- **📂 Role Categories** — Organize roles into themed categories
- **🤖 Auto-Role on Join** — Automatically assign roles to new members
- **⏱️ Temporary Roles** — Auto-expiring roles with duration selection
- **🌍 Multi-Language** — Support for 6 languages (EN, ES, FR, DE, PT, RU)
- **🛡️ Anti-Spam System** — Built-in cooldown with bypass for staff
- **📊 Statistics Tracking** — Role assignment analytics
- **⚙️ Server Configuration** — Per-guild customizable settings
- **🎭 Modern Embeds** — Premium aesthetic with animated emojis
- **🔒 Permission Checks** — Advanced hierarchy validation
- **📝 Comprehensive Logging** — Beautiful console output

---

## 📦 Installation

### Prerequisites
- [Node.js](https://nodejs.org/) 18.0.0 or higher
- A Discord bot token ([Get one here](https://discord.com/developers/applications))

### Step 1: Clone & Install
```bash
git clone <repository-url>
cd discord-selfroles-bot
npm install
```

### Step 2: Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and fill in your values:
```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_id_here
GUILD_ID=your_test_server_id_here  # Optional, for development
```

### Step 3: Configure Roles

Edit `config/settings.js` and customize:

```javascript
categories: [
    {
        id: 'colors',
        name: '🎨 Color Roles',
        description: 'Express yourself with unique colors',
        style: 'PRIMARY',
        roles: [
            { id: 'ROLE_ID_HERE', label: '🔴 Red', emoji: '🔴', description: 'Passionate Red' },
            // Add more roles...
        ]
    }
]
```

**Replace `ROLE_ID_HERE` with actual Discord role IDs.**

### Step 4: Deploy Commands
```bash
node src/deploy-commands.js
```

### Step 5: Start the Bot
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

---

## 🎮 Commands

### 👑 Admin Commands
| Command | Description | Permission |
|---------|-------------|------------|
| `/setup [channel] [title]` | Create self-roles panel | Manage Server |
| `/temprole @user @role <duration>` | Assign temporary role | Manage Roles |
| `/config` | Configure bot settings | Manage Server |

### 👤 User Commands
| Command | Description |
|---------|-------------|
| `/roles list` | List all available roles |
| `/roles mine` | Show your current roles |
| `/roles add <role>` | Add a self-role |
| `/roles remove <role>` | Remove a self-role |
| `/roles clear` | Remove all self-roles |
| `/language` | Change your language |
| `/stats` | View bot statistics |
| `/help` | Display help information |

---

## 🎨 Customization

### Colors
Edit `config/settings.js`:
```javascript
color: {
    primary: 0x6366f1,    // Indigo
    secondary: 0x8b5cf6,  // Violet
    success: 0x22c55e,    // Green
    error: 0xef4444,      // Red
    // ...
}
```

### Auto-Role
```javascript
autoRole: {
    enabled: true,
    roles: ['ROLE_ID_1', 'ROLE_ID_2'],
    delay: 2000
}
```

### Cooldown
```javascript
cooldown: {
    enabled: true,
    duration: 3000,  // 3 seconds
    bypassRoles: ['ADMIN_ROLE_ID']
}
```

### Panel Appearance
```javascript
panel: {
    title: '✨ Self-Roles Panel',
    description: 'Select your roles below!',
    banner: 'https://your-banner-url.png',  // Optional
    thumbnail: 'https://your-thumbnail.png'  // Optional
}
```

---

## 🌍 Languages

The bot supports 6 languages out of the box:
- 🇺🇸 English (en)
- 🇪🇸 Spanish (es)
- 🇫🇷 French (fr)
- 🇩🇪 German (de)
- 🇧🇷 Portuguese (pt)
- 🇷🇺 Russian (ru)

Users can change their language with `/language`.

---

## 📁 Project Structure

```
discord-selfroles-bot/
├── config/
│   └── settings.js          # Main configuration
├── src/
│   ├── commands/            # Slash commands
│   │   ├── setup.js
│   │   ├── roles.js
│   │   ├── temprole.js
│   │   ├── stats.js
│   │   ├── language.js
│   │   ├── config.js
│   │   └── help.js
│   ├── events/              # Discord events
│   │   ├── ready.js
│   │   ├── guildMemberAdd.js
│   │   ├── guildMemberRemove.js
│   │   ├── interactionCreate.js
│   │   ├── guildCreate.js
│   │   ├── guildDelete.js
│   │   ├── error.js
│   │   └── warn.js
│   ├── handlers/            # Interaction & command handlers
│   │   ├── commandHandler.js
│   │   ├── eventHandler.js
│   │   └── interactionHandler.js
│   ├── utils/               # Utilities
│   │   ├── embeds.js        # Embed builder
│   │   ├── colors.js        # Console colors
│   │   ├── cooldown.js      # Cooldown manager
│   │   ├── database.js      # Database wrapper
│   │   ├── i18n.js          # Internationalization
│   │   ├── permissions.js   # Permission checks
│   │   ├── logger.js        # Advanced logger
│   │   └── helpers.js       # Helper functions
│   ├── index.js             # Main entry point
│   └── deploy-commands.js   # Command deployment
├── .env.example             # Environment template
├── .gitignore
├── package.json
└── README.md
```

---

## 🔒 Permissions Required

The bot requires these Discord permissions:
- **Manage Roles** — To assign/remove roles
- **Send Messages** — To send panels and responses
- **Embed Links** — To send embeds
- **Use External Emojis** — For custom emojis
- **Add Reactions** — For reaction features
- **Read Message History** — For context

**Important:** The bot's highest role must be above any self-assignable roles in the server hierarchy.

---

## 🐛 Troubleshooting

### Commands not appearing?
- Make sure you ran `node src/deploy-commands.js`
- Check that `CLIENT_ID` is correct
- For global commands, wait up to 1 hour

### Bot can't assign roles?
- Ensure the bot has **Manage Roles** permission
- Move the bot's role above the self-assignable roles in server settings
- Check that role IDs in `config/settings.js` are correct

### Database errors?
- The bot will create the `data/` directory automatically
- Ensure the bot has write permissions to the project directory

---

## 📄 License

This project is licensed under the MIT License.

---

## 💖 Credits

Built with [Discord.js](https://discord.js.org/) v14

---

<div align="center">

**Made with ❤️ for the Discord community**

</div>
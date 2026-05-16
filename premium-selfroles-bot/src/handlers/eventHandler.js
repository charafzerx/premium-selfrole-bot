/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║              EVENT HANDLER                                       ║
 * ║         Loads and manages Discord events                         ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

const fs = require('fs');
const path = require('path');
const { log } = require('../utils/colors');

class EventHandler {
    constructor(client) {
        this.client = client;
    }

    /**
     * Load all events from the events directory
     */
    async loadEvents() {
        const eventsPath = path.join(__dirname, '../events');

        if (!fs.existsSync(eventsPath)) {
            log('warning', 'Events directory not found, creating...');
            fs.mkdirSync(eventsPath, { recursive: true });
            return;
        }

        const eventFiles = fs.readdirSync(eventsPath)
            .filter(file => file.endsWith('.js'));

        log('info', `Loading ${eventFiles.length} events...`);

        for (const file of eventFiles) {
            const filePath = path.join(eventsPath, file);
            delete require.cache[require.resolve(filePath)];

            try {
                const event = require(filePath);

                if (!event.name || !event.execute) {
                    log('warning', `Event ${file} is missing required properties`);
                    continue;
                }

                if (event.once) {
                    this.client.once(event.name, (...args) => event.execute(...args, this.client));
                } else {
                    this.client.on(event.name, (...args) => event.execute(...args, this.client));
                }

                log('success', `Loaded event: ${event.name} ${event.once ? '(once)' : ''}`);
            } catch (error) {
                log('error', `Failed to load event ${file}:`, error.message);
            }
        }
    }
}

module.exports = EventHandler;
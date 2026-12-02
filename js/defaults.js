(function (AWP) {
    'use strict';

    // Factory defaults. Never mutate these: AWP.collections.load() hands the
    // app a fresh copy of every list it falls back to.
    AWP.defaults = {
        topIcons: [
            { id: 't1', name: 'Google', icon: 'fa-brands fa-google', color: '#4285F4', url: 'https://github.com/sta-logic/AISTA-Welcome-Page' },
            { id: 't2', name: 'Gmail', icon: 'fa-solid fa-envelope', color: '#EA4335', url: 'https://mail.google.com' },
            { id: 't3', name: 'YouTube', icon: 'fa-brands fa-youtube', color: '#FF0000', url: 'https://www.youtube.com' },
            { id: 't4', name: 'Maps', icon: 'fa-solid fa-map-location-dot', color: '#34A853', url: 'https://maps.google.com' },
            { id: 't5', name: 'Drive', icon: 'fa-brands fa-google-drive', color: '#FBBC04', url: 'https://drive.google.com' },
            { id: 't6', name: 'GitHub', icon: 'fa-brands fa-github', color: '#8B949E', url: 'https://github.com' },
            { id: 't7', name: 'Wikipedia', icon: 'fa-brands fa-wikipedia-w', color: '#E5E7EB', url: 'https://www.wikipedia.org' },
            { id: 't8', name: 'Reddit', icon: 'fa-brands fa-reddit-alien', color: '#FF4500', url: 'https://www.reddit.com' },
            { id: 't9', name: 'LinkedIn', icon: 'fa-brands fa-linkedin-in', color: '#0A66C2', url: 'https://www.linkedin.com' },
            { id: 't10', name: 'X', icon: 'fa-brands fa-twitter', color: '#1D9BF0', url: 'https://x.com' },
            { id: 't11', name: 'Instagram', icon: 'fa-brands fa-instagram', color: '#E4405F', url: 'https://www.instagram.com' },
            { id: 't12', name: 'Spotify', icon: 'fa-brands fa-spotify', color: '#1DB954', url: 'https://open.spotify.com' },
            { id: 't13', name: 'Figma', icon: 'fa-brands fa-figma', color: '#F24E1E', url: 'https://www.figma.com' }
        ],

        footerIcons: [
            { id: 'f1', name: 'WhatsApp', icon: 'fa-brands fa-whatsapp', color: '#00FF7F', url: 'https://web.whatsapp.com' },
            { id: 'f2', name: 'Telegram', icon: 'fa-brands fa-telegram', color: '#00FF7F', url: 'https://web.telegram.org' },
            { id: 'f3', name: 'Discord', icon: 'fa-brands fa-discord', color: '#00FF7F', url: 'https://discord.com/app' },
            { id: 'f4', name: 'Slack', icon: 'fa-brands fa-slack', color: '#00FF7F', url: 'https://slack.com' },
            { id: 'f5', name: 'Amazon', icon: 'fa-brands fa-amazon', color: '#00FF7F', url: 'https://www.amazon.com' },
            { id: 'f6', name: 'Dropbox', icon: 'fa-brands fa-dropbox', color: '#00FF7F', url: 'https://www.dropbox.com' },
            { id: 'f7', name: 'Trello', icon: 'fa-brands fa-trello', color: '#00FF7F', url: 'https://trello.com' },
            { id: 'f8', name: 'Stack Overflow', icon: 'fa-brands fa-stack-overflow', color: '#00FF7F', url: 'https://stackoverflow.com' },
            { id: 'f9', name: 'CodePen', icon: 'fa-brands fa-codepen', color: '#00FF7F', url: 'https://codepen.io' },
            { id: 'f10', name: 'Medium', icon: 'fa-brands fa-medium', color: '#00FF7F', url: 'https://medium.com' },
            { id: 'f11', name: 'Pinterest', icon: 'fa-brands fa-pinterest', color: '#00FF7F', url: 'https://www.pinterest.com' },
            { id: 'f12', name: 'Twitch', icon: 'fa-brands fa-twitch', color: '#00FF7F', url: 'https://www.twitch.tv' }
        ],

        middleWidgets: [
            { id: 'mw1', name: 'Translate', subtitle: 'Google Translate', color: '#00FF7F', url: 'https://translate.google.com' },
            { id: 'mw2', name: 'News', subtitle: 'Google News', color: '#FF007A', url: 'https://news.google.com' },
            { id: 'mw3', name: 'Calendar', subtitle: 'Google Calendar', color: '#00E5FF', url: 'https://calendar.google.com' }
        ],

        aiWidgets: [
            { id: 'aw1', name: 'ChatGPT', icon: 'fa-solid fa-robot', color: '#FF007A', url: 'https://chatgpt.com' },
            { id: 'aw2', name: 'Claude', icon: 'fa-solid fa-wand-magic-sparkles', color: '#FF007A', url: 'https://claude.ai' },
            { id: 'aw3', name: 'Gemini', icon: 'fa-solid fa-star', color: '#FF007A', url: 'https://gemini.google.com' }
        ],

        engineWidgets: [
            { id: 'ew1', name: 'Perplexity', color: '#FF007A', url: 'https://www.perplexity.ai' },
            { id: 'ew2', name: 'Copilot', color: '#00FF7F', url: 'https://copilot.microsoft.com' }
        ],

        hubWidget: [
            { id: 'hw1', name: 'AISTA WELCOME', subtitle: 'YOUR START PAGE', color: '#FF007A', url: 'https://github.com/sta-logic/AISTA-Welcome-Page' }
        ],

        // Seeds carry a locale key instead of text, so they follow the active
        // language. Anything the user types is stored as plain `text`.
        tasks: [{ id: 'tsk1', textKey: 'seed.task1', completed: false }],

        moodboardz: [{ id: 'mb1', textKey: 'seed.note1' }],

        appConfigs: {
            menu: [
                { label: 'AI', sub: [{ label: 'ChatGPT', url: 'https://chatgpt.com' }, { label: 'Claude', url: 'https://claude.ai' }, { label: 'Gemini', url: 'https://gemini.google.com' }] },
                { label: 'DEV', sub: [{ label: 'GitHub', url: 'https://github.com' }, { label: 'Stack Overflow', url: 'https://stackoverflow.com' }, { label: 'MDN', url: 'https://developer.mozilla.org' }] },
                { label: 'TOOLS', sub: [{ label: 'Translate', url: 'https://translate.google.com' }, { label: 'Maps', url: 'https://maps.google.com' }, { label: 'Drive', url: 'https://drive.google.com' }] }
            ],
            bgMode: 'image',
            bgValue: 'linear-gradient( 114.2deg,  rgba(184,215,21,1) -15.3%, rgba(21,215,98,1) 14.5%, rgba(21,215,182,1) 38.7%, rgba(129,189,240,1) 58.8%, rgba(219,108,205,1) 77.3%, rgba(240,129,129,1) 88.5% )',
            bgImage: 'assets/images/background.jpg',
            clockColor: '#FF007A',
            logoPath: 'assets/images/stalogic.svg',
            logoHeight: '25',
            // Shortcuts, menu links and search all follow this. true = the behaviour
            // every existing install already had before the setting existed.
            openInNewTab: true
        }
    };
})(window.AWP = window.AWP || {});

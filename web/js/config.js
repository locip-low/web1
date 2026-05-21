const CONFIG = {
  canvasWidth: 640,
  canvasHeight: 480,
  tileSize: 32,
  playerSpeed: 3,
  playerName: 'Nino',
  welcomeMessage: [
    'Welcome to Nino Home!',
    '',
    'Use WASD / arrow keys to move around.',
    'Type "help" to see all commands.',
    ''
  ],
  commands: {
    help: {
      desc: 'Show all commands',
      handler: 'showHelp'
    },
    about: {
      desc: 'About me',
      handler: 'showAbout'
    },
    projects: {
      desc: 'My projects',
      handler: 'showProjects'
    },
    skills: {
      desc: 'My skills',
      handler: 'showSkills'
    },
    contact: {
      desc: 'Contact info',
      handler: 'showContact'
    },
    clear: {
      desc: 'Clear terminal',
      handler: 'clearTerminal'
    },
    whoami: {
      desc: 'Who am I',
      handler: 'showWhoami'
    }
  },
  about: 'I am a passionate developer who loves building cool things on the web. This interactive homepage is one of them! I enjoy pixel art, game dev, and creative coding.',
  projects: '1. Pixel Homepage - This site!\n2. Game Engine - A lightweight 2D game engine\n3. Map Editor - Web-based tile map editor\n4. More on GitHub...',
  skills: 'Languages: JavaScript, Python, C++\nFrontend: HTML, CSS, Canvas API\nTools: Git, VS Code, Tiled\nInterests: Game Dev, Pixel Art',
  contact: 'Email: nino@example.com\nGitHub: github.com/nino\nTwitter: @nino_dev',
  whoami: 'You are Nino, a creative developer exploring the digital world.'
};

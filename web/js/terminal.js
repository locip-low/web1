const Terminal = {
  messagesEl: null,
  inputEl: null,

  init() {
    this.messagesEl = document.getElementById('messages');
    this.inputEl = document.getElementById('user-input');

    this.inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const cmd = this.inputEl.value.trim();
        if (cmd) this.execute(cmd);
        this.inputEl.value = '';
      }
    });

    document.querySelectorAll('.action-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.execute(btn.dataset.action);
      });
    });

    document.addEventListener('click', () => this.inputEl.focus());

    this.print(CONFIG.welcomeMessage.join('\n'), 'system');
  },

  print(text, type) {
    type = type || 'bot';
    const div = document.createElement('div');
    div.className = 'msg ' + type;
    div.textContent = text;
    this.messagesEl.appendChild(div);
    this.messagesEl.parentElement.scrollTop = this.messagesEl.parentElement.scrollHeight;
  },

  execute(cmd) {
    this.print('> ' + cmd, 'user');

    const entry = CONFIG.commands[cmd];
    if (!entry) {
      this.print('Command not found: ' + cmd + '. Type help for available commands.', 'error');
      return;
    }

    const handler = this[entry.handler];
    if (handler) {
      handler.call(this);
    }
  },

  showHelp() {
    let out = 'Available commands:\n';
    for (const [name, entry] of Object.entries(CONFIG.commands)) {
      out += '  ' + name + ' - ' + entry.desc + '\n';
    }
    this.print(out.trim(), 'system');
  },

  showAbout() { this.print(CONFIG.about, 'bot'); },
  showProjects() { this.print(CONFIG.projects, 'bot'); },
  showSkills() { this.print(CONFIG.skills, 'bot'); },
  showContact() { this.print(CONFIG.contact, 'bot'); },
  showWhoami() { this.print(CONFIG.whoami, 'system'); },

  clearTerminal() {
    this.messagesEl.innerHTML = '';
  }
};

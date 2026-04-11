import { FitAddon } from '@xterm/addon-fit';
import { Terminal as XTermTerminal } from '@xterm/xterm';

function normalizeLineEndings(text: string) {
  return text.replace(/\r?\n/g, '\r\n');
}

type CommandHandler = (context: {
  cli: Terminal;
  terminal: XTermTerminal;
  rawArgs: string;
}) => void | Promise<void>;

type CommandOptions = {
  hidden?: boolean;
};

type CommandEntry = {
  handler: CommandHandler;
  options: CommandOptions;
  primary: string;
  aliases: string[];
};

export class Terminal {
  // DOM and xterm handles
  private readonly node: HTMLDivElement;
  private terminal: XTermTerminal;
  private fitAddon: FitAddon;

  // command system
  private readonly commandsByPrimary = new Map<string, CommandEntry>();
  private readonly commandNameToPrimary = new Map<string, string>();
  private commandInFlight: Promise<void> | undefined;

  // input state
  private currentLine = '';
  private pendingInput = '';

  // event handlers
  private readonly onResizeBound: () => void;
  private resizeListenerAttached = false;
  private inputDisposable: { dispose: () => void } | undefined;

  // configuration
  private prompt = '$ ';

  constructor(node: HTMLDivElement) {
    this.node = node;
    this.onResizeBound = this.onResize.bind(this);

    this.terminal = new XTermTerminal();
    this.fitAddon = new FitAddon();
    this.terminal.loadAddon(this.fitAddon);
    this.terminal.open(this.node);
    this.fitAddon.fit();
    this.terminal.focus();

    if (!this.resizeListenerAttached) {
      window.addEventListener('resize', this.onResizeBound);
      this.resizeListenerAttached = true;
    }
  }

  public destroy() {
    if (this.resizeListenerAttached) {
      window.removeEventListener('resize', this.onResizeBound);
      this.resizeListenerAttached = false;
    }
    this.inputDisposable?.dispose();
    this.inputDisposable = undefined;
    this.terminal.dispose();
  }

  public init() {
    this.inputDisposable?.dispose();
    this.inputDisposable = this.terminal.onData((data: string) => {
      this.handleInput(data);
    });
    this.writePrompt();
  }

  public addCommand(command: string | string[], handler: CommandHandler, options?: CommandOptions) {
    const names = (Array.isArray(command) ? command : [command])
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);
    if (!names.length) return;

    const [primary, ...aliases] = names;
    if (!primary) return;

    const entry = {
      handler,
      options: { hidden: options?.hidden ?? false },
      primary,
      aliases,
    };

    this.commandsByPrimary.set(primary, entry);
    for (const name of names) this.commandNameToPrimary.set(name, primary);
  }

  public setPrompt(prompt: string) {
    this.prompt = prompt;
  }

  public writeRaw(text: string) {
    this.terminal.write(text);
  }

  public write(text: string) {
    this.terminal.write(normalizeLineEndings(text));
  }

  public writeln(text = '') {
    this.writeRaw(`${text}\r\n`);
  }

  private onResize() {
    this.fitAddon?.fit();
  }

  private writePrompt() {
    this.terminal.write(this.prompt);
  }

  public printCommands() {
    const commands = [...this.commandsByPrimary.values()]
      .filter((value) => !value.options.hidden)
      .sort((a, b) => a.primary.localeCompare(b.primary));
    if (!commands.length) {
      this.writeln('no commands registered.');
      return;
    }

    this.writeln('available commands:');
    for (const cmd of commands) {
      const aliases = cmd.aliases.length ? ` (${cmd.aliases.join(', ')})` : '';
      this.writeln(`- ${cmd.primary}${aliases}`);
    }
  }

  private enqueueCommand(line: string) {
    this.commandInFlight = Promise.resolve(this.commandInFlight)
      .catch(() => {
        // Keep the queue alive even if something rejected unexpectedly.
      })
      .then(() => this.executeLine(line))
      .catch((err) => {
        const message = err instanceof Error ? err.message : String(err);
        this.writeln(`error: ${message}`);
      })
      .finally(() => {
        this.writePrompt();
        if (this.pendingInput) {
          const buffered = this.pendingInput;
          this.pendingInput = '';
          this.handleInput(buffered);
        }
      });
  }

  private handleInput(data: string) {
    if (!data) return;

    // xterm sends escape sequences for special keys (e.g. arrows).
    // Previously we only looked at the first char, effectively ignoring these.
    // Preserve that behavior by ignoring the whole sequence.
    if (data.startsWith('\x1b')) return;

    for (let i = 0; i < data.length; i++) {
      const char = data[i] ?? '';
      if (!char) continue;
      const code = char.charCodeAt(0);

      switch (code) {
        case 13: {
          this.terminal.write('\r\n');
          const line = this.currentLine;
          this.currentLine = '';

          const rest = data.slice(i + 1);
          if (rest) this.pendingInput += rest;

          this.enqueueCommand(line);
          return;
        }

        case 127:
          if (this.currentLine.length > 0) {
            this.currentLine = this.currentLine.slice(0, -1);
            this.terminal.write('\b \b');
          }
          continue;
      }

      if (code >= 32 && code <= 126) {
        this.currentLine += char;
        this.terminal.write(char);
      }
    }
  }

  private async executeLine(line: string) {
    if (!line.trim()) return;

    const trimmedLine = line.trimStart();
    const command = trimmedLine.split(/\s+/)[0].toLowerCase();
    const rawArgs = trimmedLine.slice(command.length);

    const primary = this.commandNameToPrimary.get(command);
    const entry = primary ? this.commandsByPrimary.get(primary) : undefined;
    if (!primary || !entry) {
      this.writeln(`${command}: command not found`);
      return;
    }

    try {
      await entry.handler({ cli: this, terminal: this.terminal, rawArgs });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      this.writeln(`error: ${message}`);
    }
  }
}

<script lang="ts">
import type { Action } from 'svelte/action';

import {
  FileSystem,
  NotADirectoryError,
  NotAFileError,
  PathNotFoundError,
} from '#lib/terminal/fs.js';
import { Terminal } from '#lib/terminal/index.js';

import '@xterm/xterm/css/xterm.css';

const terminal: Action<HTMLDivElement, { onInit?: (terminal: Terminal) => void } | undefined> = (
  node,
  options,
) => {
  const cli = new Terminal(node);
  options?.onInit?.(cli);
  cli.init();

  return {
    update: (next) => {
      options = next;
    },
    destroy: () => cli.destroy(),
  };
};

const motd = `
                           /$$ /$$   /$$                               /$$                     
                          | $$|__/  | $$                              | $$                     
   /$$$$$$/$$$$   /$$$$$$ | $$ /$$ /$$$$$$    /$$$$$$   /$$$$$$   /$$$$$$$  /$$$$$$  /$$    /$$
  | $$_  $$_  $$ /$$__  $$| $$| $$|_  $$_/   /$$__  $$ /$$__  $$ /$$__  $$ /$$__  $$|  $$  /$$/
  | $$ \\ $$ \\ $$| $$  \\ $$| $$| $$  | $$    | $$  \\ $$| $$  \\__/| $$  | $$| $$$$$$$$ \\  $$/$$/
  | $$ | $$ | $$| $$  | $$| $$| $$  | $$ /$$| $$  | $$| $$      | $$  | $$| $$_____/  \\  $$$/
  | $$ | $$ | $$|  $$$$$$/| $$| $$  |  $$$$/|  $$$$$$/| $$ /$$  |  $$$$$$$|  $$$$$$$   \\  $/
  |__/ |__/ |__/ \\______/ |__/|__/   \\___/   \\______/ |__/|__/   \\_______/ \\_______/    \\_/


  > Welcome to the terminal.
  > Type 'help' or '?' for available commands.

`;

function onInit(cli: Terminal) {
  cli.addCommand(['help', '?'], ({ cli }) => {
    cli.printCommands();
  });
  cli.addCommand(['clear', 'cls'], ({ cli, terminal }) => {
    terminal.clear();
    cli.write(motd);
  });
  cli.addCommand('echo', ({ cli, rawArgs }) => cli.writeln(rawArgs));
  cli.addCommand('secret', ({ cli }) => cli.writeln('you found the secret command!'), {
    hidden: true,
  });

  // filesystem
  const fs = new FileSystem();

  function updatePrompt() {
    const pwd = fs.pwd();
    const prompt = pwd === '/' ? '/ $ ' : `${pwd} $ `;
    cli.setPrompt(prompt);
  }

  cli.addCommand('pwd', ({ cli }) => {
    cli.writeln(fs.pwd());
  });

  cli.addCommand('cd', ({ cli, rawArgs }) => {
    const path = rawArgs.trim() || '/';
    try {
      fs.cd(path);
      updatePrompt();
    } catch (error) {
      if (error instanceof PathNotFoundError || error instanceof NotADirectoryError) {
        cli.writeln(`cd: ${error.message}`);
      } else {
        cli.writeln(`cd: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  });

  cli.addCommand('ls', ({ cli, rawArgs }) => {
    const path = rawArgs.trim() || undefined;
    try {
      const items = fs.ls(path);
      if (items.length === 0) {
        cli.writeln('');
      } else {
        cli.writeln(items.join('  '));
      }
    } catch (error) {
      if (error instanceof PathNotFoundError || error instanceof NotADirectoryError) {
        cli.writeln(`ls: ${error.message}`);
      } else {
        cli.writeln(`ls: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  });

  cli.addCommand('mkdir', ({ cli, rawArgs }) => {
    const args = rawArgs.trim().split(/\s+/);
    const path = args[0];
    const recursive = args.includes('-p') || args.includes('--parents');

    if (!path) {
      cli.writeln('mkdir: missing operand');
      cli.writeln('Try "mkdir --help" for more information.');
      return;
    }

    try {
      fs.mkdir(path, recursive);
    } catch (error) {
      cli.writeln(`mkdir: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  cli.addCommand('touch', ({ cli, rawArgs }) => {
    const path = rawArgs.trim();
    if (!path) {
      cli.writeln('touch: missing file operand');
      cli.writeln('Try "touch --help" for more information.');
      return;
    }

    try {
      fs.touch(path);
    } catch (error) {
      cli.writeln(`touch: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  cli.addCommand('rm', async ({ cli, rawArgs }) => {
    const args = rawArgs.trim().split(/\s+/);
    const recursive =
      args.includes('-r') ||
      args.includes('-R') ||
      args.includes('--recursive') ||
      args.includes('-rf') ||
      args.includes('-fr');
    const path = args.filter((arg) => !arg.startsWith('-'))[0];

    if (!path) {
      cli.writeln('rm: missing operand');
      cli.writeln('Try "rm --help" for more information.');
      return;
    }

    try {
      await fs.rm(path, recursive);
      const normalizedPath = path.trim();
      if (normalizedPath === '/') {
        cli.writeln('System destroyed. Goodbye!');
      }
    } catch (error) {
      cli.writeln(`rm: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  cli.addCommand('cat', ({ cli, rawArgs }) => {
    const path = rawArgs.trim();
    if (!path) {
      cli.writeln('cat: missing file operand');
      cli.writeln('Try "cat --help" for more information.');
      return;
    }

    try {
      const content = fs.cat(path);
      cli.writeln(content);
    } catch (error) {
      if (error instanceof PathNotFoundError || error instanceof NotAFileError) {
        cli.writeln(`cat: ${error.message}`);
      } else {
        cli.writeln(`cat: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  });

  cli.write(motd);
}
</script>

<div use:terminal={{ onInit }} class="w-full min-h-dvh p-2 *:size-full"></div>

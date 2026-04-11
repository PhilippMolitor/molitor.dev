import type { FileSystem } from './fs';

export function initDefaultStructure(fs: FileSystem): void {
  // Standard Unix-like directory structure
  fs.mkdir('/bin', true);
  fs.mkdir('/etc', true);
  fs.mkdir('/home', true);
  fs.mkdir('/home/user', true);
  fs.mkdir('/home/user/Documents', true);
  fs.mkdir('/home/user/Projects', true);
  fs.mkdir('/proc', true);
  fs.mkdir('/tmp', true);
  fs.mkdir('/usr', true);
  fs.mkdir('/var', true);
  fs.mkdir('/var/log', true);

  // /etc files
  fs.write(
    '/etc/passwd',
    `root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
user:x:1000:1000:User:/home/user:/bin/bash
`,
    'utf8',
  );

  fs.write(
    '/etc/hosts',
    `127.0.0.1	localhost
127.0.1.1	localhost
::1		localhost ip6-localhost ip6-loopback
`,
    'utf8',
  );

  fs.write(
    '/etc/os-release',
    `NAME="Terminal OS"
VERSION="1.0"
ID=terminal
PRETTY_NAME="Terminal OS 1.0"
`,
    'utf8',
  );

  // /proc files (read-only system info)
  fs.write(
    '/proc/version',
    `Terminal OS version 1.0 (virtual) (terminal@molitor.dev) #1 SMP Mon Jan 1 00:00:00 UTC 2024
`,
    'utf8',
  );

  fs.write(
    '/proc/cpuinfo',
    `processor	: 0
vendor_id	: Terminal
model name	: Virtual CPU
cpu MHz		: 2400.000
cache size	: 4096 KB
`,
    'utf8',
  );

  fs.write(
    '/proc/meminfo',
    `MemTotal:        8192000 kB
MemFree:         6144000 kB
MemAvailable:    6144000 kB
Buffers:           51200 kB
Cached:           1024000 kB
`,
    'utf8',
  );

  // User home directory files
  fs.write(
    '/home/user/.bashrc',
    `# ~/.bashrc: executed by bash(1) for non-login shells.

# If not running interactively, don't do anything
[ -z "$PS1" ] && return

# History settings
HISTCONTROL=ignoreboth
HISTSIZE=1000
HISTFILESIZE=2000

# Prompt
export PS1="\\u@\\h:\\w\\$ "

# Aliases
alias ll='ls -alF'
alias la='ls -A'
alias l='ls -CF'
alias ..='cd ..'
alias ...='cd ../..'

# Editor
export EDITOR=nano
`,
    'utf8',
  );

  fs.write(
    '/home/user/.bash_history',
    `ls
cd /home
pwd
cat /etc/passwd
`,
    'utf8',
  );

  fs.write(
    '/home/user/.profile',
    `# ~/.profile: executed by the command interpreter for login shells.

# Include .bashrc if it exists
if [ -f "$HOME/.bashrc" ]; then
	. "$HOME/.bashrc"
fi

# Add user bin directory to PATH
export PATH="$HOME/bin:$PATH"
`,
    'utf8',
  );

  fs.write(
    '/home/user/README.md',
    `# Welcome to Terminal OS

This is a virtual filesystem emulator running in your browser.

## Available Commands

- \`pwd\` - Print working directory
- \`cd <path>\` - Change directory
- \`ls [path]\` - List directory contents
- \`mkdir [-p] <path>\` - Create directories
- \`touch <path>\` - Create or update files
- \`cat <path>\` - Read file contents
- \`rm [-r] <path>\` - Remove files/directories
- \`echo <text>\` - Print text
- \`clear\` - Clear the terminal
- \`help\` - Show available commands

## Exploring the System

Try exploring the filesystem:
- \`cat /etc/passwd\` - View user accounts
- \`cat /proc/version\` - System version
- \`ls /home/user\` - Your home directory
- \`cd /tmp\` - Temporary directory

Enjoy exploring!
`,
    'utf8',
  );

  fs.write(
    '/home/user/Documents/notes.txt',
    `Terminal Session Notes
=====================

Date: $(date)

Quick notes and reminders go here.

TODO:
- Explore the filesystem
- Create some test files
- Try different commands
`,
    'utf8',
  );

  // /var/log files
  fs.write(
    '/var/log/syslog',
    `Jan  1 00:00:00 terminal kernel: [    0.000000] Terminal OS version 1.0
Jan  1 00:00:01 terminal systemd[1]: System initialization complete
Jan  1 00:00:02 terminal sshd[1234]: Server listening on 0.0.0.0 port 22
`,
    'utf8',
  );

  // Set initial directory to /home/user
  fs.cd('/home/user');
}

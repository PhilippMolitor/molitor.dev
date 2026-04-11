import { initDefaultStructure } from './default-structure';
import {
  EASTER_EGG_COOKIE_NAME,
  EASTER_EGG_COOKIE_TTL_SECONDS,
  RM_DELAY_PER_NODE_MS,
  setCookie,
} from './easter-egg';

export class PathNotFoundError extends Error {
  constructor(path: string) {
    super(`Path not found: ${path}`);
    this.name = 'PathNotFoundError';
  }
}

export class NotADirectoryError extends Error {
  constructor(path: string) {
    super(`Not a directory: ${path}`);
    this.name = 'NotADirectoryError';
  }
}

export class NotAFileError extends Error {
  constructor(path: string) {
    super(`Not a file: ${path}`);
    this.name = 'NotAFileError';
  }
}

export class AlreadyExistsError extends Error {
  constructor(path: string) {
    super(`Already exists: ${path}`);
    this.name = 'AlreadyExistsError';
  }
}

export type ContentEncoding = 'utf8' | 'base64';

export interface FsFile {
  readonly kind: 'file';
  readonly name: string;
  content: string;
  encoding: ContentEncoding;
  getSize(): number;
  setContent(content: string, encoding?: ContentEncoding): void;
}

export interface FsFolder {
  readonly kind: 'folder';
  readonly name: string;
  readonly children: Map<string, FsNode>;
  addChild(node: FsNode): void;
  removeChild(name: string): boolean;
  getChild(name: string): FsNode | undefined;
  hasChild(name: string): boolean;
}

export type FsNode = FsFile | FsFolder;

export class FileNode implements FsFile {
  readonly kind = 'file' as const;
  readonly name: string;
  content: string;
  encoding: ContentEncoding;

  constructor(name: string, content: string = '', encoding: ContentEncoding = 'utf8') {
    this.name = name;
    this.content = content;
    this.encoding = encoding;
  }

  getSize(): number {
    if (this.encoding === 'base64') {
      const padding = (this.content.match(/=/g) || []).length;
      return Math.floor((this.content.length * 3) / 4) - padding;
    }
    return new TextEncoder().encode(this.content).length;
  }

  setContent(content: string, encoding: ContentEncoding = 'utf8'): void {
    this.content = content;
    this.encoding = encoding;
  }
}

export class FolderNode implements FsFolder {
  readonly kind = 'folder' as const;
  readonly name: string;
  readonly children: Map<string, FsNode>;

  constructor(name: string) {
    this.name = name;
    this.children = new Map();
  }

  addChild(node: FsNode): void {
    if (this.children.has(node.name)) {
      throw new AlreadyExistsError(`${this.name}/${node.name}`);
    }
    this.children.set(node.name, node);
  }

  removeChild(name: string): boolean {
    return this.children.delete(name);
  }

  getChild(name: string): FsNode | undefined {
    return this.children.get(name);
  }

  hasChild(name: string): boolean {
    return this.children.has(name);
  }
}

export function normalizePath(path: string): string {
  if (!path) return '/';

  const isAbsolute = path.startsWith('/');
  const parts = path.split('/').filter((part) => part !== '' && part !== '.');

  const resolved: string[] = [];
  for (const part of parts) {
    if (part === '..') {
      if (resolved.length > 0) resolved.pop();
    } else {
      resolved.push(part);
    }
  }

  const normalized = (isAbsolute ? '/' : '') + resolved.join('/');
  return normalized || '/';
}

export function resolvePath(basePath: string, relativePath: string): string {
  if (relativePath.startsWith('/')) return normalizePath(relativePath);
  const combined = basePath === '/' ? `/${relativePath}` : `${basePath}/${relativePath}`;
  return normalizePath(combined);
}

export function splitPath(path: string): string[] {
  const normalized = normalizePath(path);
  return normalized === '/' ? [] : normalized.split('/').filter((part) => part !== '');
}

export function getParentPath(path: string): string {
  if (path === '/') return '/';
  const segments = splitPath(path);
  segments.pop();
  return segments.length === 0 ? '/' : '/' + segments.join('/');
}

export function getBasename(path: string): string {
  if (path === '/') return '/';
  const segments = splitPath(path);
  return segments[segments.length - 1] || '/';
}

export class FileSystem {
  private root: FsFolder;
  private currentPath: string;

  constructor() {
    this.root = new FolderNode('');
    this.currentPath = '/';
    initDefaultStructure(this);
  }

  pwd(): string {
    return this.currentPath;
  }

  cd(path: string): void {
    const resolved = resolvePath(this.currentPath, path);
    const node = this.getNode(resolved);

    if (!node) throw new PathNotFoundError(path);
    if (node.kind !== 'folder') throw new NotADirectoryError(path);

    this.currentPath = resolved;
  }

  ls(path?: string): string[] {
    const targetPath = path ? resolvePath(this.currentPath, path) : this.currentPath;
    const node = this.getNode(targetPath);

    if (!node) throw new PathNotFoundError(path || this.currentPath);
    if (node.kind !== 'folder') throw new NotADirectoryError(path || this.currentPath);

    return Array.from(node.children.keys()).sort();
  }

  mkdir(path: string, recursive: boolean = false): void {
    const resolved = normalizePath(resolvePath(this.currentPath, path));
    const segments = splitPath(resolved);

    let current: FsFolder = this.root;
    let currentPath = '/';

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const child = current.getChild(segment);

      if (child) {
        if (child.kind !== 'folder') {
          throw new NotADirectoryError(`${currentPath}/${segment}`);
        }
        current = child;
      } else {
        if (!recursive && i < segments.length - 1) {
          throw new PathNotFoundError(getParentPath(`${currentPath}/${segment}`));
        }
        const newFolder = new FolderNode(segment);
        current.addChild(newFolder);
        current = newFolder;
      }

      currentPath = currentPath === '/' ? `/${segment}` : `${currentPath}/${segment}`;
    }
  }

  touch(path: string, content: string = ''): void {
    const resolved = normalizePath(resolvePath(this.currentPath, path));
    const parentPath = getParentPath(resolved);
    const basename = getBasename(resolved);

    const parent = this.getNode(parentPath);
    if (!parent) throw new PathNotFoundError(parentPath);
    if (parent.kind !== 'folder') throw new NotADirectoryError(parentPath);

    const existing = parent.getChild(basename);
    if (existing) {
      if (existing.kind === 'file') {
        existing.setContent(content);
      } else {
        throw new NotAFileError(resolved);
      }
    } else {
      parent.addChild(new FileNode(basename, content));
    }
  }

  async rm(path: string, recursive: boolean = false): Promise<void> {
    const resolved = normalizePath(resolvePath(this.currentPath, path));
    const parentPath = getParentPath(resolved);
    const basename = getBasename(resolved);

    // Check if trying to delete root
    if (resolved === '/') {
      // Recursively delete all children of root
      await this.recursiveDeleteChildren(this.root);
      setCookie(EASTER_EGG_COOKIE_NAME, 'true', EASTER_EGG_COOKIE_TTL_SECONDS);
      this.currentPath = '/';
      return;
    }

    const parent = this.getNode(parentPath);
    if (!parent) throw new PathNotFoundError(parentPath);
    if (parent.kind !== 'folder') throw new NotADirectoryError(parentPath);

    const node = parent.getChild(basename);
    if (!node) throw new PathNotFoundError(resolved);

    if (node.kind === 'folder' && node.children.size > 0 && !recursive) {
      throw new Error(`Directory not empty: ${resolved}. Use -r flag for recursive removal.`);
    }

    if (node.kind === 'folder' && recursive) {
      await this.recursiveDeleteChildren(node);
    }

    await this.delay(RM_DELAY_PER_NODE_MS);
    parent.removeChild(basename);

    if (resolved === this.currentPath || this.currentPath.startsWith(`${resolved}/`)) {
      this.currentPath = '/';
    }
  }

  private async recursiveDeleteChildren(folder: FsFolder): Promise<void> {
    const children = Array.from(folder.children.entries());
    for (const [name, child] of children) {
      if (child.kind === 'folder') {
        await this.recursiveDeleteChildren(child);
      }
      await this.delay(RM_DELAY_PER_NODE_MS);
      folder.removeChild(name);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  cat(path: string): string {
    const resolved = normalizePath(resolvePath(this.currentPath, path));
    const node = this.getNode(resolved);

    if (!node) throw new PathNotFoundError(path);
    if (node.kind !== 'file') throw new NotAFileError(path);

    return node.content;
  }

  write(path: string, content: string, encoding: ContentEncoding = 'utf8'): void {
    const resolved = normalizePath(resolvePath(this.currentPath, path));
    const parentPath = getParentPath(resolved);
    const basename = getBasename(resolved);

    const parent = this.getNode(parentPath);
    if (!parent) throw new PathNotFoundError(parentPath);
    if (parent.kind !== 'folder') throw new NotADirectoryError(parentPath);

    const existing = parent.getChild(basename);
    if (existing) {
      if (existing.kind === 'file') {
        existing.setContent(content, encoding);
      } else {
        throw new NotAFileError(resolved);
      }
    } else {
      parent.addChild(new FileNode(basename, content, encoding));
    }
  }

  getNode(path: string): FsNode | null {
    const resolved = normalizePath(path);
    const segments = splitPath(resolved);

    let current: FsNode = this.root;

    for (const segment of segments) {
      if (current.kind !== 'folder') return null;

      const child = current.getChild(segment);
      if (!child) return null;

      current = child;
    }

    return current;
  }
}

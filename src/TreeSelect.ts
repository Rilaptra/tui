import { readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { ANSI, c, type KeyPress, useInput, write } from "./core";

/**
 * An internal node of the directory tree.
 */
interface TreeNode {
  /** The entry name (e.g. `"src"`). */
  name: string;
  /** The absolute or root-relative path of the entry. */
  path: string;
  /** Nesting depth; the root node is `0`. */
  depth: number;
  /** Whether this entry is a directory. */
  isDirectory: boolean;
  /** Whether this directory is currently expanded in the view. */
  isExpanded: boolean;
  /** Child nodes (populated lazily on expansion). */
  children?: TreeNode[];
  /** The parent node, used for `Left` navigation. */
  parent?: TreeNode;
}

/**
 * Configuration options for the {@link TreeSelect} prompt.
 */
export interface TreeSelectConfig {
  /** The title displayed at the top of the tree view. */
  title: string;
  /**
   * The directory the tree is rooted at.
   * Defaults to the current working directory.
   */
  rootDir?: string;
  /**
   * The maximum expansion depth. Nodes deeper than this are never expanded.
   * Defaults to `10`.
   */
  maxDepth?: number;
  /**
   * If `true`, only directories are listed — files are filtered out.
   * Defaults to `false`.
   */
  onlyDirectories?: boolean;
  /**
   * If `true`, multiple entries can be checked with `Space` and the result
   * is an array of paths. Defaults to `false` (single selection).
   */
  multiSelect?: boolean;
}

/**
 * An interactive directory tree browser for the CLI.
 *
 * Lazily reads the filesystem and renders an expandable/collapsible tree
 * with vim-friendly navigation, a live path preview in the footer, and
 * optional multi-select with checkboxes.
 *
 * ## Keyboard shortcuts
 *
 * | Key | Action |
 * | --- | --- |
 * | `Up` / `k` | Move the cursor up |
 * | `Down` / `j` | Move the cursor down |
 * | `Right` / `l` | Expand the focused directory |
 * | `Left` / `h` | Collapse the focused directory, or jump to its parent |
 * | `Space` | Toggle selection (multi mode) or pick the entry (single mode) |
 * | `Enter` | Submit (multi mode) or pick a file / toggle a directory (single mode) |
 * | `Escape` | Cancel and resolve to `null` |
 * | `Ctrl+C` | Exit the process |
 *
 * @example
 * ```ts
 * import { TreeSelect } from "@rilaptra/tui";
 *
 * // Single selection — resolves to a path (or null on Escape).
 * const target = await new TreeSelect({
 *   title: "Select a project folder",
 *   onlyDirectories: true,
 * }).run();
 *
 * // Multi selection — resolves to an array of paths.
 * const files = await new TreeSelect({
 *   title: "Select files to digest",
 *   multiSelect: true,
 * }).run();
 * ```
 */
export class TreeSelect {
  private config: TreeSelectConfig;
  private rootNode: TreeNode;

  private flatList: TreeNode[] = [];
  private cursorIndex = 0;
  private scrollOffset = 0;
  private termHeight = process.stdout.rows || 20;
  private lastRenderHeight = 0;

  private selectedPaths = new Set<string>();

  private icons = {
    dirOpen: "📂",
    dirClosed: "📁",
    file: "📄",
    cursor: "❯",
    checked: "☑",
    unchecked: "☐",
  };

  /**
   * Creates a new TreeSelect prompt.
   *
   * @param config - The prompt configuration (see {@link TreeSelectConfig}).
   */
  constructor(config: TreeSelectConfig) {
    this.config = {
      rootDir: process.cwd(),
      maxDepth: 10,
      multiSelect: false,
      ...config,
    };

    this.rootNode = {
      name: basename(this.config.rootDir ?? process.cwd()),
      path: this.config.rootDir ?? process.cwd(),
      depth: 0,
      isDirectory: true,
      isExpanded: true,
    };
  }

  /**
   * Expands a node by reading its children from the filesystem.
   *
   * Uses the synchronous fs API on purpose — asynchronous reads would race
   * with TUI re-renders.
   *
   * @param node - The node to expand.
   */
  private expandNodeSync(node: TreeNode) {
    if (!node.isDirectory || node.children) {
      node.isExpanded = true;
      return;
    }
    // Respect the configured maximum depth.
    if (node.depth >= this.config.maxDepth!) {
      node.children = [];
      node.isExpanded = true;
      return;
    }
    try {
      const entries = readdirSync(node.path, { withFileTypes: true });
      const sorted = entries.sort((a, b) => {
        if (a.isDirectory() === b.isDirectory())
          return a.name.localeCompare(b.name);
        return a.isDirectory() ? -1 : 1;
      });

      node.children = sorted
        .filter((e) => !e.name.startsWith("."))
        .filter((e) => e.isDirectory() || !this.config.onlyDirectories)
        .map((e) => ({
          name: e.name,
          path: join(node.path, e.name),
          depth: node.depth + 1,
          isDirectory: e.isDirectory(),
          isExpanded: false,
          parent: node,
        }));

      node.isExpanded = true;
    } catch (_e) {
      node.children = [];
    }
  }

  /**
   * Collapses an expanded node.
   *
   * @param node - The node to collapse.
   */
  private collapseNode(node: TreeNode) {
    node.isExpanded = false;
  }

  /**
   * Flattens the visible portion of the tree (expanded branches only) into
   * {@link flatList}, which drives rendering and cursor movement.
   */
  private flattenTree() {
    const list: TreeNode[] = [];
    const traverse = (node: TreeNode) => {
      list.push(node);
      if (node.isExpanded && node.children) {
        node.children.forEach(traverse);
      }
    };
    traverse(this.rootNode);
    this.flatList = list;
  }

  /**
   * Starts the prompt and waits for the user to make a selection.
   *
   * @returns In single-select mode, a promise that resolves to the selected
   *          path, or `null` when cancelled with `Escape`. In multi-select
   *          mode, resolves to an array of all checked paths (empty if none
   *          were checked).
   */
  public async run(): Promise<string | string[] | null> {
    this.expandNodeSync(this.rootNode);
    this.flattenTree();
    if (this.flatList.length > 1) this.cursorIndex = 1;

    write(ANSI.HIDE_CURSOR);

    let isFirstRender = true;

    const render = () => {
      this.termHeight = process.stdout.rows || 20;

      if (!isFirstRender) {
        write(`\x1B[${this.lastRenderHeight}A`);
        write(ANSI.CLEAR_DOWN);
      }

      const linesToRender: string[] = [];

      // HEADER
      linesToRender.push(
        `\x1B[2K\r${c.cyan("? ")} ${c.bold(this.config.title)}`,
      );

      let helpText = "  Arrows to Move. Space to Toggle. Enter to Confirm.";
      if (!this.config.multiSelect) {
        helpText = "  Arrows to Move. Space/Enter to Select. Right to Expand.";
      }
      linesToRender.push(`\x1B[2K\r${c.dim(helpText)}`);

      // BODY — keep the cursor row inside the viewport.
      const maxBodyHeight = Math.max(5, this.termHeight - 5);

      if (this.cursorIndex < this.scrollOffset) {
        this.scrollOffset = this.cursorIndex;
      } else if (this.cursorIndex >= this.scrollOffset + maxBodyHeight) {
        this.scrollOffset = this.cursorIndex - maxBodyHeight + 1;
      }
      this.scrollOffset = Math.max(
        0,
        Math.min(this.scrollOffset, this.flatList.length - maxBodyHeight),
      );

      const visibleNodes = this.flatList.slice(
        this.scrollOffset,
        this.scrollOffset + maxBodyHeight,
      );

      visibleNodes.forEach((node, i) => {
        const isFocused = this.scrollOffset + i === this.cursorIndex;
        const indent = "  ".repeat(node.depth);

        const icon = node.isDirectory
          ? node.isExpanded
            ? this.icons.dirOpen
            : this.icons.dirClosed
          : this.icons.file;

        const isChecked =
          this.config.multiSelect && this.selectedPaths.has(node.path);
        const checkbox = this.config.multiSelect
          ? `${isChecked ? c.green(this.icons.checked) : c.dim(this.icons.unchecked)} `
          : "";

        let content = `${checkbox}${icon} ${node.name}`;
        let prefix = "  ";

        if (isFocused) {
          prefix = c.cyan(`${this.icons.cursor} `);
          content = c.cyan(c.bold(content));
        } else {
          content = `${ANSI.RESET}${content}`;
        }

        linesToRender.push(`\x1B[2K\r${indent}${prefix}${content}`);
      });

      // Pad the remaining viewport rows so the layout height stays stable.
      const remainingLines = maxBodyHeight - visibleNodes.length;
      for (let i = 0; i < remainingLines; i++) {
        linesToRender.push("\x1B[2K\r");
      }

      // FOOTER — live preview of the focused node's path.
      const selectedNode = this.flatList[this.cursorIndex];
      let pathInfo = selectedNode ? selectedNode.path : "";
      const maxPathLen = (process.stdout.columns || 80) - 10;

      if (Bun.stringWidth(pathInfo) > maxPathLen) {
        pathInfo = `...${pathInfo.slice(-(maxPathLen - 5))}`;
      }

      linesToRender.push("\x1B[2K\r");
      linesToRender.push(`\x1B[2K\r${c.dim(`Path: ${pathInfo}`)}`);

      write(linesToRender.join("\n"));

      this.lastRenderHeight = linesToRender.length;
      isFirstRender = false;
    };

    render();

    return new Promise((resolve) => {
      const cleanup = useInput((key: KeyPress) => {
        if (key.ctrl && key.name === "c") {
          cleanup();
          write(
            `\x1B[${this.lastRenderHeight}A${ANSI.CLEAR_DOWN}${ANSI.SHOW_CURSOR}\r`,
          );
          process.exit(0);
        }

        if (key.name === "escape") {
          cleanup();
          write(
            `\x1B[${this.lastRenderHeight}A${ANSI.CLEAR_DOWN}${ANSI.SHOW_CURSOR}\r`,
          );
          resolve(null);
          return;
        }

        const currentNode = this.flatList[this.cursorIndex];

        switch (key.name) {
          case "up":
          case "k":
            this.cursorIndex = Math.max(0, this.cursorIndex - 1);
            render();
            break;

          case "down":
          case "j":
            this.cursorIndex = Math.min(
              this.flatList.length - 1,
              this.cursorIndex + 1,
            );
            render();
            break;

          case "space": {
            if (this.config.multiSelect) {
              if (currentNode) {
                if (this.selectedPaths.has(currentNode.path)) {
                  this.selectedPaths.delete(currentNode.path);
                } else {
                  this.selectedPaths.add(currentNode.path);
                }
              }
              render();
            } else {
              cleanup();
              write(
                `\x1B[${this.lastRenderHeight}A${ANSI.CLEAR_DOWN}${ANSI.SHOW_CURSOR}\r`,
              );
              resolve(currentNode.path);
            }
            break;
          }

          case "return":
          case "enter": {
            if (this.config.multiSelect) {
              cleanup();
              write(
                `\x1B[${this.lastRenderHeight}A${ANSI.CLEAR_DOWN}${ANSI.SHOW_CURSOR}\r`,
              );
              resolve(Array.from(this.selectedPaths));
              return;
            }

            if (currentNode.isDirectory) {
              if (!currentNode.isExpanded) {
                this.expandNodeSync(currentNode);
              } else {
                this.collapseNode(currentNode);
              }
              this.flattenTree();
              render();
            } else {
              cleanup();
              write(
                `\x1B[${this.lastRenderHeight}A${ANSI.CLEAR_DOWN}${ANSI.SHOW_CURSOR}\r`,
              );
              resolve(currentNode.path);
            }
            break;
          }

          case "right":
          case "l":
            if (currentNode.isDirectory && !currentNode.isExpanded) {
              this.expandNodeSync(currentNode);
              this.flattenTree();
              render();
            }
            break;

          case "left":
          case "h":
            if (currentNode.isDirectory && currentNode.isExpanded) {
              this.collapseNode(currentNode);
              this.flattenTree();
              render();
            } else if (currentNode.parent) {
              const parentIdx = this.flatList.indexOf(currentNode.parent);
              if (parentIdx !== -1) {
                this.cursorIndex = parentIdx;
                render();
              }
            }
            break;
        }
      });
    });
  }
}

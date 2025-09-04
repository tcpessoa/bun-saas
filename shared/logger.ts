/**
 * Universal Logger - Zero dependencies, works in browser and Node.js
 */

export type LogLevel = 'error' | 'warn' | 'info' | 'debug' | 'trace';

export type OutputFormat = 'pretty' | 'json';

export interface LoggerOptions {
  level?: LogLevel;
  namespace?: string;
  enableColors?: boolean;
  enableTimestamp?: boolean;
  outputFormat?: OutputFormat;
}

export interface LogEntry {
  timestamp?: string;
  level: string;
  namespace?: string;
  message: string;
  [key: string]: any;
}

interface ColorMap {
  error: string;
  warn: string;
  info: string;
  debug: string;
  trace: string;
  reset: string;
  bold: string;
  dim: string;
}

interface LevelMap {
  readonly error: 0;
  readonly warn: 1;
  readonly info: 2;
  readonly debug: 3;
  readonly trace: 4;
}

// Utility type for any serializable data
type Serializable = string | number | boolean | null | undefined | 
  { [key: string]: Serializable } | Serializable[];

export class Logger {
  private readonly level: LogLevel;
  private readonly namespace: string;
  private readonly enableColors: boolean;
  private readonly enableTimestamp: boolean;
  private readonly outputFormat: OutputFormat;
  private readonly colors: Partial<ColorMap>;
  private _timers?: Map<string, number>;
  
  private readonly levels: LevelMap = {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3,
    trace: 4
  } as const;
  
  constructor(options: LoggerOptions = {}) {
    this.level = options.level ?? 'info';
    this.namespace = options.namespace ?? '';
    this.enableColors = options.enableColors ?? true;
    this.enableTimestamp = options.enableTimestamp ?? true;
    this.outputFormat = options.outputFormat ?? 'pretty';
    this.colors = this.setupColors();
  }
  
  private setupColors(): Partial<ColorMap> {
    // Environment detection
    const isNode = typeof process !== 'undefined' && 
                   process.versions && 
                   process.versions.node;
    const isBrowser = typeof window !== 'undefined';
    
    if (isNode) {
      // ANSI colors for Node.js
      return {
        error: '\x1b[31m',   // Red
        warn: '\x1b[33m',    // Yellow
        info: '\x1b[32m',    // Green
        debug: '\x1b[34m',   // Blue
        trace: '\x1b[90m',   // Bright Black (Gray)
        reset: '\x1b[0m',    // Reset
        bold: '\x1b[1m',     // Bold
        dim: '\x1b[2m'       // Dim
      };
    } else if (isBrowser) {
      // CSS colors for browser
      return {
        error: 'color: #ff4757; font-weight: bold',
        warn: 'color: #ffa502; font-weight: bold',
        info: 'color: #2ed573; font-weight: bold',
        debug: 'color: #3742fa; font-weight: bold',
        trace: 'color: #747d8c; font-weight: bold',
        reset: 'color: inherit; font-weight: normal',
        bold: 'font-weight: bold',
        dim: 'color: #747d8c'
      };
    }
    
    return {};
  }
  
  private shouldLog(level: LogLevel): boolean {
    return this.levels[level] <= this.levels[this.level];
  }
  
  private formatMessage(
    level: LogLevel, 
    message: string, 
    meta: Record<string, Serializable> = {}
  ): string {
    const timestamp = this.enableTimestamp ? new Date().toISOString() : undefined;
    const namespace = this.namespace || undefined;
    
    if (this.outputFormat === 'json') {
      const logEntry: LogEntry = {
        timestamp,
        level: level.toUpperCase(),
        namespace,
        message,
        ...meta
      };
      
      // Remove undefined values
      Object.keys(logEntry).forEach(key => {
        if (logEntry[key] === undefined) {
          delete logEntry[key];
        }
      });
      
      return JSON.stringify(logEntry);
    }
    
    // Pretty format
    const parts: string[] = [];
    
    if (timestamp) parts.push(timestamp);
    if (namespace) parts.push(`[${namespace}]`);
    parts.push(`[${level.toUpperCase()}]`);
    parts.push(message);
    
    return parts.join(' ');
  }
  
  private logWithColor(level: LogLevel, message: string, ...meta: any[]): void {
    if (!this.shouldLog(level)) return;
    
    const isBrowser = typeof window !== 'undefined';
    
    if (this.outputFormat === 'json') {
      const formattedMessage = this.formatMessage(level, message);
      console.log(formattedMessage, ...meta);
      return;
    }
    
    // Pretty format with colored level only
    const timestamp = this.enableTimestamp ? new Date().toISOString() : undefined;
    const namespace = this.namespace || undefined;
    
    const parts: string[] = [];
    if (timestamp) parts.push(timestamp);
    if (namespace) parts.push(`[${namespace}]`);
    
    const levelText = `[${level.toUpperCase()}]`;
    const restOfMessage = ` ${message}`;
    
    if (this.enableColors && this.colors[level]) {
      if (isBrowser) {
        // Browser styling - only color the level part
        console.log(
          `${parts.join(' ')}${parts.length > 0 ? ' ' : ''}%c${levelText}%c${restOfMessage}`,
          this.colors[level],
          this.colors.reset || 'color: inherit',
          ...meta
        );
      } else {
        // Node.js ANSI colors - only color the level part
        console.log(
          `${parts.join(' ')}${parts.length > 0 ? ' ' : ''}${this.colors[level]}${levelText}${this.colors.reset}${restOfMessage}`,
          ...meta
        );
      }
    } else {
      // No colors
      console.log(`${parts.join(' ')}${parts.length > 0 ? ' ' : ''}${levelText}${restOfMessage}`, ...meta);
    }
  }
  
  // Main logging methods
  public error(message: string, ...meta: any[]): void {
    this.logWithColor('error', message, ...meta);
  }
  
  public warn(message: string, ...meta: any[]): void {
    this.logWithColor('warn', message, ...meta);
  }
  
  public info(message: string, ...meta: any[]): void {
    this.logWithColor('info', message, ...meta);
  }
  
  public debug(message: string, ...meta: any[]): void {
    this.logWithColor('debug', message, ...meta);
  }
  
  public trace(message: string, ...meta: any[]): void {
    this.logWithColor('trace', message, ...meta);
  }
  
  // Utility methods
  public group(label: string): void {
    if (console.group) {
      console.group(label);
    } else {
      this.info(`--- ${label} ---`);
    }
  }
  
  public groupEnd(): void {
    if (console.groupEnd) {
      console.groupEnd();
    }
  }
  
  public time(label: string): void {
    if (console.time) {
      console.time(label);
    } else {
      if (!this._timers) {
        this._timers = new Map<string, number>();
      }
      this._timers.set(label, Date.now());
    }
  }
  
  public timeEnd(label: string): void {
    if (console.timeEnd) {
      console.timeEnd(label);
    } else if (this._timers?.has(label)) {
      const startTime = this._timers.get(label)!;
      const elapsed = Date.now() - startTime;
      this.info(`${label}: ${elapsed}ms`);
      this._timers.delete(label);
    }
  }
  
  // Create child logger with different namespace
  public child(namespace: string): Logger {
    const childNamespace = this.namespace ? 
      `${this.namespace}:${namespace}` : 
      namespace;
      
    return new Logger({
      level: this.level,
      namespace: childNamespace,
      enableColors: this.enableColors,
      enableTimestamp: this.enableTimestamp,
      outputFormat: this.outputFormat
    });
  }
  
  // Update log level at runtime
  public setLevel(level: LogLevel): void {
    if (this.levels.hasOwnProperty(level)) {
      // TypeScript requires us to use Object.assign for readonly properties
      Object.assign(this, { level });
    } else {
      this.warn(`Invalid log level: ${level}`);
    }
  }
  
  // Getters for current configuration
  public getLevel(): LogLevel {
    return this.level;
  }
  
  public getNamespace(): string {
    return this.namespace;
  }
  
  public isLevelEnabled(level: LogLevel): boolean {
    return this.shouldLog(level);
  }
}

export function createLogger(options: LoggerOptions = {}): Logger {
  return new Logger(options);
}

// Default logger instance
export const logger = createLogger();

// For CommonJS compatibility
declare global {
  interface Window {
    Logger: typeof Logger;
    createLogger: typeof createLogger;
    logger: Logger;
  }
}

if (typeof window !== 'undefined') {
  window.Logger = Logger;
  window.createLogger = createLogger;
  window.logger = logger;
}

export default logger;

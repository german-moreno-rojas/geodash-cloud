const timestamp = () => new Date().toISOString();

export const log   = (...args) => console.log(`[${timestamp()}] [LOG]`,   ...args);
export const error = (...args) => console.error(`[${timestamp()}] [ERROR]`, ...args);
export const info  = (...args) => console.info(`[${timestamp()}] [INFO]`,  ...args);
export const warn  = (...args) => console.warn(`[${timestamp()}] [WARN]`,  ...args);
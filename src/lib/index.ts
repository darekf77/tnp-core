export * from './framework-name';
export * from './lodash.namespace';
export * from './core-imports';
export * from './core-models';
export * from './core-config';
export * from './utils-progress';
export * from './utils';
export * from './utils-etc-hosts';
export * from './utils-exec-proc';
export * from './utils-exec-proc-vscode';
export * from './utils-files-folders';
export * from './utils-network';
export * from './utils-os';
export * from './utils-process';
export * from './utils-process-logger';
export * from './utils-terminal';
export * from './utils-wait-notifier';
export * from './utils-projects';
export * from './start-async'; // deprecated
export * from './start-async-proc';
export * from './utils-time';
export * from './utils-sudo';
export * from './utils-cli';
export * from './utils-json';
export * from './utils-dot-file';
export * from './utils-binary';
export * from './utils-string-regex';
export * from './utils-i18n';
export * from './utils-stdin-stdout-logger';
export * from './utils-md-docs';
export * from './taon-state-machine';
export * from './utils-env';
export * from './utils-jwt';
export * from './utils-http';
export * from './cross-platform-path';
export * from './utils-secret-env';
export * from './utils-passwords';
export * from './utils-temp-folder';
export * from './utils-browser';
export * from './utils-cloudflare';
export * from './utils-crypto';
export * from './decode-encode-env';
// export * from './utils-imports';
export * from './lowdb'; // @backend
export * from './jsonc-parser';
// export * from './json10writer';
export * from './core-cli';
export * from './required-global-npm-packages';
export * from './helpers';
export * from './global-storage';
export * from './global-task-manager';

export * from './constants';
export * from './start-cli'; // @backend
export * from './config';

import type * as ora from 'ora';
export const globalSpinner = {
  get instance(): Pick<
    ora.Ora,
    'start' | 'text' | 'succeed' | 'stop' | 'fail'
  > {
    //#region @backendFunc
    // @ts-ignore
    return global.spinner;
    //#endregion
  },
};

export default {};

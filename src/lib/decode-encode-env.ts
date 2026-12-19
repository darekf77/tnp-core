import { GlobalStorage } from './global-storage';
import { Helpers } from './helpers';
import { UtilsSecretEnv } from './utils-secret-env';

export async function decodeEnv(
  encryptedValue: string | any,
  masterPasswordParam = '',
): Promise<string> {
  if (!encryptedValue || typeof encryptedValue !== 'string') {
    return encryptedValue;
  }
  if (
    encryptedValue.startsWith(UtilsSecretEnv.TAON_ENCRYPTED_START) &&
    encryptedValue.endsWith(UtilsSecretEnv.TAON_ENCRYPTED_END)
  ) {
    let masterKey: string = masterPasswordParam || '';
    try {
      masterKey =
        masterKey ||
        (GlobalStorage.get(UtilsSecretEnv.MASTER_PASS_KEY) as string) ||
        (globalThis[UtilsSecretEnv.MASTER_PASS_KEY] as string) ||
        (process.env[UtilsSecretEnv.MASTER_PASS_KEY] as string);
    } catch (error) {
      Helpers.warn(`Not able to get master key for ${encryptedValue}`);
    }

    if (!masterKey) {
      Helpers.warn(`[taon] No master key to decrypt, returning empty string`);
      return '';
    }

    const payload = encryptedValue.slice(
      UtilsSecretEnv.TAON_ENCRYPTED_START.length,
      -UtilsSecretEnv.TAON_ENCRYPTED_END.length,
    );

    return await UtilsSecretEnv.decrypt(payload, masterKey);
  }
  return encryptedValue;
}

export async function encodeEnv(
  value: string,
  password: string,
): Promise<string> {
  return (
    UtilsSecretEnv.TAON_ENCRYPTED_START +
    (await UtilsSecretEnv.encrypt(value, password)) +
    UtilsSecretEnv.TAON_ENCRYPTED_END
  );
}

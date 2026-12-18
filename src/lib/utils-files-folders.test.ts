import { path } from './core-imports';
import { UtilsFilesFoldersSync } from './utils-files-folders';

describe('UtilsFilesFolders.filterDontCopy', () => {
  const basePath = path.resolve('test-project');
  const destPath = path.resolve('test-project-copy');

  const filter = UtilsFilesFoldersSync.filterDontCopy(
    ['node_modules', '.tnp', '.taon', 'sub-projects/**/node_modules'],
    basePath,
  );

  const shouldCopy = (relativePath: string): boolean => {
    return filter(
      path.join(basePath, relativePath),
      path.join(destPath, relativePath),
    );
  };

  //#region root folder
  it('should allow copying the project root', () => {
    expect(shouldCopy('')).toBe(true);
  });
  //#endregion

  //#region excluded root folders
  it.each([
    'node_modules',
    'node_modules/package.json',
    'node_modules/@angular/core/index.js',
    '.tnp',
    '.tnp/cache/file.json',
    '.taon',
    '.taon/config.json',
  ])('should exclude root path: %s', relativePath => {
    expect(shouldCopy(relativePath)).toBe(false);
  });
  //#endregion

  //#region backward compatibility
  it.each(['.taon-backup', '.tnp-temp', 'node_modules_backup'])(
    'should preserve prefix matching: %s',
    relativePath => {
      expect(shouldCopy(relativePath)).toBe(false);
    },
  );
  //#endregion

  //#region glob patterns
  it.each([
    'sub-projects/node_modules',
    'sub-projects/app1/node_modules',
    'sub-projects/app2/node_modules',
    'sub-projects/app1/libs/node_modules',
    'sub-projects/app1/libs/lib1/node_modules',
    'sub-projects/app1/node_modules/package.json',
    'sub-projects/app1/node_modules/@angular/core/index.js',
    'sub-projects/.hidden/node_modules',
  ])('should exclude glob-matched path: %s', relativePath => {
    expect(shouldCopy(relativePath)).toBe(false);
  });
  //#endregion

  //#region allowed paths
  it.each([
    'src',
    'src/index.ts',
    'package.json',
    'README.md',
    'sub-projects',
    'sub-projects/app1',
    'sub-projects/app1/src/index.ts',
    'sub-projects/app1/package.json',
    'sub-projects/app1/node_modules_backup',
    'sub-projects/app1/.taon',
    'sub-projects/app1/.tnp',
    'src/node_modules',
    'other-projects/app1/node_modules',
  ])('should allow path: %s', relativePath => {
    expect(shouldCopy(relativePath)).toBe(true);
  });
  //#endregion

  //#region global glob pattern
  it('should support excluding node_modules at any depth', () => {
    const globalFilter = UtilsFilesFoldersSync.filterDontCopy(
      ['**/node_modules'],
      basePath,
    );

    const excludedPaths = [
      'node_modules',
      'src/node_modules',
      'sub-projects/app1/node_modules',
      'sub-projects/app1/libs/node_modules',
      'sub-projects/app1/node_modules/package.json',
    ];

    for (const relativePath of excludedPaths) {
      expect(
        globalFilter(
          path.join(basePath, relativePath),
          path.join(destPath, relativePath),
        ),
      ).toBe(false);
    }
  });
  //#endregion

  //#region exact relative paths
  it('should support exact relative folder paths', () => {
    const exactFilter = UtilsFilesFoldersSync.filterDontCopy(
      ['sub-projects/app1/dist'],
      basePath,
    );

    expect(
      exactFilter(
        path.join(basePath, 'sub-projects/app1/dist/index.js'),
        destPath,
      ),
    ).toBe(false);

    expect(
      exactFilter(
        path.join(basePath, 'sub-projects/app2/dist/index.js'),
        destPath,
      ),
    ).toBe(true);
  });
  //#endregion

  //#region empty exclusions
  it('should allow everything when exclusions are empty', () => {
    const emptyFilter = UtilsFilesFoldersSync.filterDontCopy([], basePath);

    expect(
      emptyFilter(path.join(basePath, 'node_modules/package.json'), destPath),
    ).toBe(true);
  });
  //#endregion
});

describe('UtilsFilesFoldersSync.filterOnlyCopy', () => {
  const basePath = path.resolve('test-project');
  const destPath = path.resolve('test-project-copy');

  const filter = UtilsFilesFoldersSync.filterOnlyCopy(
    ['src', 'package.json', '.vscode', 'sub-projects/**/src'],
    basePath,
  );

  const shouldCopy = (relativePath: string): boolean => {
    return filter(
      path.join(basePath, relativePath),
      path.join(destPath, relativePath),
    );
  };

  //#region root folder
  it('should allow copying the project root', () => {
    expect(shouldCopy('')).toBe(true);
  });
  //#endregion

  //#region included root folders and files
  it.each([
    'src',
    'src/index.ts',
    'src/lib/utils.ts',
    'package.json',
    '.vscode',
    '.vscode/settings.json',
    '.vscode/launch.json',
  ])('should include root path: %s', relativePath => {
    expect(shouldCopy(relativePath)).toBe(true);
  });
  //#endregion

  //#region backward compatibility
  it.each([
    'src-backup',
    'src-backup/index.ts',
    '.vscode-backup',
    'package.json.backup',
  ])('should preserve prefix matching: %s', relativePath => {
    expect(shouldCopy(relativePath)).toBe(true);
  });
  //#endregion

  //#region glob patterns
  it.each([
    'sub-projects/src',
    'sub-projects/app1/src',
    'sub-projects/app2/src',
    'sub-projects/app1/src/index.ts',
    'sub-projects/app1/src/lib/utils.ts',
    'sub-projects/app1/libs/lib1/src',
    'sub-projects/app1/libs/lib1/src/index.ts',
    'sub-projects/.hidden/src/index.ts',
  ])('should include glob-matched path: %s', relativePath => {
    expect(shouldCopy(relativePath)).toBe(true);
  });
  //#endregion

  //#region parent directory traversal
  it.each([
    'sub-projects',
    'sub-projects/app1',
    'sub-projects/app1/libs',
    'sub-projects/app1/libs/lib1',
  ])('should allow parent directory: %s', relativePath => {
    expect(shouldCopy(relativePath)).toBe(true);
  });
  //#endregion

  //#region excluded paths
  it.each([
    'node_modules',
    'node_modules/package.json',
    '.tnp',
    '.taon',
    'dist',
    'dist/index.js',
    'README.md',
    'angular.json',
    'other-projects',
    'other-projects/app1/src',
    'other-projects/app1/src/index.ts',
  ])('should exclude path: %s', relativePath => {
    expect(shouldCopy(relativePath)).toBe(false);
  });
  //#endregion

  //#region exact relative paths
  it('should support exact relative folder paths', () => {
    const exactFilter = UtilsFilesFoldersSync.filterOnlyCopy(
      ['sub-projects/app1/dist'],
      basePath,
    );

    const check = (relativePath: string): boolean =>
      exactFilter(path.join(basePath, relativePath), destPath);

    expect(check('sub-projects')).toBe(true);
    expect(check('sub-projects/app1')).toBe(true);
    expect(check('sub-projects/app1/dist')).toBe(true);
    expect(check('sub-projects/app1/dist/index.js')).toBe(true);

    expect(check('sub-projects/app1/src')).toBe(false);
    expect(check('sub-projects/app2')).toBe(false);
    expect(check('sub-projects/app2/dist')).toBe(false);
  });
  //#endregion

  //#region empty inclusions
  it('should only allow the root when inclusions are empty', () => {
    const emptyFilter = UtilsFilesFoldersSync.filterOnlyCopy([], basePath);

    expect(emptyFilter(basePath, destPath)).toBe(true);

    expect(emptyFilter(path.join(basePath, 'src/index.ts'), destPath)).toBe(
      false,
    );
  });
  //#endregion
});

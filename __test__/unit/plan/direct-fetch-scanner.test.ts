import * as fs from 'fs';
import * as path from 'path';

describe('Feature: modulo-3-3-frontend-gating, Scanner de fetch direto e verificação de dependências', () => {
  const WHITELIST = new Set([
    'hooks/useSecureFetch.ts',
    'components/protected-route.tsx',
    'app/login/page.tsx',
    'contexts/auth-context.tsx',
    'app/cadastro/page.tsx',
    'app/primeiro-acesso/page.tsx',
    'app/validar/page.tsx',
    'source/view/components/neckbook/MunicipioFormDialog.tsx',
    'hooks/term.ts',
    'contexts/notification-context.tsx',
    'app/perfil/page.tsx',
    'components/perfil/mfa-security-section.tsx',
    'source/infrastructure/privacy/PrivacyRepository.ts',
    'app/usuarios/page.tsx',
    'components/usuario/cadastro-modal.tsx',
  ]);

  const ROOT = path.resolve(__dirname, '../../..');

  function scanDir(dir: string, fileList: string[] = []): string[] {
    const fullPath = path.join(ROOT, dir);
    if (!fs.existsSync(fullPath)) return fileList;

    const entries = fs.readdirSync(fullPath, { withFileTypes: true });
    for (const entry of entries) {
      const relPath = path.posix.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && entry.name !== '.next' && entry.name !== '__test__') {
          scanDir(relPath, fileList);
        }
      } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
        fileList.push(relPath);
      }
    }
    return fileList;
  }

  test('axios não deve estar presente no package.json', () => {
    const pkgPath = path.join(ROOT, 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

    const deps = Object.keys(pkg.dependencies || {});
    const devDeps = Object.keys(pkg.devDependencies || {});

    expect(deps).not.toContain('axios');
    expect(devDeps).not.toContain('axios');
  });

  test('não deve haver fetch( direto fora da whitelist de legítimos', () => {
    const dirsToScan = ['app', 'components', 'hooks', 'contexts', 'source'];
    const allFiles: string[] = [];
    for (const d of dirsToScan) {
      scanDir(d, allFiles);
    }

    const violations: { file: string; line: number; text: string }[] = [];

    // Regex to match direct fetch( but avoid secureFetch(
    const fetchRegex = /(?<![a-zA-Z0-9_$.])fetch\s*\(/;

    for (const relFile of allFiles) {
      if (WHITELIST.has(relFile)) continue;

      const fullPath = path.join(ROOT, relFile);
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');

      lines.forEach((lineText, idx) => {
        // Exclude comments or safe patterns
        const trimmed = lineText.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;

        if (fetchRegex.test(lineText)) {
          violations.push({
            file: relFile,
            line: idx + 1,
            text: trimmed,
          });
        }
      });
    }

    if (violations.length > 0) {
      console.error('Violations found:', violations);
    }
    expect(violations).toEqual([]);
  });
});

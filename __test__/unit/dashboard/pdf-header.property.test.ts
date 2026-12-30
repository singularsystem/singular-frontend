import fc from 'fast-check';
import { escapeHtml, getDashboardPdfHeader } from '@/source/view-model/dashboard/pdf';
import { allPlans, dashboardFiltersArb, sampleRoles } from '../helpers/planGenerators';
import { PUBLIC_PDF_HEADER_FIELDS_BASELINE } from './pdf-public-baseline.fixture';

describe('Feature: modulo-3-3b-dashboard-por-plano, Property 8: O cabeçalho do PDF depende do plano', () => {
  // Validates: Requirements 5.5, 5.6, 5.7, 5.8
  test('Property 8: Público/Admin mantêm geografia e planos privados identificam titular/escola com HTML escapado', () => {
    const ownerArb = fc.option(
      fc.oneof(
        fc.constant('<script>alert("xss")</script> & \'Diretoria\''),
        fc.constant('Maria & João <Colégio>'),
        fc.string({ minLength: 1, maxLength: 40 }),
      ),
      { nil: undefined },
    );

    fc.assert(
      fc.property(
        fc.constantFrom(...allPlans),
        fc.subarray(sampleRoles),
        dashboardFiltersArb,
        ownerArb,
        fc.string({ minLength: 1, maxLength: 30 }),
        (planType, roles, filters, ownerName, userFullName) => {
          const fields = getDashboardPdfHeader(planType, roles, filters, ownerName, {
            schoolLabel: filters.schoolID ?? 'Todas',
            userFullName,
          });
          const labels = fields.map((f) => f.label);

          const isAdmin = roles.some((r) => r.toLowerCase() === 'admin');
          const isLegacy = isAdmin || !planType || planType === 'Publico';

          if (isLegacy) {
            expect(labels).toEqual([...PUBLIC_PDF_HEADER_FIELDS_BASELINE]);
            expect(labels).toContain('Estado');
            expect(labels).toContain('Município');
            expect(labels).toContain('Escola');
            return;
          }

          expect(labels).not.toContain('Estado');
          expect(labels).not.toContain('Município');

          const expectedOwner =
            (ownerName && ownerName.trim()) || userFullName.trim() || '-';

          if (planType === 'Empresa') {
            expect(labels[0]).toBe('Escola');
            expect(fields[0].value).toBe(escapeHtml(expectedOwner));
          } else {
            expect(labels).not.toContain('Escola');
            expect(labels[0]).toBe('Responsável');
            expect(fields[0].value).toBe(escapeHtml(expectedOwner));
          }

          // Nenhum caractere HTML bruto escapa sem escaping nos valores
          for (const field of fields) {
            expect(field.value).toBe(escapeHtml(field.rawValue));
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});

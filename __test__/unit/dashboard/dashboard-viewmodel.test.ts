import React from "react";
import { renderHook, act } from "@testing-library/react";
import type { DashBoardFilters } from "@/lib/constants";
import type { IDashboardRepository } from "@/source/model/repositories/dashboard/IDashboardRepository";
import type { ILocationRepository } from "@/source/model/repositories/ILocationRepository";
import type { ISchoolRepository } from "@/source/model/repositories/ISchoolRepository";
import { DashboardViewModel } from "@/source/view-model/dashboard/DashboardViewModel";
import { getDashboardVisibility } from "@/source/view-model/dashboard/getDashboardVisibility";
import { useDashboard } from "@/source/view/hooks/dashboard/useDashboard";
import type { AuthUser } from "@/types/usuario";
import { createCompleteDashboardSummary } from "../helpers/planGenerators";

let mockAuthState: { user: AuthUser | null; isLoading: boolean } = {
  user: null,
  isLoading: true,
};

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => ({
    ...mockAuthState,
    token: "fake-token",
    logout: jest.fn(),
  }),
}));

const mockSecureFetch = jest.fn().mockResolvedValue({
  ok: true,
  json: async () => ({ success: true, data: createCompleteDashboardSummary() }),
});

jest.mock("@/hooks/useSecureFetch", () => ({
  useSecureFetch: () => ({
    secureFetch: mockSecureFetch,
  }),
}));

function makeRepos() {
  const getDashboardStatistics = jest.fn().mockResolvedValue(createCompleteDashboardSummary());
  const upsertMunicipalityStudentTarget = jest.fn().mockResolvedValue(undefined);
  const getCitiesByUf = jest.fn().mockResolvedValue([{ id: 1, nome: "Piripiri" }]);
  const getSchoolsByCity = jest.fn().mockResolvedValue([
    { id: "sch-1", name: "Escola Alfa", city: "Piripiri", state: "PI" },
  ]);

  const dashboardRepo: IDashboardRepository = {
    getDashboardStatistics,
    upsertMunicipalityStudentTarget,
  };
  const locationRepo: ILocationRepository = {
    getCitiesByUf,
  };
  const schoolRepo: ISchoolRepository = {
    getSchoolsByCity,
  };

  return {
    dashboardRepo,
    locationRepo,
    schoolRepo,
    getDashboardStatistics,
    getCitiesByUf,
    getSchoolsByCity,
  };
}

describe("DashboardViewModel e useDashboard por plano", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test.each(["Standard", "Golden", "Empresa"] as const)(
    "não consulta repositórios de cidades e escolas nem envia filtros geográficos no plano %s",
    async (planType) => {
      const { dashboardRepo, locationRepo, schoolRepo, getDashboardStatistics, getCitiesByUf, getSchoolsByCity } =
        makeRepos();

      const vm = new DashboardViewModel(dashboardRepo, locationRepo, schoolRepo);
      const vis = getDashboardVisibility(planType, ["Teacher"]);

      vm.restoreStateFromSession({
        state: "PI",
        city: "Piripiri",
        schoolID: "sch-1",
        sex: "Feminino",
      } as DashBoardFilters);

      await vm.initialize(vis);
      await vm.loadCities("PI");
      await vm.loadSchools("Piripiri", "PI");
      vm.updateFilter("state", "SP");
      vm.updateFilter("city", "Campinas");
      vm.updateFilter("schoolID", "sch-2");

      expect(getCitiesByUf).not.toHaveBeenCalled();
      expect(getSchoolsByCity).not.toHaveBeenCalled();
      expect(getDashboardStatistics).toHaveBeenCalled();
      for (const call of getDashboardStatistics.mock.calls) {
        const sentFilters = call[0] as DashBoardFilters;
        expect(sentFilters.state).toBeUndefined();
        expect(sentFilters.city).toBeUndefined();
        expect(sentFilters.schoolID).toBeUndefined();
        expect(sentFilters.sex).toBe("Feminino");
      }
    },
  );

  test("consulta cidades e escolas normalmente para Plano Público e Admin", async () => {
    for (const [planType, roles] of [
      ["Publico", ["Secretary"]],
      [undefined, ["Admin"]],
    ] as const) {
      const { dashboardRepo, locationRepo, schoolRepo, getDashboardStatistics, getCitiesByUf, getSchoolsByCity } =
        makeRepos();

      const vm = new DashboardViewModel(dashboardRepo, locationRepo, schoolRepo);
      const vis = getDashboardVisibility(planType, roles);

      vm.restoreStateFromSession({ state: "PI", city: "Piripiri", schoolID: "sch-1" });
      await vm.initialize(vis);

      expect(getCitiesByUf).toHaveBeenCalledWith("PI");
      expect(getSchoolsByCity).toHaveBeenCalledWith("Piripiri", "PI");
      expect(getDashboardStatistics).toHaveBeenCalledWith(
        expect.objectContaining({ state: "PI", city: "Piripiri", schoolID: "sch-1" }),
        expect.anything(),
      );
    }
  });

  test("aba salva inexistente no plano (reports em Standard) cai em overview", async () => {
    const { dashboardRepo, locationRepo, schoolRepo } = makeRepos();
    const vm = new DashboardViewModel(dashboardRepo, locationRepo, schoolRepo);

    vm.setActiveTab("reports");
    expect(vm.getState().activeTab).toBe("reports");

    await vm.initialize(getDashboardVisibility("Standard", ["Teacher"]));
    expect(vm.getState().activeTab).toBe("overview");

    vm.setActiveTab("reports");
    expect(vm.getState().activeTab).toBe("overview");
  });

  test("useDashboard não dispara nenhuma consulta antes de isResolved", async () => {
    mockSecureFetch.mockClear();
    mockAuthState = { user: null, isLoading: true };

    const { result, rerender } = renderHook(() => useDashboard());
    expect(result.current.isResolved).toBe(false);
    expect(mockSecureFetch).not.toHaveBeenCalled();

    mockAuthState = {
      user: {
        id: "u-std",
        userName: "std",
        fullName: "Prof Standard",
        email: "std@test.com",
        roles: ["Teacher"],
        state: "",
        city: "",
        schoolID: null,
        schoolName: "",
        dateOfBirth: "1990-01-01",
        sex: "Feminino",
        age: 36,
        address: "",
        lastLogin: null,
        status: "Active",
        mustChangePassword: false,
        localLastLogin: "",
        formattedDateOfBirth: "01/01/1990",
        planType: "Standard",
        planStatus: "Active",
      },
      isLoading: false,
    };

    await act(async () => {
      rerender();
    });

    expect(result.current.isResolved).toBe(true);
    expect(mockSecureFetch).toHaveBeenCalledTimes(1);
  });
});

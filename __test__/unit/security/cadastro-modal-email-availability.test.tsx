import React from "react";
import { render, fireEvent, act, screen } from "@testing-library/react";
import { CadastroUsuarioModal } from "@/components/usuario/cadastro-modal";
import type { FormDataType } from "@/types/usuario";

const mockAuthValue = {
  user: {
    id: "admin-1",
    roles: ["Admin"],
    state: "SP",
    city: "São Paulo",
  },
  token: "jwt-fase2-teste",
};

const mockCitiesResult = {
  cities: [],
  error: null,
  loading: false,
};

const mockSchoolsResult = {
  schools: [],
  loading: false,
  error: null,
};

const mockToastValue = {
  toast: jest.fn(),
};

jest.mock("@/contexts/auth-context", () => ({
  useAuth: () => mockAuthValue,
}));

jest.mock("@/hooks/useFetchCitiesByUf", () => ({
  useFetchCitiesByUf: () => mockCitiesResult,
}));

jest.mock("@/hooks/useFetchSchools", () => ({
  useFetchSchoolsByCity: () => mockSchoolsResult,
}));

jest.mock("@/components/ui/use-toast", () => ({
  useToast: () => mockToastValue,
}));

describe("Fase 2 — CadastroUsuarioModal email-availability autenticado", () => {
  const originalFetch = global.fetch;
  const originalApiUrl = process.env.NEXT_PUBLIC_API_URL;

  beforeEach(() => {
    jest.useFakeTimers();
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:5000";
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: { available: true } }),
    }) as jest.Mock;
  });

  afterEach(() => {
    jest.useRealTimers();
    global.fetch = originalFetch;
    process.env.NEXT_PUBLIC_API_URL = originalApiUrl;
  });

  it("envia header Authorization Bearer ao consultar /api/v1/users/email-availability", async () => {
    const Wrapper = () => {
      const [formData, setFormData] = React.useState<FormDataType>({
        fullName: "",
        email: "",
        password: "user123!",
        confirmPassword: "user123!",
        sex: "",
        phoneNumber: "",
        dateOfBirth: "",
        address: "",
        state: "",
        city: "",
        type: "",
        schoolID: "",
      });

      return (
        <CadastroUsuarioModal
          open={true}
          onOpenChange={jest.fn()}
          onSave={jest.fn()}
          formData={formData}
          setFormData={setFormData}
        />
      );
    };

    render(<Wrapper />);
    const emailInput = screen.getByPlaceholderText("seu.email@exemplo.com");

    fireEvent.change(emailInput, {
      target: { value: "teste@singularsystem.com.br" },
    });

    await act(async () => {
      jest.advanceTimersByTime(550);
    });

    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:5000/api/v1/users/email-availability?email=teste%40singularsystem.com.br",
      expect.objectContaining({
        headers: {
          Authorization: "Bearer jwt-fase2-teste",
        },
      }),
    );
  });
});

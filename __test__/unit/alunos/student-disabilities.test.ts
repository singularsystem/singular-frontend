import { AlunoAdapter } from "@/source/infrastructure/alunos/AlunoAdapter";
import {
  STUDENT_DISABILITY_OPTIONS,
  STUDENT_DISORDER_OPTIONS,
} from "@/source/model/entities/alunos/AlunoEntity";

describe("Student disabilities, disorders and document signing metadata", () => {
  it("matches exact backend enum display names", () => {
    expect(STUDENT_DISABILITY_OPTIONS).toEqual([
      "TEA (Transtorno do Espectro Autista)",
      "Deficiência Intelectual",
      "Deficiência Física",
      "Surdez",
      "Baixa Visão",
    ]);

    expect(STUDENT_DISORDER_OPTIONS).toEqual([
      "Dislexia",
      "Disgrafia",
      "Disortografia",
      "Discalculia",
      "Apraxia de Fala",
      "TDAH (Transtorno de Déficit de Atenção e Hiperatividade)",
    ]);
  });

  it("maps disabilities, disorders and registrationType in AlunoAdapter.toEntity", () => {
    const entity = AlunoAdapter.toEntity({
      id: "st-1",
      fullName: "Aluno Teste",
      dateOfBirth: "2015-04-10",
      sex: "Masculino",
      registrationType: "AEE",
      disabilities: ["TEA (Transtorno do Espectro Autista)"],
      disorders: ["Dislexia"],
    });

    expect(entity.registrationType).toBe("AEE");
    expect(entity.disabilities).toEqual(["TEA (Transtorno do Espectro Autista)"]);
    expect(entity.disorders).toEqual(["Dislexia"]);
  });

  it("maps signing metadata in AlunoAdapter.toDocument", () => {
    const doc = AlunoAdapter.toDocument({
      id: "doc-1",
      documentType: "PEI",
      createdAt: "2026-12-28T10:00:00Z",
      isSignable: true,
      documentStatus: "Pendente",
      isSigned: false,
      isSignedByCurrentUser: false,
      canCurrentUserSign: true,
      signUrl: "https://sign.example/doc-1",
      documentToken: "tok-1",
    });

    expect(doc.isSignable).toBe(true);
    expect(doc.isSigned).toBe(false);
    expect(doc.canCurrentUserSign).toBe(true);
    expect(doc.signUrl).toBe("https://sign.example/doc-1");
    expect(doc.documentToken).toBe("tok-1");
  });
});

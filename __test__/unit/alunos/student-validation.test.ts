import {
  isValidCPF,
  isValidSUSCard,
  validateBirthDate,
  validateStudentForm,
  getTodayLocalDateString,
} from "@/source/model/entities/alunos/AlunoEntity";

describe("Student validation helpers", () => {
  test("validates CPF properly", () => {
    expect(isValidCPF("529.982.247-25")).toBe(true);
    expect(isValidCPF("111.444.777-35")).toBe(true);
    expect(isValidCPF("000.000.000-00")).toBe(false);
    expect(isValidCPF("111.111.111-11")).toBe(false);
    expect(isValidCPF("123.456.789-00")).toBe(false);
    expect(isValidCPF("123")).toBe(false);
  });

  test("validates Cartão SUS (CNS) properly", () => {
    expect(isValidSUSCard("100 0000 0000 0007")).toBe(true);
    expect(isValidSUSCard("100000000060018")).toBe(true);
    expect(isValidSUSCard("200000000010009")).toBe(true);
    expect(isValidSUSCard("700000000000005")).toBe(true);
    expect(isValidSUSCard("800000000000001")).toBe(true);
    expect(isValidSUSCard("900000000000008")).toBe(true);
    expect(isValidSUSCard("123")).toBe(false);
    expect(isValidSUSCard("000 0000 0000 0000")).toBe(false);
    expect(isValidSUSCard("300000000000000")).toBe(false);
    expect(isValidSUSCard("700000000000001")).toBe(false);
  });

  test("rejects future birth dates and allows today or past", () => {
    expect(validateBirthDate("2015-05-10")).toBeNull();
    expect(validateBirthDate(getTodayLocalDateString())).toBeNull();
    expect(validateBirthDate("2099-01-01")).toMatch(/futuro/i);
    expect(validateBirthDate("1899-12-31")).toMatch(/inválida/i);
    expect(validateBirthDate("")).toMatch(/obrigatória/i);
  });

  test("validateStudentForm allows empty optional CPF/SUS and rejects invalid values", () => {
    expect(
      validateStudentForm({
        dateOfBirth: "2016-04-20",
        cpf: "",
        susCard: "",
      }),
    ).toEqual({});

    const errors = validateStudentForm({
      dateOfBirth: "2099-05-01",
      cpf: "000.000.000-00",
      susCard: "123",
    });
    expect(errors.dateOfBirth).toBeDefined();
    expect(errors.cpf).toBeDefined();
    expect(errors.susCard).toBeDefined();
  });

  test("validateStudentForm with requireAllFields enforces required fields without school when requireSchool is false", () => {
    const errors = validateStudentForm({}, { requireAllFields: true, requireSchool: false });

    expect(errors.fullName).toBeDefined();
    expect(errors.sex).toBeDefined();
    expect(errors.nameOfPersonResponsible).toBeDefined();
    expect(errors.state).toBeDefined();
    expect(errors.city).toBeDefined();
    expect(errors.address).toBeDefined();
    expect(errors.skinColor).toBeDefined();
    expect(errors.maritalStatusParents).toBeDefined();
    expect(errors.serie).toBeDefined();
    expect(errors.dateOfBirth).toBeDefined();

    expect(errors.schoolState).toBeUndefined();
    expect(errors.schoolCity).toBeUndefined();
    expect(errors.schoolName).toBeUndefined();
  });

  test("validateStudentForm with requireAllFields and requireSchool also enforces school fields", () => {
    const errors = validateStudentForm({}, { requireAllFields: true, requireSchool: true });

    expect(errors.schoolState).toBeDefined();
    expect(errors.schoolCity).toBeDefined();
    expect(errors.schoolName).toBeDefined();
  });

  test("validateStudentForm accepts a complete valid student payload", () => {
    const errors = validateStudentForm(
      {
        fullName: "Ana Clara Souza",
        dateOfBirth: "2014-08-12",
        sex: "Feminino",
        nameOfPersonResponsible: "Maria Souza",
        state: "SP",
        city: "São Paulo",
        address: "Rua Exemplo, 100",
        skinColor: "Parda",
        maritalStatusParents: "Casados",
        serie: "5º Ano",
        schoolState: "SP",
        schoolCity: "São Paulo",
        schoolName: "Escola Municipal Modelo",
        cpf: "",
        susCard: "",
      },
      { requireAllFields: true, requireSchool: true },
    );

    expect(errors).toEqual({});
  });
});

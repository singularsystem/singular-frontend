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
});

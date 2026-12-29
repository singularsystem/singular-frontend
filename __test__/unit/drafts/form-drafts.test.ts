import {
  clearDraft,
  listUserDrafts,
  loadDraft,
  saveDraft,
} from "@/lib/form-drafts";

describe("form-drafts localStorage persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("saves, loads, lists and clears drafts scoped by user and type", () => {
    saveDraft(
      "paee-portage",
      "user-1",
      "student-a",
      { faixaSelecionada: "7-mais", currentIndex: 12, responses: { 1: { response: "Sim", category: "Socialização" } } },
      { studentName: "Ana", subtitle: "Portage • 7+ anos", answeredCount: 1, totalCount: 67 },
    );

    const loaded = loadDraft<{ currentIndex: number }>("paee-portage", "user-1", "student-a");
    expect(loaded).not.toBeNull();
    expect(loaded?.payload.currentIndex).toBe(12);
    expect(loaded?.answeredCount).toBe(1);

    expect(listUserDrafts("paee-portage", "user-1")).toHaveLength(1);
    expect(listUserDrafts("paee-portage", "user-2")).toHaveLength(0);
    expect(listUserDrafts("pei", "user-1")).toHaveLength(0);

    clearDraft("paee-portage", "user-1", "student-a");
    expect(loadDraft("paee-portage", "user-1", "student-a")).toBeNull();
    expect(listUserDrafts("paee-portage", "user-1")).toHaveLength(0);
  });
});

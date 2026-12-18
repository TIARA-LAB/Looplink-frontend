import {
  buildSearchDictionary,
  correctSearchQuery,
  damerauLevenshtein,
  matchesFuzzyText,
} from "../fuzzySearch";

describe("fuzzySearch", () => {
  it("computes damerau-levenshtein distance with transpositions", () => {
    expect(damerauLevenshtein("plastic", "plastci")).toBe(1);
    expect(damerauLevenshtein("collection", "colection")).toBe(1);
    expect(damerauLevenshtein("aluminum", "aluminm")).toBe(1);
  });

  it("corrects misspelled search words using the dictionary", () => {
    const dict = buildSearchDictionary(["Clean sorted PET flakes", "Ikeja Weighbridge"]);
    const res = correctSearchQuery("plastci botles", dict);
    expect(res.wasCorrected).toBe(true);
    expect(res.correctedQuery).toBe("plastic bottles");
  });

  it("does not alter valid exact or prefix words", () => {
    const dict = buildSearchDictionary(["Clean sorted PET flakes"]);
    const res = correctSearchQuery("plastic", dict);
    expect(res.wasCorrected).toBe(false);
    expect(res.correctedQuery).toBe("plastic");
  });

  it("matches target text even with typos", () => {
    expect(matchesFuzzyText("Clean sorted PET flakes in Ikeja", "flaks")).toBe(true);
    expect(matchesFuzzyText("Aluminum Beverage Cans", "aluminm")).toBe(true);
    expect(matchesFuzzyText("Aluminum Beverage Cans", "cardboard")).toBe(false);
  });
});

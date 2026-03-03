const { TsJestTransformer } = require("ts-jest");

const tsJest = new TsJestTransformer({
  tsconfig: "tsconfig.json",
  useESM: false,
});

module.exports = {
  process(sourceText, sourcePath, options) {
    const cleaned = sourceText.replace(/import\.meta\.env/g, "process.env");
    return tsJest.process(cleaned, sourcePath, options);
  },
  getCacheKey(sourceText, sourcePath, options) {
    return tsJest.getCacheKey(sourceText, sourcePath, options);
  },
};

const { TsJestTransformer } = require('ts-jest')

const transformer = new TsJestTransformer({
  tsconfig: 'tsconfig.jest.json',
  diagnostics: { ignoreCodes: ['TS2307', 'TS2339', 'TS1343'] },
})

module.exports = {
  process(sourceText, sourcePath, options) {
    const preprocessed = sourceText.replace(
      /import\.meta\.env\.(\w+)/g,
      "(process.env.$1 || '')",
    )
    return transformer.process(preprocessed, sourcePath, options)
  },
  getCacheKey(sourceText, sourcePath, options) {
    return transformer.getCacheKey(sourceText, sourcePath, options)
  },
}

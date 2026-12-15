const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  slug: { type: String, required: true, lowercase: true, trim: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  officialWebsite: { type: String, default: null, match: /^https:\/\/[^\s/]+(?:\/[^\s]*)?$/ },
  logoPath: { type: String, default: null, match: /^\/company-logos\/[a-z0-9-]+\.(?:svg|webp|png)$/ },
  aliases: { type: [String], default: [] },
  sourceReference: { type: String, required: true, maxlength: 500 },
}, { timestamps: true, strict: 'throw' });

companySchema.index({ slug: 1 }, { unique: true });
companySchema.index({ aliases: 1 });

module.exports = mongoose.model('Company', companySchema);

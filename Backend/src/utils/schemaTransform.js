/**
 * Normalizes Mongoose JSON output so `_id` is exposed as `id`,
 * `__v` is omitted, and optional sensitive fields are stripped.
 */
function applyToJSON(schema, { omitFields = [] } = {}) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_, ret) => {
      if (ret._id) {
        ret.id = ret._id.toString();
        delete ret._id;
      }
      omitFields.forEach((field) => {
        delete ret[field];
      });
      return ret;
    }
  });
}

module.exports = applyToJSON;

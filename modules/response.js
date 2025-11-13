/**
 * Created by karurosu on 28/4/15.
 *
 * Used to generate responses
 */


module.exports = {
    success: function(data, warnings) {
        if (warnings === undefined) {
            warnings = [];
        }
        return {
            "status": "success",
            "errors": [],
            "warnings": warnings,
            data: data
        }
    },
    error: function(errors, warnings) {
        if (warnings === undefined) {
            warnings = [];
        }
        if (errors === undefined) {
            errors = [];
        }
        return {
            "status": "error",
            "errors": errors,
            "warnings": warnings,
            data: {}
        }
    }
};
/**
 * Created by karurosu on 21/4/15.
 * A simple in memory database for key->value storage, associated to object IDs (documents)
 */
var storage = {};

module.exports = {
    new: function(docID) {
        storage[docID] = {};
    },
    set: function(docID, key, value) {
        if (!storage.hasOwnProperty(docID)) {
            return null;
        }
        storage[docID][key] = value;
    },
    get: function(docID, key) {
        if (!storage.hasOwnProperty(docID)) {
            return null;
        }
        if (!storage[docID].hasOwnProperty(key)) {
            return null;
        }
        return storage[docID][key];
    },
    store: function(docID, data) {
        storage[docID] = data;
    },
    retrieve: function(docID) {
        if (!storage.hasOwnProperty(docID)) {
            return null;
        }
        return storage[docID];
    }
};
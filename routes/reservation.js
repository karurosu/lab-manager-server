/**
 * Created by karurosu on 3/5/15.
 */
var express = require('express');
var response = require('../modules/response');
var storage = require('../modules/storage');
var reservations = require('../modules/reservations');
var router = express.Router();

router.get('/:id', function(req, res, next) {
    var id = req.params.id;

    var reservations = storage.retrieve("reservation");
    var found = null;

    Object.keys(reservations).forEach(function(host){
        reservations[host].forEach(function(reserv) {
            if (reserv.id == id) {
                found = reserv;
            }
        });
    });

    if (!found) {
        res.json(response.error(["cannot find reservation"]));
        return;
    }

    res.json(response.success(found));
});

router.delete('/:id',  function(req, res, next) {
    var id = req.params.id;
    var reservations = storage.retrieve("reservation");
    var found = null;

    Object.keys(reservations).forEach(function(host){
        var newreservs = [];
        reservations[host].forEach(function(reserv) {
            if (reserv.id == id) {
                found = reserv;
            } else {
                newreservs.push(reserv);
            }
        });
        reservations[host] = newreservs;
    });

    if (!found) {
        res.json(response.error(["cannot find reservation"]));
        return;
    }

    res.json(response.success());
});

module.exports = router;
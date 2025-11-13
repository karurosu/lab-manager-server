var express = require('express');
var response = require('../modules/response');
var storage = require('../modules/storage');
var reservations = require('../modules/reservations');
var router = express.Router();


router.post('/add', function(req, res, next) {
    var body = req.body;
    if (!body.hasOwnProperty("hostname") || !body.hasOwnProperty("ip")) {
        res.json(response.error(["Invalid parameters"]));
        return;
    }

    storage.set("client", body["hostname"], {
        "hostname": body["hostname"],
        "ip": body["ip"]
    });

    res.json(response.success(
        {
            'identifier':body["hostname"]
        }
    ));
});

router.get('/all', function(req, res, next) {
    var clients = storage.retrieve("client");
    var result = {};
    Object.keys(clients).forEach(function(id){
        result[id] = clients[id]["ip"];
    });
    res.json(response.success(result));
});

router.get('/:id/reservations', function(req, res, next) {
    var id = req.params.id;
    var client = storage.get("client", id);

    if (client == null) {
        res.json(response.error(["unknown client id"]));
        return;
    }

    var revs = reservations.listForUser(id);
    var out = [];

    revs.forEach(function(res){
        out.push({
            'identifier': res.id,
            "host":res.host,
            "start":res.start_date,
            "end":res.end_date
        });
    });

    res.json(response.success(out));
});

module.exports = router;

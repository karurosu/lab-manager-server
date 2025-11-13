/**
 * Created by karurosu on 28/4/15.
 */
var express = require('express');
var router = express.Router();
var response = require('../modules/response');
var storage = require('../modules/storage');
var reservations = require('../modules/reservations');

router.post('/add', function(req, res, next) {
    var body = req.body;
    if (!body.hasOwnProperty("hostname") || !body.hasOwnProperty("ip")) {
        res.json(response.error(["Invalid parameters"]));
        return;
    }

    var comment = "";
    if (body.hasOwnProperty("comment")) {
        comment = body.comment;
    }

    storage.set("host", body["hostname"], {
        "hostname": body["hostname"],
        "ip": body["ip"],
        "comment":comment,
        "lastcheck": new Date()
    });

    //Initialize reservations
    var d = storage.get("reservation", body['hostname']);

    if (d == null) {
        console.log("Creating reservation repository");
        storage.set("reservation", body['hostname'], []);
    }

    res.json(response.success(
        {
            'identifier':body["hostname"]
        }
    ));
});

router.get('/all', function(req, res, next) {
    var hosts = storage.retrieve("host");
    var rhosts = [];

    Object.keys(hosts).forEach(function(k) {
        //check status
        var r = reservations.checkReservation(k);
        var status = "free";

        if (r != null) {
            status = "busy";
        }

       rhosts.push({
           "identifier": k,
           "status": status,
           "comment": hosts[k].comment,
           "hostname": hosts[k].hostname,
           "ip": hosts[k].ip
       });
    });

    res.json(response.success(rhosts));
});

router.get('/:id', function(req, res, next) {
    var id = req.params.id;
    var host = storage.get("host", id);

    if (host == null) {
        res.json(response.error(["unknown id"]));
        return;
    }

    res.json(response.success(host));
});

router.post('/:id/reserve', function(req, res, next){
    var id = req.params.id;
    var host = storage.get("host", id);
    var start = null;
    var end = null;
    var body = req.body;
    var duration = null;

    if (host == null) {
        res.json(response.error(["unknown host id: "+id ]));
        return;
    }

    if (!body.hasOwnProperty("identifier")) {
        res.json(response.error(["Missing id"]));
        return;
    }

    var cid = body.identifier;
    var client = storage.get("client",cid);

    if (client == null) {
        res.json(response.error(["Missing client"]));
        return;
    }

    if (body.hasOwnProperty("start_date") && body.hasOwnProperty("end_date")) {
        start = body.start_date;
        end = body.end_date;
    }

    if (body.hasOwnProperty("duration")) {
        duration = body.duration;
    }

    if (duration != null && start == null && end == null) {
        start = new Date();
        end = new Date(start.getTime() + duration*60000);
    } else if (start != null && end != null && duration == null) {
        start = new Date(start);
        end = new Date(end);
    } else {
        res.json(response.error(["Invalid date parameters"]));
        return;
    }

    if (end.getTime() <= start.getTime()) {
        res.json(response.error(["Invalid start date"]));
        return;
    }

    var reservation = reservations.checkReservation(id, start, end);

    if (reservation != null && reservation.client != cid) {
        res.json(response.error(["System already reserved"]));
        return;
    }

    //no reservation
    if (reservation == null) {
        reservation = reservations.reserve(id, cid, start, end);
        if (reservation == null) {
            res.json(response.error(["Problem during reservation"]));
            return;
        }
    }

    res.json(response.success(
        {
            'id':id,
            "reservation": reservation.id,
            "start_date": reservation.start_date,
            "end_date": reservation.end_date
        }
    ));
});

router.post('/:id/hold', function(req, res, next){
    var id = req.params.id;
    var host = storage.get("host", id);
    var duration = null;
    var cid = null;

    var body = req.body;

    if (host == null) {
        res.json(response.error(["unknown id"]));
        return;
    }

    if (!body.hasOwnProperty("duration")||!body.hasOwnProperty("identifier")) {
        res.json(response.error(["missing parameters"]));
        return;
    }

    duration = body.duration;
    cid = body.identifier;

    var reservation = reservations.checkReservation(id, null, null);

    if (reservation == null) {
        res.json(response.error(["System is not reserved"]));
        return;
    }

    if (reservation.client != cid) {
        res.json(response.error(["The user does not have the reservation"]));
        return;
    }

    reservation = reservations.extend(reservation, duration);

    if (reservation == null) {
        res.json(response.error(["There is a conflict in the new reservation"]));
        return;
    }

    res.json(response.success(
        {
            'expires':reservation.end_date
        }
    ));
});

router.post('/:id/release', function(req, res, next){
    var id = req.params.id;
    var host = storage.get("host", id);

    if (host == null) {
        res.json(response.error(["unknown id"]));
        return;
    }

    var reservation = reservations.checkReservation(id, null, null);

    if (reservation == null) {
        res.json(response.error(["System is not reserved"]));
        return;
    }

    if (!reservations.release(reservation)) {
        res.json(response.error(["Error while releasing reservation"]));
        return;
    }

    res.json(response.success({}));
});

router.post('/:id/check', function(req, res, next){
    var id = req.params.id;
    var body = req.body;
    var ip = null;
    var cid = null;
    var client = null;

    if (body.hasOwnProperty("identifier")) {
        cid = body.identifier;
    }
    if (body.hasOwnProperty("ip")) {
        ip = body.ip;
    }

    if (cid == null && ip == null) {
        res.json(response.error(["missing parameters"]));
        return;
    }

    var host = storage.get("host", id);

    if (cid != null) {
        client = storage.get("client", cid);

        if (client == null) {
            res.json(response.error(["unknown client id"]));
            return;
        }
    }

    if (host == null) {
        res.json(response.error(["unknown host id"]));
        return;
    }

    var reservation = reservations.checkReservation(id, null, null);

    if (reservation == null) {
        res.json(response.error(["System is not reserved"]));
        return;
    }

    if (cid != null && reservation.client != cid) {
        res.json(response.error(["Invalid reservation"]));
        return;
    }

    if (ip != null) {
        var rcid = reservation.client;
        client = storage.get("client", rcid);

        if (client.ip != ip) {
            res.json(response.error(["Invalid reservation IP"]));
            return;
        }
    }

    reservation.active = true;

    res.json(response.success(
        {
            "reservation": reservation.id,
            "ip": client.ip, //using hostnames
            "start_date": reservation.start_date,
            "end_date": reservation.end_date
        }
    ));
});

router.get('/:id/reservations', function(req, res, next) {
    var id = req.params.id;
    var client = storage.get("host", id);

    if (client == null) {
        res.json(response.error(["unknown host id"]));
        return;
    }

    var revs = reservations.listForHost(id);
    var out = [];

    revs.forEach(function(res){
        out.push({
            'id': res.id,
            "client":res.client,
            "start":res.start_date,
            "end":res.end_date
        });
    });

    res.json(response.success(out));
});

router.post('/:id/alive', function(req, res, next){
    var id = req.params.id;
    var body = req.body;

    var host = storage.get("host", id);

    if (host == null) {
        res.json(response.error(["unknown host id"]));
        return;
    }

    host.lastcheck = new Date();

    res.json(response.success());
});

router.get('/:id', function(req, res, next){
    var id = req.params.id;
    var body = req.body;

    var host = storage.get("host", id);

    if (host == null) {
        res.json(response.error(["unknown host id"]));
        return;
    }

    res.json(response.success(host));
});



module.exports = router;

/**
 * Created by karurosu on 2/5/15.
 */
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}
var storage = require('../modules/storage');


var tolerance = 20;

module.exports = {
    checkReservation: function(host, start, end) {
        /**
         * Check reservation: get a reservation for the specified time.
         * If start and end are null, get the current time.
         */
        if ( (start == null && end != null) || (start != null && end == null)){
            console.log("Invalid parameters");
            return null;
        }
        if (start == null) {
            start = new Date();
            end = new Date();
        }

        var reservations = storage.get("reservation", host);
        var found = null;

        reservations.forEach(function(reservation){
            var rstart = new Date(reservation.start_date);
            var rend = new Date(reservation.end_date);
            if (rstart > start && rstart < end) {
                found = reservation;
            }
            if (start > rstart && start < rend) {
                found = reservation;
            }
        });

        return found;
    },
    reserve: function(host, client, start, end){
        var nreservation = {
            id: "reservation"+getRandomInt(1,9999),
            host: host,
            client: client,
            start_date: start.toISOString(),
            end_date: end.toISOString(),
            active: false
        };

        storage.get("reservation", host).push(nreservation);
        return nreservation;
    },
    extend: function(reservation, duration) {
        var old_end = new Date(reservation.end_date);
        var ndate = new Date(old_end.getTime() + duration*60000);

        var reservations = storage.get("reservation", reservation.host);
        var found = null

        reservations.forEach(function(res){
            var rstart = new Date(res.start_date);
            if (reservation.id != res.id && rstart < ndate) {
                found = res;
            }
        });

        if (found != null) {
            return null;
        }

        reservation.end_date = ndate.toISOString();
        return reservation;

    },
    release: function(reservation) {
        var reservations = storage.get("reservation", reservation.host);
        var nr = [];

        reservations.forEach(function(reserv) {
            if (reserv.id != reservation.id) {
                nr.push(reserv);
            }
        });

        storage.set("reservation", reservation.host, nr);
        return true;
    },
    listForUser: function(client) {
        var reservations = storage.retrieve("reservation");
        var nr = [];

        Object.keys(reservations).forEach(function(host){
            reservations[host].forEach(function(reserv) {
                if (reserv.client == client) {
                    nr.push(reserv);
                }
            });
        });

        return nr;
    },
    listForHost: function(host) {
        var r = storage.get("reservation", host);
        if (r == null) {
            return [];
        }
        return r;
    },
};
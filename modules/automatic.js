/*
Contains automatic functions, for running periodically
 */

var storage = require('../modules/storage');
var reservations = require('../modules/reservations');

var hostExpireTime = 1800000;
var reservationExpireTime = 600000;
var interval = 61000;

var automaticFunctions = [
    //Heartbeat
    function() {
        var hosts = storage.retrieve("host");
        var now = new Date();

        //console.log("Checking last update");
        Object.keys(hosts).forEach(function(id){
            var host = hosts[id];
            if (now.getTime() - host.lastcheck.getTime() > hostExpireTime) {
                console.log("Host "+id+ " has expired");
                delete hosts[id];

                var reserv = storage.retrieve("reservation");
                delete reserv[id];
            }
        });
    },
    //Remove stale reservations
    function() {
        var hosts = storage.retrieve("reservation");
        var now = new Date();

        Object.keys(hosts).forEach(function(id){
            var r = hosts[id];
            var nres = [];

            r.forEach(function(reservation){
                var start = new Date(reservation.start_date);
                var end = new Date(reservation.end_date);
                var del = false;

                //check if reservation is old
                if (now.getTime() > end.getTime()) {
                    console.log("Reservation "+ reservation.id+ " has ended at "+now.toISOString()+" end:"+end.toISOString() );
                    del = true;
                }

                //check if the reservation is not active and the tolerance margin is past
                if (!reservation.active && now.getTime() > start.getTime() && now.getTime() < end.getTime() ) {
                    if (now.getTime() - start.getTime() > reservationExpireTime) {
                        console.log("Reservation "+ reservation.id+ " has expired at "+now.toISOString()+" start:"+start.toISOString() );
                        del = true;
                    }
                }
                if (del) {
                    return;
                }
                nres.push(reservation);
            });

            storage.set("reservation", id, nres);
        });
    }
];

var lastRun = new Date();

module.exports = {
    runStep: function() {
        var now = new Date();
        if (now.getTime() - lastRun.getTime() > interval) {
            automaticFunctions.forEach(function(f){
                f();
            });
            lastRun = now;
        }
    },
    'interval':interval
};